import { prisma } from '../../lib/prisma.js';
import { AppError } from '../../utils/AppError.js';

export const CATALOG_ACTIONS = Object.freeze({
  BOOK_CREATED: 'BOOK_CREATED',
  BOOK_UPDATED: 'BOOK_UPDATED',
  BOOK_DELETED: 'BOOK_DELETED',
  COPY_CREATED: 'COPY_CREATED',
  COPY_STATUS_CHANGED: 'COPY_STATUS_CHANGED',
  COPY_DELETED: 'COPY_DELETED',
});

// Statusi koje bibliotekar menja ručno. RESERVED i LOANED postavlja modul pozajmica.
const MANUAL_STATUSES = ['AVAILABLE', 'UNAVAILABLE'];

const bookInclude = {
  authors: { select: { id: true, name: true }, orderBy: { name: 'asc' } },
  genres: { select: { id: true, name: true }, orderBy: { name: 'asc' } },
};

// Imena autora/žanrova pretvara u connectOrCreate, pa nepostojeći nastaju automatski.
function connectByName(names) {
  return names.map((name) => ({ where: { name }, create: { name } }));
}

async function countCopiesByStatus(bookIds) {
  const rows = await prisma.copy.groupBy({
    by: ['bookId', 'status'],
    where: { bookId: { in: bookIds } },
    _count: { _all: true },
  });

  const counts = {};
  for (const id of bookIds) {
    counts[id] = { total: 0, AVAILABLE: 0, RESERVED: 0, LOANED: 0, UNAVAILABLE: 0 };
  }
  for (const row of rows) {
    counts[row.bookId][row.status] = row._count._all;
    counts[row.bookId].total += row._count._all;
  }
  return counts;
}

function withAvailability(book, count) {
  return {
    ...book,
    totalCopies: count.total,
    availableCopies: count.AVAILABLE,
    isAvailable: count.AVAILABLE > 0,
  };
}

async function findBookOrThrow(id) {
  const book = await prisma.book.findUnique({ where: { id }, include: bookInclude });
  if (!book) throw new AppError(404, 'BOOK_NOT_FOUND', 'Knjiga ne postoji');
  return book;
}

async function findCopyOrThrow(id) {
  const copy = await prisma.copy.findUnique({ where: { id } });
  if (!copy) throw new AppError(404, 'COPY_NOT_FOUND', 'Primerak ne postoji');
  return copy;
}

// Prisma baca P2002 kada se prekrši @unique (isti ISBN ili inventarski broj).
function rethrowUnique(err, code, message) {
  if (err.code === 'P2002') throw new AppError(409, code, message);
  throw err;
}

// P2003: brisanje bi prekinulo stranu vezu (pozajmice ili rezervacije koje pokazuju na zapis).
function rethrowInUse(err, code, message) {
  if (err.code === 'P2003') throw new AppError(409, code, message);
  throw err;
}

// Pretraga ne razlikuje velika i mala slova ni kvačice: "andric" nalazi "Andrić",
// a "djordjevic" i "dordevic" nalaze "Đorđević". Isto pravilo se primenjuje na tekst
// koji korisnik kuca (u JavaScriptu) i na podatke u bazi (u SQL-u).
function normalizeSearch(text) {
  return text
    .toLowerCase()
    .replace(/[čć]/g, 'c')
    .replace(/ž/g, 'z')
    .replace(/š/g, 's')
    .replace(/đ/g, 'd')
    .replace(/dj/g, 'd');
}

// Vraća id-jeve knjiga čiji naslov, ISBN ili ime autora sadrži traženi tekst.
// Prisma ne ume da ukloni kvačice u upitu, pa se koristi SQL sa ugrađenim
// funkcijama translate (zamena slova) i replace (dj -> d).
async function findBookIdsBySearch(search) {
  const escaped = normalizeSearch(search).replace(/[\\%_]/g, (c) => '\\' + c);
  const pattern = `%${escaped}%`;
  const isbnPattern = `%${escaped.replace(/-/g, '')}%`;
  const rows = await prisma.$queryRaw`
    SELECT b.id FROM "Book" b
    WHERE replace(translate(lower(b.title), 'čćžšđČĆŽŠĐ', 'cczsdcczsd'), 'dj', 'd') LIKE ${pattern}
       OR coalesce(b.isbn, '') LIKE ${isbnPattern}
       OR EXISTS (
         SELECT 1 FROM "_AuthorToBook" ab JOIN "Author" a ON a.id = ab."A"
         WHERE ab."B" = b.id
           AND replace(translate(lower(a.name), 'čćžšđČĆŽŠĐ', 'cczsdcczsd'), 'dj', 'd') LIKE ${pattern}
       )`;
  return rows.map((row) => row.id);
}

