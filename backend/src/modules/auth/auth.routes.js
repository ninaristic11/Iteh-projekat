import { Router } from 'express';
import { env } from '../../config/env.js';
import { requireAuth, AUTH_COOKIE } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { prisma } from '../../lib/prisma.js';
import { logActivity, AUDIT_ACTIONS } from '../audit/audit.service.js';
import { toPublicUser } from '../users/users.service.js';
import { registerSchema, loginSchema } from './auth.schemas.js';
import * as authService from './auth.service.js';

const router = Router();

const cookieOptions = {
  httpOnly: true, // JavaScript u browseru ne može da pročita token (zaštita od XSS)
  sameSite: 'lax',
  secure: env.isProduction,
  maxAge: 8 * 60 * 60 * 1000,
};

// POST /api/auth/register
router.post('/register', validate({ body: registerSchema }), async (req, res) => {
  const user = await authService.register(req.valid.body);
  res.status(201).json(user);
});

// POST /api/auth/login
router.post('/login', validate({ body: loginSchema }), async (req, res) => {
  const { user, token } = await authService.login(req.valid.body);
  res.cookie(AUTH_COOKIE, token, cookieOptions).json(user);
});

// POST /api/auth/logout
router.post('/logout', requireAuth, async (req, res) => {
  await logActivity(req.user.id, AUDIT_ACTIONS.USER_LOGGED_OUT, 'User', req.user.id);
  res.clearCookie(AUTH_COOKIE, { ...cookieOptions, maxAge: undefined }).status(204).end();
});

// GET /api/auth/me  (trenutno ulogovan korisnik)
router.get('/me', requireAuth, async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  res.json(toPublicUser(user));
});

export default router;
