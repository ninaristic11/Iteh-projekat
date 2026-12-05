import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../../lib/prisma.js';
import { env } from '../../config/env.js';
import { AppError } from '../../utils/AppError.js';
import { logActivity, AUDIT_ACTIONS } from '../audit/audit.service.js';
import { toPublicUser } from '../users/users.service.js';

const BCRYPT_ROUNDS = 10;

export function signToken(user) {
  return jwt.sign({ sub: String(user.id), role: user.role }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}

// Registracija uvek pravi ulogu MEMBER. Ostale uloge dodeljuje admin.
export async function register({ firstName, lastName, email, password }) {
  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) throw new AppError(409, 'EMAIL_TAKEN', 'Nalog sa ovim emailom već postoji');

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const user = await prisma.user.create({
    data: { firstName, lastName, email, passwordHash },
  });

  await logActivity(user.id, AUDIT_ACTIONS.USER_REGISTERED, 'User', user.id);
  return toPublicUser(user);
}

export async function login({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email } });
  const ok = user && (await bcrypt.compare(password, user.passwordHash));

  if (!ok) {
    await logActivity(user?.id ?? null, AUDIT_ACTIONS.USER_LOGIN_FAILED, 'User', user?.id ?? null, { email });
    // Ista poruka za pogrešan email i lozinku, da se ne otkriva koji nalozi postoje.
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Pogrešan email ili lozinka');
  }
  if (!user.isActive) throw new AppError(403, 'ACCOUNT_DEACTIVATED', 'Nalog je deaktiviran');

  await logActivity(user.id, AUDIT_ACTIONS.USER_LOGGED_IN, 'User', user.id);
  return { user: toPublicUser(user), token: signToken(user) };
}
