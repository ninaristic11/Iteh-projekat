import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, requireRole } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { ROLES } from '../../constants/roles.js';
import { logActivity } from '../audit/audit.service.js';
import * as catalog from './catalog.service.js';
import { CATALOG_ACTIONS } from './catalog.service.js';
import { offerAvailableCopiesToWaitlist } from '../loans/loans.service.js';

// Montira se na /api, pa su putanje /books, /copies, /authors i /genres.
const router = Router();
const librarianOnly = [requireAuth, requireRole(ROLES.LIBRARIAN)];

const idParams = z.object({ id: z.coerce.number().int().positive() });
const isbnSchema = z
  .string()
  .trim()
  .transform((v) => v.replace(/-/g, ''))
  .pipe(z.string().regex(/^(\d{9}[\dX]|\d{13})$/, 'ISBN mora imati 10 ili 13 cifara'));

const listQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(12),
  search: z.string().trim().min(1).optional(),
  authorId: z.coerce.number().int().positive().optional(),
  genreId: z.coerce.number().int().positive().optional(),
  available: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
  sort: z.enum(['title', 'newest']).default('title'),
});

const names = z.array(z.string().trim().min(1)).max(10, 'Najviše 10 imena');

const titleSchema = z.string().trim().min(1, 'Naslov je obavezan');
const descriptionSchema = z.string().trim().max(2000, 'Opis može imati najviše 2000 znakova');
const yearSchema = z
  .number({ error: 'Godina izdanja mora biti broj' })
  .int('Godina izdanja mora biti ceo broj')
  .min(1000, 'Godina izdanja nije ispravna')
  .max(new Date().getFullYear(), 'Godina izdanja ne može biti u budućnosti');
const languageSchema = z.string().trim().max(50, 'Jezik može imati najviše 50 znakova');
const coverSchema = z.url({ error: 'Link do korice nije ispravan' });

const bookBody = z.object({
  title: titleSchema,
  isbn: isbnSchema.optional(),
  description: descriptionSchema.optional(),
  publishedYear: yearSchema.optional(),
  language: languageSchema.optional(),
  coverUrl: coverSchema.optional(),
  authors: names.default([]),
  genres: names.default([]),
});

// Kod izmene su sva polja opciona, a null briše vrednost (npr. obrisan opis)
const bookUpdateBody = z.object({
  title: titleSchema.optional(),
  isbn: isbnSchema.nullable().optional(),
  description: descriptionSchema.nullable().optional(),
  publishedYear: yearSchema.nullable().optional(),
  language: languageSchema.nullable().optional(),
  coverUrl: coverSchema.nullable().optional(),
  authors: names.optional(),
  genres: names.optional(),
});

const copyBody = z.object({ inventoryNumber: z.string().trim().min(1, 'Inventarski broj je obavezan') });
const statusBody = z.object({
  status: z.enum(['AVAILABLE', 'UNAVAILABLE'], { error: 'Ručno se može postaviti samo status dostupan ili nedostupan' }),
});

// --- Knjige ---

// GET /api/books?search=tolstoj&genreId=2&available=true&page=1
router.get('/books', validate({ query: listQuery }), async (req, res) => {
  res.json(await catalog.listBooks(req.valid.query));
});

// GET /api/books/isbn/9780140449136  (mora pre /books/:id)
router.get('/books/isbn/:isbn', ...librarianOnly, validate({ params: z.object({ isbn: isbnSchema }) }), async (req, res) => {
  res.json(await catalog.lookupIsbn(req.valid.params.isbn));
});

router.get('/books/:id', validate({ params: idParams }), async (req, res) => {
  res.json(await catalog.getBook(req.valid.params.id));
});

router.get('/books/:id/availability', validate({ params: idParams }), async (req, res) => {
  res.json(await catalog.getAvailability(req.valid.params.id));
});

router.post('/books', ...librarianOnly, validate({ body: bookBody }), async (req, res) => {
  const book = await catalog.createBook(req.valid.body);
  await logActivity(req.user.id, CATALOG_ACTIONS.BOOK_CREATED, 'Book', book.id, { title: book.title });
  res.status(201).json(book);
});

router.patch('/books/:id', ...librarianOnly, validate({ params: idParams, body: bookUpdateBody }), async (req, res) => {
  const book = await catalog.updateBook(req.valid.params.id, req.valid.body);
  await logActivity(req.user.id, CATALOG_ACTIONS.BOOK_UPDATED, 'Book', book.id, {
    title: book.title,
    fields: Object.keys(req.valid.body),
  });
  res.json(book);
});

router.delete('/books/:id', ...librarianOnly, validate({ params: idParams }), async (req, res) => {
  const book = await catalog.deleteBook(req.valid.params.id);
  await logActivity(req.user.id, CATALOG_ACTIONS.BOOK_DELETED, 'Book', book.id, { title: book.title });
  res.status(204).end();
});

// --- Primerci ---

router.post('/books/:id/copies', ...librarianOnly, validate({ params: idParams, body: copyBody }), async (req, res) => {
  const copy = await catalog.addCopy(req.valid.params.id, req.valid.body.inventoryNumber);
  await logActivity(req.user.id, CATALOG_ACTIONS.COPY_CREATED, 'Copy', copy.id, {
    bookId: copy.bookId,
    inventoryNumber: copy.inventoryNumber,
  });
  // Ako neko čeka ovaj naslov, novi primerak mu se odmah nudi
  await offerAvailableCopiesToWaitlist(copy.bookId);
  res.status(201).json(copy);
});

// PATCH /api/copies/5/status  { "status": "UNAVAILABLE" }
router.patch('/copies/:id/status', ...librarianOnly, validate({ params: idParams, body: statusBody }), async (req, res) => {
  const { copy, previous } = await catalog.setCopyStatus(req.valid.params.id, req.valid.body.status);
  if (previous !== copy.status) {
    await logActivity(req.user.id, CATALOG_ACTIONS.COPY_STATUS_CHANGED, 'Copy', copy.id, {
      inventoryNumber: copy.inventoryNumber,
      from: previous,
      to: copy.status,
    });
  }
  // Primerak vraćen u ponudu nudi se prvom u redu čekanja, ako ga ima
  if (copy.status === 'AVAILABLE') await offerAvailableCopiesToWaitlist(copy.bookId);
  res.json(copy);
});

router.delete('/copies/:id', ...librarianOnly, validate({ params: idParams }), async (req, res) => {
  const copy = await catalog.deleteCopy(req.valid.params.id);
  await logActivity(req.user.id, CATALOG_ACTIONS.COPY_DELETED, 'Copy', copy.id, {
    bookId: copy.bookId,
    inventoryNumber: copy.inventoryNumber,
  });
  res.status(204).end();
});

// --- Šifarnici za filtere ---

router.get('/authors', async (_req, res) => res.json(await catalog.listAuthors()));
router.get('/genres', async (_req, res) => res.json(await catalog.listGenres()));

export default router;
