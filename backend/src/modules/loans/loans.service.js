import { prisma } from '../../lib/prisma.js';
import { AppError } from '../../utils/AppError.js';
import { logActivity } from '../audit/audit.service.js';
import { sendEmail } from '../notifications/notifications.service.js';
import { bookAvailable, loanReminder, overdueReminder, reservationConfirmation } from '../notifications/notifications.templates.js';

const loanInclude = {
  copy: { include: { book: { select: { id: true, title: true, isbn: true } } } },
  member: { select: { id: true, firstName: true, lastName: true, email: true } },
};

const reservationInclude = {
  book: { select: { id: true, title: true, isbn: true } },
  offeredCopy: { select: { id: true, inventoryNumber: true, status: true } },
};

const ACTIVE_RESERVATION_STATUSES = ['WAITING', 'OFFERED', 'ACCEPTED'];
const OFFER_WINDOW_MS = 24 * 60 * 60 * 1000;
const LATE_FEE_RSD_PER_DAY = 50;
const DAY_MS = 24 * 60 * 60 * 1000;

function formatEmailDateTime(value) {
  return new Intl.DateTimeFormat('sr-Latn-RS', {
    timeZone: 'Europe/Belgrade', dateStyle: 'medium', timeStyle: 'short',
  }).format(value);
}

async function sendEmailSafely(to, subject, html, eventName) {
  try {
    await sendEmail(to, subject, html);
    return true;
  } catch (error) {
    console.error(`Email obaveštenje nije poslato (${eventName}):`, error.message);
    return false;
  }
}

async function notifyReservationJoined(reservation) {
  const member = await prisma.user.findUnique({
    where: { id: reservation.memberId },
    select: { firstName: true, lastName: true, email: true },
  });
  if (!member) return;

  await sendEmailSafely(
    member.email,
    `Potvrda reda čekanja: ${reservation.book.title}`,
    reservationConfirmation(`${member.firstName} ${member.lastName}`, reservation.book.title),
    'reservation joined',
  );
}

async function notifyBookAvailable(offer) {
  if (!offer) return;
  const member = await prisma.user.findUnique({
    where: { id: offer.memberId },
    select: { firstName: true, lastName: true, email: true },
  });
  if (!member) return;

  const deadline = formatEmailDateTime(offer.expiresAt);
  await sendEmailSafely(
    member.email,
    `Ponuda knjige: ${offer.book.title}`,
    bookAvailable(`${member.firstName} ${member.lastName}`, offer.book.title, deadline),
    'book available',
  );
}

function belgradeDateKey(value) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Belgrade', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(value);
  const date = Object.fromEntries(parts.map(({ type, value: part }) => [type, part]));
  return `${date.year}-${date.month}-${date.day}`;
}

function addLateFee(loan, now = new Date()) {
  const end = loan.returnedAt ?? now;
  if (end <= loan.dueAt) return { ...loan, lateDays: 0, lateFeeRsd: 0 };

  const dueDay = Date.parse(`${belgradeDateKey(loan.dueAt)}T00:00:00Z`);
  const endDay = Date.parse(`${belgradeDateKey(end)}T00:00:00Z`);
  const lateDays = Math.max(1, Math.floor((endDay - dueDay) / DAY_MS));
  return { ...loan, lateDays, lateFeeRsd: lateDays * LATE_FEE_RSD_PER_DAY };
}

export async function searchActiveMembers(search) {
  return prisma.user.findMany({
    where: {
      role: 'MEMBER',
      isActive: true,
      OR: [
        { email: { contains: search, mode: 'insensitive' } },
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
      ],
    },
    select: { id: true, firstName: true, lastName: true, email: true },
    orderBy: [{ lastName: 'asc' }, { firstName: 'asc' }],
    take: 20,
  });
}

