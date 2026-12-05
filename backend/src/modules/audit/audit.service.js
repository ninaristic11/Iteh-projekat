import { prisma } from '../../lib/prisma.js';

// Akcije koje beleži modul korisnika. Ostali moduli dodaju svoje (BOOK_CREATED, LOAN_ISSUED...).
export const AUDIT_ACTIONS = Object.freeze({
  USER_REGISTERED: 'USER_REGISTERED',
  USER_LOGGED_IN: 'USER_LOGGED_IN',
  USER_LOGIN_FAILED: 'USER_LOGIN_FAILED',
  USER_LOGGED_OUT: 'USER_LOGGED_OUT',
  USER_ACTIVATED: 'USER_ACTIVATED',
  USER_DEACTIVATED: 'USER_DEACTIVATED',
  USER_ROLE_CHANGED: 'USER_ROLE_CHANGED',
});

/**
 * Upisuje jednu stavku u istoriju aktivnosti. Koriste je SVI moduli.
 *
 *   import { logActivity } from '../audit/audit.service.js';
 *   await logActivity(req.user.id, 'LOAN_ISSUED', 'Loan', loan.id, { copyId });
 *
 * Greška u upisu loga ne sme da obori glavnu akciju, zato se samo ispisuje.
 */
export async function logActivity(userId, action, entityType = null, entityId = null, details = null) {
  try {
    await prisma.auditLog.create({
      data: { userId, action, entityType, entityId, details: details ?? undefined },
    });
  } catch (err) {
    console.error('Upis u audit log nije uspeo:', err.message);
  }
}

export async function listActivities({ page, pageSize, userId, action, from, to }) {
  const where = {
    ...(userId && { userId }),
    ...(action && { action }),
    ...((from || to) && {
      createdAt: { ...(from && { gte: from }), ...(to && { lte: to }) },
    }),
  };

  const [items, total] = await prisma.$transaction([
    prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { user: { select: { id: true, firstName: true, lastName: true, email: true, role: true } } },
    }),
    prisma.auditLog.count({ where }),
  ]);

  return { items, total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
}

export async function listActionTypes() {
  const rows = await prisma.auditLog.findMany({
    distinct: ['action'],
    select: { action: true },
    orderBy: { action: 'asc' },
  });
  return rows.map((r) => r.action);
}
