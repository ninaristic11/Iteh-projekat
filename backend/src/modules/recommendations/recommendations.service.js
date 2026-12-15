
import { prisma } from '../../lib/prisma.js';

const RECOMMENDATION_LIMIT = 6;
const AUTHOR_WEIGHT = 5;
const GENRE_WEIGHT = 3;

function incrementPreference(map, id) {
  map.set(id, (map.get(id) ?? 0) + 1);
}

export async function getRecommendations(memberId) {
  // 1. Ucitavanje istorije pozajmica korisnika
  const loans = await prisma.loan.findMany({
    where: { memberId },
    include: {
      copy: {
        include: {
          book: {
            include: {
              authors: true,
              genres: true,
            },
          },
        },
      },
    },
  });

  const authorPreferences = new Map();
  const genrePreferences = new Map();
  const borrowedBookIds = new Set();

  // 2. Formiranje profila interesovanja korisnika
  for (const loan of loans) {
    const book = loan.copy.book;

    borrowedBookIds.add(book.id);

    for (const author of book.authors) {
      incrementPreference(authorPreferences, author.id);
    }

    for (const genre of book.genres) {
      incrementPreference(genrePreferences, genre.id);
    }
  }

  // 3. Ucitavanje knjiga koje korisnik nije pozajmljivao
  const books = await prisma.book.findMany({
    where: {
      id: {
        notIn: [...borrowedBookIds],
      },
      copies: {
        some: {
          status: {
            not: 'UNAVAILABLE',
          },
        },
      },
    },
    include: {
      authors: true,
      genres: true,
      copies: {
        select: {
          status: true,
          _count: {
            select: {
              loans: true,
            },
          },
        },
      },
    },
  });

  // 4. Izracunavanje relevantnosti svake knjige
  const rankedBooks = books.map((book) => {
    let score = 0;
    const matchingAuthors = [];
    const matchingGenres = [];

    for (const author of book.authors) {
      const frequency = authorPreferences.get(author.id) ?? 0;

      if (frequency > 0) {
        score += frequency * AUTHOR_WEIGHT;
        matchingAuthors.push(author.name);
      }
    }

    for (const genre of book.genres) {
      const frequency = genrePreferences.get(genre.id) ?? 0;

      if (frequency > 0) {
        score += frequency * GENRE_WEIGHT;
        matchingGenres.push(genre.name);
      }
    }

    const totalLoans = book.copies.reduce(
      (total, copy) => total + copy._count.loans,
      0,
    );

    const availableCopies = book.copies.filter(
      (copy) => copy.status === 'AVAILABLE',
    ).length;

    const reasons = [];

    if (matchingAuthors.length > 0) {
      reasons.push(
        `Autori koje ste ranije čitali: ${matchingAuthors.join(', ')}`,
      );
    }

    if (matchingGenres.length > 0) {
      reasons.push(
        `Žanrovi koji vas zanimaju: ${matchingGenres.join(', ')}`,
      );
    }

    if (reasons.length === 0) {
      reasons.push(
        totalLoans > 0
          ? 'Popularna knjiga među članovima biblioteke'
          : 'Otkrijte nove naslove iz kataloga',
      );
    }

    return {
      id: book.id,
      title: book.title,
      description: book.description,
      coverUrl: book.coverUrl,
      publishedYear: book.publishedYear,
      authors: book.authors,
      genres: book.genres,
      availableCopies,
      totalCopies: book.copies.length,
      totalLoans,
      score,
      reasons,
      createdAt: book.createdAt,
    };
  });

  // 5. Rangiranje prema relevantnosti i popularnosti
  rankedBooks.sort(
    (a, b) =>
      b.score - a.score ||
      b.totalLoans - a.totalLoans ||
      b.createdAt.getTime() - a.createdAt.getTime() ||
      a.id - b.id,
  );

  // 6. Vracanje najboljih preporuka
  const recommendations = rankedBooks
    .slice(0, RECOMMENDATION_LIMIT)
    .map(({ createdAt, ...book }) => book);

  return {
    personalized: recommendations.some((book) => book.score > 0),
    recommendations,
  };
}