export async function listMyLoans(memberId, { page, pageSize }) {
  const where = { memberId };
  const [items, total] = await prisma.$transaction([
    prisma.loan.findMany({
      where,
      include: loanInclude,
      orderBy: { issuedAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.loan.count({ where }),
  ]);

  return {
    items: items.map((loan) => addLateFee(loan)),
    total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function listLoans({ page, pageSize, status }) {
  const where = status ? { status } : {};
  const [items, total] = await prisma.$transaction([
    prisma.loan.findMany({
      where,
      include: loanInclude,
      orderBy: [{ status: 'asc' }, { dueAt: 'asc' }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.loan.count({ where }),
  ]);

  return {
    items: items.map((loan) => addLateFee(loan)),
    total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

async function promoteNextWaiting(tx, bookId, copyId, now) {
  const next = await tx.reservation.findFirst({
    where: { bookId, status: 'WAITING' },
    orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
  });

  if (!next) {
    await tx.copy.update({ where: { id: copyId }, data: { status: 'AVAILABLE' } });
    return null;
  }

  const offer = await tx.reservation.update({
    where: { id: next.id },
    data: {
      status: 'OFFERED',
      offeredCopyId: copyId,
      offeredAt: now,
      expiresAt: new Date(now.getTime() + OFFER_WINDOW_MS),
    },
    include: reservationInclude,
  });
  await tx.copy.update({ where: { id: copyId }, data: { status: 'RESERVED' } });
  return offer;
}

export async function issueLoan({ memberId, copyId, dueAt }, actorId) {
  const now = new Date();
  if (dueAt <= now) {
    throw new AppError(422, 'INVALID_DUE_DATE', 'Rok vraćanja mora biti u budućnosti');
  }

  const result = await prisma.$transaction(async (tx) => {
    const member = await tx.user.findUnique({ where: { id: memberId } });
    if (!member || member.role !== 'MEMBER' || !member.isActive) {
      throw new AppError(404, 'ACTIVE_MEMBER_NOT_FOUND', 'Aktivan član ne postoji');
    }

    const copy = await tx.copy.findUnique({ where: { id: copyId } });
    if (!copy) throw new AppError(404, 'COPY_NOT_FOUND', 'Primerak ne postoji');

    let acceptedReservation = null;
    if (copy.status === 'RESERVED') {
      acceptedReservation = await tx.reservation.findFirst({
        where: { offeredCopyId: copyId, memberId, status: 'ACCEPTED' },
      });
      if (!acceptedReservation) {
        throw new AppError(409, 'COPY_RESERVED', 'Primerak je rezervisan za drugog člana');
      }
    } else if (copy.status === 'AVAILABLE') {
      const waiting = await tx.reservation.findFirst({
        where: { bookId: copy.bookId, status: { in: ['WAITING', 'OFFERED'] } },
      });
      if (waiting) {
        throw new AppError(409, 'WAITLIST_HAS_PRIORITY', 'Primerak prvo treba ponuditi članu iz reda čekanja');
      }
    } else {
      throw new AppError(409, 'COPY_NOT_AVAILABLE', 'Primerak nije dostupan za izdavanje');
    }

    const changed = await tx.copy.updateMany({
      where: { id: copyId, status: copy.status },
      data: { status: 'LOANED' },
    });
    if (changed.count !== 1) {
      throw new AppError(409, 'COPY_STATUS_CHANGED', 'Status primerka se promenio. Osvežite prikaz i pokušajte ponovo.');
    }

    const loan = await tx.loan.create({
      data: { memberId, copyId, dueAt },
      include: loanInclude,
    });

    if (acceptedReservation) {
      await tx.reservation.update({
        where: { id: acceptedReservation.id },
        data: { status: 'FULFILLED' },
      });
    }

    return loan;
  });

  await logActivity(actorId, 'LOAN_ISSUED', 'Loan', result.id, {
    memberId,
    copyId,
    dueAt: result.dueAt.toISOString(),
  });
  return result;
}

export async function returnLoan(loanId, actorId) {
  const now = new Date();
  const result = await prisma.$transaction(async (tx) => {
    const loan = await tx.loan.findUnique({
      where: { id: loanId },
      include: { copy: { include: { book: { select: { id: true, title: true } } } } },
    });
    if (!loan) throw new AppError(404, 'LOAN_NOT_FOUND', 'Pozajmica ne postoji');
    if (loan.status !== 'ACTIVE') throw new AppError(409, 'LOAN_ALREADY_RETURNED', 'Pozajmica je već vraćena');

    const changed = await tx.copy.updateMany({
      where: { id: loan.copyId, status: 'LOANED' },
      data: { status: 'AVAILABLE' },
    });
    if (changed.count !== 1) {
      throw new AppError(409, 'COPY_STATUS_MISMATCH', 'Primerak nije u statusu izdat');
    }

    const returned = await tx.loan.update({
      where: { id: loanId },
      data: { status: 'RETURNED', returnedAt: now },
      include: loanInclude,
    });
    const offer = await promoteNextWaiting(tx, loan.copy.bookId, loan.copyId, now);
    return { loan: returned, offer };
  });

  const loan = addLateFee(result.loan, now);
  await logActivity(actorId, 'LOAN_RETURNED', 'Loan', loan.id, {
    copyId: loan.copyId,
    memberId: loan.memberId,
    lateDays: loan.lateDays,
    lateFeeRsd: loan.lateFeeRsd,
    offeredReservationId: result.offer?.id ?? null,
  });
  if (result.offer) await notifyBookAvailable(result.offer);
  return { ...result, loan };
}

export async function listMyReservations(memberId) {
  return prisma.reservation.findMany({
    where: { memberId },
    include: reservationInclude,
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
  });
}

export async function joinWaitlist(memberId, bookId) {
  const reservation = await prisma.$transaction(async (tx) => {
    const book = await tx.book.findUnique({ where: { id: bookId }, select: { id: true } });
    if (!book) throw new AppError(404, 'BOOK_NOT_FOUND', 'Knjiga ne postoji');

    const availableCopies = await tx.copy.count({ where: { bookId, status: 'AVAILABLE' } });
    if (availableCopies > 0) {
      throw new AppError(409, 'BOOK_AVAILABLE', 'Knjiga trenutno ima dostupan primerak');
    }

    const existing = await tx.reservation.findFirst({
      where: { memberId, bookId, status: { in: ACTIVE_RESERVATION_STATUSES } },
    });
    if (existing) throw new AppError(409, 'ALREADY_IN_WAITLIST', 'Već ste u redu čekanja za ovu knjigu');

    return tx.reservation.create({ data: { memberId, bookId }, include: reservationInclude });
  });

  await logActivity(memberId, 'RESERVATION_CREATED', 'Reservation', reservation.id, { bookId });
  await notifyReservationJoined(reservation);
  return reservation;
}

export async function decideOffer(memberId, reservationId, decision) {
  const now = new Date();
  const initial = await prisma.reservation.findUnique({ where: { id: reservationId } });
  if (!initial || initial.memberId !== memberId) {
    throw new AppError(404, 'RESERVATION_NOT_FOUND', 'Rezervacija ne postoji');
  }
  if (initial.status !== 'OFFERED' || !initial.offeredCopyId || !initial.expiresAt) {
    throw new AppError(409, 'OFFER_NOT_ACTIVE', 'Za ovu rezervaciju nema aktivne ponude');
  }

  if (initial.expiresAt <= now) {
    await processExpiredOffers();
    throw new AppError(409, 'OFFER_EXPIRED', 'Ponuda je istekla i prosleđena je sledećem članu');
  }

  const result = await prisma.$transaction(async (tx) => {
    const current = await tx.reservation.findUnique({ where: { id: reservationId } });
    if (!current || current.memberId !== memberId || current.status !== 'OFFERED' || current.expiresAt <= now) {
      throw new AppError(409, 'OFFER_NO_LONGER_ACTIVE', 'Ponuda više nije aktivna');
    }

    if (decision === 'ACCEPT') {
      const accepted = await tx.reservation.update({
        where: { id: reservationId },
        data: { status: 'ACCEPTED' },
        include: reservationInclude,
      });
      return { reservation: accepted, nextOffer: null };
    }

    const declined = await tx.reservation.update({
      where: { id: reservationId },
      data: { status: 'CANCELLED', offeredCopyId: null, offeredAt: null, expiresAt: null },
      include: reservationInclude,
    });
    const nextOffer = await promoteNextWaiting(tx, current.bookId, current.offeredCopyId, now);
    return { reservation: declined, nextOffer };
  });

  const reservation = result.reservation;
  await logActivity(memberId, decision === 'ACCEPT' ? 'RESERVATION_ACCEPTED' : 'RESERVATION_DECLINED',
    'Reservation', reservation.id, { bookId: reservation.bookId });
  if (result.nextOffer) await notifyBookAvailable(result.nextOffer);
  return reservation;
}

export async function cancelWaitlistEntry(memberId, reservationId) {
  const reservation = await prisma.reservation.findUnique({ where: { id: reservationId } });
  if (!reservation || reservation.memberId !== memberId) {
    throw new AppError(404, 'RESERVATION_NOT_FOUND', 'Rezervacija ne postoji');
  }
  if (reservation.status !== 'WAITING') {
    throw new AppError(409, 'RESERVATION_CANNOT_CANCEL', 'Može se otkazati samo čekanje u redu');
  }

  const cancelled = await prisma.reservation.update({
    where: { id: reservationId },
    data: { status: 'CANCELLED' },
    include: reservationInclude,
  });
  await logActivity(memberId, 'RESERVATION_CANCELLED', 'Reservation', cancelled.id, { bookId: cancelled.bookId });
  return cancelled;
}

export async function processExpiredOffers() {
  const now = new Date();
  const expired = await prisma.reservation.findMany({
    where: { status: 'OFFERED', expiresAt: { lte: now } },
    select: { id: true, memberId: true, bookId: true, offeredCopyId: true },
  });

  for (const entry of expired) {
    const outcome = await prisma.$transaction(async (tx) => {
      const current = await tx.reservation.findUnique({ where: { id: entry.id } });
      if (current?.status !== 'OFFERED' || !current.expiresAt || current.expiresAt > now || !current.offeredCopyId) {
        return { changed: false, nextOffer: null };
      }

      const copyId = current.offeredCopyId;
      await tx.reservation.update({
        where: { id: current.id },
        data: {
          status: 'WAITING',
          createdAt: now,
          offeredCopyId: null,
          offeredAt: null,
          expiresAt: null,
        },
      });
      const nextOffer = await promoteNextWaiting(tx, current.bookId, copyId, now);
      await logActivity(null, 'RESERVATION_EXPIRED', 'Reservation', current.id, {
        bookId: current.bookId,
        nextReservationId: nextOffer?.id ?? null,
      });
      return { changed: true, nextOffer };
    });

    if (outcome.changed) {
      if (outcome.nextOffer) await notifyBookAvailable(outcome.nextOffer);
      console.log('Istekla ponuda obrađena za rezervaciju ' + entry.id);
    }
  }

  await offerAvailableCopiesToWaitlist();
  return expired.length;
}

// Slobodan primerak naslova za koji neko čeka nudi se prvom u redu.
// Pokriva slučaj kada primerak postane slobodan bez vraćanja pozajmice:
// bibliotekar doda novi primerak ili vrati otpisan primerak u ponudu.
// Poziva se iz kataloga odmah posle te izmene, a cron je proverava svakog minuta.
export async function offerAvailableCopiesToWaitlist(bookId) {
  const now = new Date();
  const copies = await prisma.copy.findMany({
    where: {
      status: 'AVAILABLE',
      ...(bookId && { bookId }),
      book: { reservations: { some: { status: 'WAITING' } } },
    },
    select: { id: true, bookId: true },
    orderBy: { id: 'asc' },
  });

  for (const copy of copies) {
    const offer = await prisma.$transaction(async (tx) => {
      // Primerak se prvo zaključa kao RESERVED, da ga niko drugi ne uzme u međuvremenu
      const locked = await tx.copy.updateMany({
        where: { id: copy.id, status: 'AVAILABLE' },
        data: { status: 'RESERVED' },
      });
      if (locked.count !== 1) return null;
      // promoteNextWaiting nudi primerak prvom u redu, a ako reda nema vraća ga u AVAILABLE
      return promoteNextWaiting(tx, copy.bookId, copy.id, now);
    });

    if (offer) {
      await logActivity(null, 'RESERVATION_OFFERED', 'Reservation', offer.id, {
        bookId: copy.bookId,
        copyId: copy.id,
      });
      await notifyBookAvailable(offer);
    }
  }
}

export async function processLoanEmailReminders() {
  const now = new Date();
  const reminderCutoff = new Date(now.getTime() + DAY_MS);
  const [dueSoonLoans, overdueLoans, sentReminders] = await Promise.all([
    prisma.loan.findMany({
      where: { status: 'ACTIVE', dueAt: { gt: now, lte: reminderCutoff } },
      include: loanInclude,
    }),
    prisma.loan.findMany({
      where: { status: 'ACTIVE', dueAt: { lt: now } },
      include: loanInclude,
    }),
    prisma.auditLog.findMany({
      where: {
        entityType: 'Loan',
        action: { in: ['LOAN_DUE_REMINDER_SENT', 'LOAN_OVERDUE_REMINDER_SENT'] },
        entityId: { not: null },
      },
      select: { action: true, entityId: true },
    }),
  ]);

  const sentDueIds = new Set(sentReminders
    .filter((entry) => entry.action === 'LOAN_DUE_REMINDER_SENT')
    .map((entry) => entry.entityId));
  const sentOverdueIds = new Set(sentReminders
    .filter((entry) => entry.action === 'LOAN_OVERDUE_REMINDER_SENT')
    .map((entry) => entry.entityId));

  for (const loan of dueSoonLoans) {
    if (sentDueIds.has(loan.id)) continue;
    const sent = await sendEmailSafely(
      loan.member.email,
      `Rok vraćanja se približava: ${loan.copy.book.title}`,
      loanReminder(`${loan.member.firstName} ${loan.member.lastName}`, loan.copy.book.title, formatEmailDateTime(loan.dueAt)),
      'loan due reminder',
    );
    if (sent) {
      await logActivity(null, 'LOAN_DUE_REMINDER_SENT', 'Loan', loan.id, { dueAt: loan.dueAt.toISOString() });
    }
  }

  for (const loan of overdueLoans) {
    if (sentOverdueIds.has(loan.id)) continue;
    const sent = await sendEmailSafely(
      loan.member.email,
      `Istekao je rok za vraćanje: ${loan.copy.book.title}`,
      overdueReminder(`${loan.member.firstName} ${loan.member.lastName}`, loan.copy.book.title, formatEmailDateTime(loan.dueAt)),
      'loan overdue reminder',
    );
    if (sent) {
      await logActivity(null, 'LOAN_OVERDUE_REMINDER_SENT', 'Loan', loan.id, { dueAt: loan.dueAt.toISOString() });
    }
  }
}
