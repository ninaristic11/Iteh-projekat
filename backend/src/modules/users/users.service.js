import { prisma } from '../../lib/prisma.js';
import { AppError } from '../../utils/AppError.js';
import { CAN_MANAGE_STATUS_OF } from '../../constants/roles.js';
import { logActivity, AUDIT_ACTIONS } from '../audit/audit.service.js';

// Nikad ne vraćamo passwordHash na frontend.
export function toPublicUser(user) {
  if (!user) return null;
  const { passwordHash: _omit, ...rest } = user;
  return rest;
}

export async function listUsers({ page, pageSize, role, isActive, search }) {
  const where = {
    ...(role && { role }),
    ...(isActive !== undefined && { isActive }),
    ...(search && {
      OR: [
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ],
    }),
  };

  const [users, total] = await prisma.$transaction([
    prisma.user.findMany({
      where,
      orderBy: [{ lastName: 'asc' }, { firstName: 'asc' }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.user.count({ where }),
  ]);

  return {
    items: users.map(toPublicUser),
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getUser(id) {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) throw new AppError(404, 'USER_NOT_FOUND', 'Korisnik ne postoji');
  return toPublicUser(user);
}

// Aktiviranje / deaktiviranje. Moderator sme samo članove, admin sve osim admina.
export async function setStatus(actor, targetId, isActive) {
  if (actor.id === targetId) {
    throw new AppError(400, 'CANNOT_CHANGE_SELF', 'Ne možete menjati status sopstvenog naloga');
  }
  const target = await prisma.user.findUnique({ where: { id: targetId } });
  if (!target) throw new AppError(404, 'USER_NOT_FOUND', 'Korisnik ne postoji');

  const allowed = CAN_MANAGE_STATUS_OF[actor.role] ?? [];
  if (!allowed.includes(target.role)) {
    throw new AppError(403, 'FORBIDDEN', 'Nemate dozvolu da menjate status ovog korisnika');
  }
  if (target.isActive === isActive) return toPublicUser(target);

  const updated = await prisma.user.update({ where: { id: targetId }, data: { isActive } });
  await logActivity(
    actor.id,
    isActive ? AUDIT_ACTIONS.USER_ACTIVATED : AUDIT_ACTIONS.USER_DEACTIVATED,
    'User',
    targetId,
  );
  return toPublicUser(updated);
}

// Promena uloge: samo admin, ne nad sobom (da sistem ne ostane bez admina).
export async function setRole(actor, targetId, role) {
  if (actor.id === targetId) {
    throw new AppError(400, 'CANNOT_CHANGE_SELF', 'Ne možete menjati sopstvenu ulogu');
  }
  const target = await prisma.user.findUnique({ where: { id: targetId } });
  if (!target) throw new AppError(404, 'USER_NOT_FOUND', 'Korisnik ne postoji');
  if (target.role === role) return toPublicUser(target);

  const updated = await prisma.user.update({ where: { id: targetId }, data: { role } });
  await logActivity(actor.id, AUDIT_ACTIONS.USER_ROLE_CHANGED, 'User', targetId, {
    from: target.role,
    to: role,
  });
  return toPublicUser(updated);
}

