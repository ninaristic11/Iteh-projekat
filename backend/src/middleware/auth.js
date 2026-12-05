import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { prisma } from '../lib/prisma.js';
import { AppError } from '../utils/AppError.js';

export const AUTH_COOKIE = 'token';

// Proverava JWT iz httpOnly kolačića i učitava korisnika iz baze.
// Korisnik se čita iz baze na svakom zahtevu, pa deaktivacija i promena uloge važe odmah.
export async function requireAuth(req, _res, next) {
  const token = req.cookies?.[AUTH_COOKIE];
  if (!token) throw new AppError(401, 'UNAUTHENTICATED', 'Morate biti prijavljeni');

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret);
  } catch {
    throw new AppError(401, 'INVALID_TOKEN', 'Sesija je istekla, prijavite se ponovo');
  }

  const user = await prisma.user.findUnique({ where: { id: Number(payload.sub) } });
  if (!user) throw new AppError(401, 'UNAUTHENTICATED', 'Korisnik ne postoji');
  if (!user.isActive) throw new AppError(403, 'ACCOUNT_DEACTIVATED', 'Nalog je deaktiviran');

  req.user = { id: user.id, role: user.role, email: user.email };
  next();
}

// Koristi se posle requireAuth:
//   router.post('/loans', requireAuth, requireRole('MEMBER'), ...)
// Primer: admin nema ulogu MEMBER, pa ne može da pozajmi knjigu.
export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user) throw new AppError(401, 'UNAUTHENTICATED', 'Morate biti prijavljeni');
    if (!roles.includes(req.user.role)) {
      throw new AppError(403, 'FORBIDDEN', 'Nemate dozvolu za ovu akciju');
    }
    next();
  };
}