export async function listBooks({ page, pageSize, search, authorId, genreId, available, sort }) {
  const where = {
    ...(search && { id: { in: await findBookIdsBySearch(search) } }),
    ...(authorId && { authors: { some: { id: authorId } } }),
    ...(genreId && { genres: { some: { id: genreId } } }),
    ...(available && { copies: { some: { status: 'AVAILABLE' } } }),
  };

  const orderBy = sort === 'newest' ? { createdAt: 'desc' } : { title: 'asc' };

  const [books, total] = await prisma.$transaction([
    prisma.book.findMany({
      where,
      include: bookInclude,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.book.count({ where }),
  ]);

  const counts = await countCopiesByStatus(books.map((b) => b.id));

  return {
    items: books.map((b) => withAvailability(b, counts[b.id])),
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getBook(id) {
  const book = await prisma.book.findUnique({
    where: { id },
    include: { ...bookInclude, copies: { orderBy: { inventoryNumber: 'asc' } } },
  });
  if (!book) throw new AppError(404, 'BOOK_NOT_FOUND', 'Knjiga ne postoji');

  const counts = await countCopiesByStatus([id]);
  return { ...withAvailability(book, counts[id]), copiesByStatus: counts[id] };
}

export async function getAvailability(id) {
  await findBookOrThrow(id);
  const counts = await countCopiesByStatus([id]);
  return { bookId: id, ...counts[id], isAvailable: counts[id].AVAILABLE > 0 };
}

export async function createBook({ authors = [], genres = [], ...data }) {
  try {
    return await prisma.book.create({
      data: {
        ...data,
        authors: { connectOrCreate: connectByName(authors) },
        genres: { connectOrCreate: connectByName(genres) },
      },
      include: bookInclude,
    });
  } catch (err) {
    rethrowUnique(err, 'ISBN_TAKEN', 'Knjiga sa ovim ISBN-om već postoji');
  }
}

export async function updateBook(id, { authors, genres, ...data }) {
  await findBookOrThrow(id);
  try {
    return await prisma.book.update({
      where: { id },
      data: {
        ...data,
        // set: [] prvo skida stare veze, pa se dodaju nove
        ...(authors && { authors: { set: [], connectOrCreate: connectByName(authors) } }),
        ...(genres && { genres: { set: [], connectOrCreate: connectByName(genres) } }),
      },
      include: bookInclude,
    });
  } catch (err) {
    rethrowUnique(err, 'ISBN_TAKEN', 'Knjiga sa ovim ISBN-om već postoji');
  }
}

export async function deleteBook(id) {
  const book = await findBookOrThrow(id);
  const copies = await prisma.copy.count({ where: { bookId: id } });
  if (copies > 0) {
    throw new AppError(409, 'BOOK_HAS_COPIES', 'Knjiga ima primerke. Prvo obrišite ili otpišite primerke.');
  }
  try {
    await prisma.book.delete({ where: { id } });
  } catch (err) {
    rethrowInUse(err, 'BOOK_HAS_RESERVATIONS', 'Knjiga ima rezervacije i ne može se obrisati');
  }
  return book;
}

export async function addCopy(bookId, inventoryNumber) {
  await findBookOrThrow(bookId);
  try {
    return await prisma.copy.create({ data: { bookId, inventoryNumber } });
  } catch (err) {
    rethrowUnique(err, 'INVENTORY_NUMBER_TAKEN', 'Primerak sa ovim inventarskim brojem već postoji');
  }
}

export async function setCopyStatus(id, status) {
  const copy = await findCopyOrThrow(id);
  if (!MANUAL_STATUSES.includes(copy.status)) {
    throw new AppError(409, 'COPY_IN_USE', 'Primerak je izdat ili rezervisan i ne može se ručno menjati');
  }
  if (copy.status === status) return { copy, previous: status };

  const updated = await prisma.copy.update({ where: { id }, data: { status } });
  return { copy: updated, previous: copy.status };
}

export async function deleteCopy(id) {
  const copy = await findCopyOrThrow(id);
  if (!MANUAL_STATUSES.includes(copy.status)) {
    throw new AppError(409, 'COPY_IN_USE', 'Primerak je izdat ili rezervisan i ne može se obrisati');
  }
  try {
    await prisma.copy.delete({ where: { id } });
  } catch (err) {
    rethrowInUse(err, 'COPY_HAS_HISTORY', 'Primerak ima istoriju pozajmica. Umesto brisanja označite ga kao nedostupan.');
  }
  return copy;
}

// U filterima se prikazuju samo autori i žanrovi koji imaju bar jednu knjigu.
export function listAuthors() {
  return prisma.author.findMany({ where: { books: { some: {} } }, orderBy: { name: 'asc' } });
}

export function listGenres() {
  return prisma.genre.findMany({ where: { books: { some: {} } }, orderBy: { name: 'asc' } });
}

// Open Library: po ISBN-u vraća podatke za popunjavanje forme. Ništa se ne upisuje u bazu.
export async function lookupIsbn(isbn) {
  const key = `ISBN:${isbn}`;
  const url = `https://openlibrary.org/api/books?bibkeys=${key}&format=json&jscmd=data`;

  let data;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`status ${res.status}`);
    data = await res.json();
  } catch {
    throw new AppError(502, 'OPEN_LIBRARY_UNAVAILABLE', 'Open Library trenutno nije dostupna');
  }

  const info = data[key];
  if (!info) throw new AppError(404, 'ISBN_NOT_FOUND', 'Knjiga sa ovim ISBN-om nije pronađena na Open Library');

  const year = Number(info.publish_date?.match(/\d{4}/)?.[0]);

  return {
    isbn,
    title: info.title,
    authors: info.authors?.map((a) => a.name) ?? [],
    genres: info.subjects?.slice(0, 3).map((s) => s.name) ?? [],
    publishedYear: Number.isInteger(year) ? year : null,
    coverUrl: info.cover?.medium ?? null,
    description: typeof info.notes === 'string' ? info.notes : (info.notes?.value ?? null),
  };
}
