import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import authRoutes from './modules/auth/auth.routes.js';
import usersRoutes from './modules/users/users.routes.js';
import auditRoutes from './modules/audit/audit.routes.js';

export const app = express();

app.use(cors({ origin: env.clientUrl, credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

// Osoba 1: korisnici, uloge, istorija aktivnosti
app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/audit-log', auditRoutes);

// Osoba 2: app.use('/api/books', booksRoutes); app.use('/api/copies', copiesRoutes); ...
// Osoba 3: app.use('/api/loans', loansRoutes); app.use('/api/reservations', reservationsRoutes);
// Osoba 4: app.use('/api/recommendations', ...); app.use('/api/analytics', ...);

app.use(notFound);
app.use(errorHandler);
