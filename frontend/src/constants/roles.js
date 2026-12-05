// Mora da se poklapa sa enum Role u backend/prisma/schema.prisma
export const ROLES = Object.freeze({
  MEMBER: 'MEMBER',
  LIBRARIAN: 'LIBRARIAN',
  MODERATOR: 'MODERATOR',
  ADMIN: 'ADMIN',
});

export const ROLE_LABELS = Object.freeze({
  MEMBER: 'Član',
  LIBRARIAN: 'Bibliotekar',
  MODERATOR: 'Moderator',
  ADMIN: 'Administrator',
});
