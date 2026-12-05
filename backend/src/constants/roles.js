// Uloge u sistemu. Gost = neulogovan korisnik, nema svoj zapis.
export const ROLES = Object.freeze({
  MEMBER: 'MEMBER',
  LIBRARIAN: 'LIBRARIAN',
  MODERATOR: 'MODERATOR',
  ADMIN: 'ADMIN',
});

export const ALL_ROLES = Object.values(ROLES);

// Ko kome sme da menja status (aktivan/deaktiviran).
export const CAN_MANAGE_STATUS_OF = Object.freeze({
  ADMIN: [ROLES.MEMBER, ROLES.LIBRARIAN, ROLES.MODERATOR],
  MODERATOR: [ROLES.MEMBER],
});
