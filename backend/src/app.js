
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import authRoutes from './modules/auth/auth.routes.js';
import usersRoutes from './modules/users/users.routes.js';
import auditRoutes from './modules/audit/audit.routes.js';
import catalogRoutes from './modules/catalog/catalog.routes.js';
import loansRoutes from './modules/loans/loans.routes.js';
import reservationsRoutes from './modules/loans/reservations.routes.js';
import recommendationsRoutes from './modules/recommendations/recommendations.routes.js';
import analyticsRoutes from './modules/analytics/analytics.routes.js';

export const app = express();

app.use(cors({ origin: env.clientUrl, credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

// Osoba 1: korisnici, uloge, istorija aktivnosti
app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/audit-log', auditRoutes);

// Osoba 2: katalog i inventar
app.use('/api', catalogRoutes);

// Osoba 3: pozajmice i rezervacije
app.use('/api/loans', loansRoutes);
app.use('/api/reservations', reservationsRoutes);

// Osoba 4: analitika i personalizovane preporuke knjiga
app.use('/api/analytics', analyticsRoutes);
app.use('/api/recommendations', recommendationsRoutes);

app.use(notFound);
app.use(errorHandler);
