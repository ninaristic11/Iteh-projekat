import { ROLES } from './roles.js';

// Stavke menija i prečice na početnoj strani. Jedno mesto za sve module.
// roles: null = vide svi (i gost), [] = samo prijavljeni, [ROLES.X] = samo te uloge.
export const NAV_ITEMS = [
  { to: '/', label: 'Početna', icon: 'home', roles: null, home: false },
  {
    to: '/catalog',
    label: 'Katalog',
    icon: 'book',
    roles: null,
    description: 'Pretraga naslova i dostupnih primeraka',
  },
  {
    to: '/loans',
    label: 'Pozajmice',
    icon: 'book',
    roles: [ROLES.MEMBER, ROLES.LIBRARIAN],
    description: 'Pregled pozajmica, izdavanje, vraćanje i red čekanja',
  },
  {
  to: '/recommendations',
  label: 'Preporuke za vas',
  icon: 'book',
  roles: [ROLES.MEMBER],
  description: 'Personalizovane preporuke na osnovu istorije pozajmica',
  },
  {
    to: '/dashboard',
    label: 'Dashboard',
    icon: 'chart',
    roles: [ROLES.LIBRARIAN, ROLES.ADMIN],
    description: 'Pregled statistike i aktivnosti biblioteke',
  },
  {
    to: '/members',
    label: 'Članovi',
    icon: 'users',
    roles: [ROLES.ADMIN, ROLES.MODERATOR],
    description: 'Pretraga naloga, aktiviranje, deaktiviranje i dodela uloga',
  },
  {
    to: '/audit-log',
    label: 'Istorija aktivnosti',
    icon: 'history',
    roles: [ROLES.ADMIN, ROLES.MODERATOR],
    description: 'Ko je šta uradio i kada, sa filterom po akciji i periodu',
  },
  {
    to: '/profile',
    label: 'Moj profil',
    icon: 'user',
    roles: [],
    description: 'Vaši podaci i uloga u sistemu',
  },
];

export function visibleNavItems(user) {
  return NAV_ITEMS.filter((i) => i.roles === null || (user && (i.roles.length === 0 || i.roles.includes(user.role))));
}