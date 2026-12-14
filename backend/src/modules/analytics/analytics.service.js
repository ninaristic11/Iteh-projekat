import { prisma } from '../../lib/prisma.js';
import { ROLES } from '../../constants/roles.js';

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Maj', 'Jun',
  'Jul', 'Avg', 'Sep', 'Okt', 'Nov', 'Dec',
];

function getMonthParts(date) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Belgrade',
    year: 'numeric',
    month: 'numeric',
  }).formatToParts(date);

  return {
    year: Number(parts.find((p) => p.type === 'year').value),
    month: Number(parts.find((p) => p.type === 'month').value) - 1,
  };
}

function getMonthKey(date) {
  const { year, month } = getMonthParts(date);
  return `${year}-${month + 1}`;
}

function createMonthlyActivity() {
  const now = getMonthParts(new Date());
  const months = new Map();

  for (let i = 5; i >= 0; i--) {
    const date = new Date(
      Date.UTC(now.year, now.month - i, 1),
    );

    const year = date.getUTCFullYear();
    const month = date.getUTCMonth();

    months.set(`${year}-${month + 1}`, {
      month: MONTH_NAMES[month],
      loans: 0,
      reservations: 0,
    });
  }

  return months;
}

function incrementCount(map, id, name) {
  if (!map.has(id)) {
    map.set(id, { name, loans: 0 });
  }

  map.get(id).loans += 1;
}

function sortByLoans(items) {
  return items.sort(
    (a, b) =>
      b.loans - a.loans ||
      a.name.localeCompare(b.name, 'sr-Latn'),
  );
}

export async function getAnalytics() {
  const [
    totalLoans,
    activeMembers,
    totalReservations,
    totalBooks,
    loans,
    reservations,
  ] = await prisma.$transaction([
    prisma.loan.count(),

    prisma.user.count({
      where: {
        role: ROLES.MEMBER,
        isActive: true,
      },
    }),

    prisma.reservation.count(),

    prisma.book.count(),

    prisma.loan.findMany({
      select: {
        issuedAt: true,
        member: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
        copy: {
          select: {
            book: {
              select: {
                id: true,
                title: true,
                genres: {
                  select: {
                    id: true,
                    name: true,
                  },
                },
              },
            },
          },
        },
      },
    }),

    prisma.reservation.findMany({
      select: {
        createdAt: true,
      },
    }),
  ]);

  const monthlyActivity = createMonthlyActivity();
  const genreCounts = new Map();
  const bookCounts = new Map();
  const userCounts = new Map();

  for (const loan of loans) {
    // Mesecne pozajmice
    const monthKey = getMonthKey(loan.issuedAt);

    if (monthlyActivity.has(monthKey)) {
      monthlyActivity.get(monthKey).loans += 1;
    }

    // Najpopularnije knjige
    const book = loan.copy.book;

    incrementCount(
      bookCounts,
      book.id,
      book.title,
    );

    // Najpopularniji zanrovi
    for (const genre of book.genres) {
      incrementCount(
        genreCounts,
        genre.id,
        genre.name,
      );
    }

    // Najaktivniji korisnici
    const member = loan.member;

    incrementCount(
      userCounts,
      member.id,
      `${member.firstName} ${member.lastName}`,
    );
  }

  // Mesecne rezervacije
  for (const reservation of reservations) {
    const monthKey = getMonthKey(reservation.createdAt);

    if (monthlyActivity.has(monthKey)) {
      monthlyActivity.get(monthKey).reservations += 1;
    }
  }

  const popularGenres = sortByLoans(
    Array.from(genreCounts.values()),
  ).map((genre) => ({
    name: genre.name,
    value: genre.loans,
  }));

  const popularBooks = sortByLoans(
    Array.from(bookCounts.values()),
  ).slice(0, 5);

  const activeUsers = sortByLoans(
    Array.from(userCounts.values()),
  ).slice(0, 5);

  return {
    statistics: {
      totalLoans,
      activeMembers,
      totalReservations,
      totalBooks,
    },
    monthlyActivity: Array.from(
      monthlyActivity.values(),
    ),
    popularGenres,
    popularBooks,
    activeUsers,
  };
}