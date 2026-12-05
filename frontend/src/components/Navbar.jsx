import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { ROLES, ROLE_LABELS } from '../constants/roles.js';
import Button from './Button.jsx';

// Stavke menija po ulogama. Ostali moduli dodaju svoje stavke ovde.
const NAV_ITEMS = [
  { to: '/', label: 'Početna', roles: null }, // null = svi, i gost
  // Osoba 2: { to: '/catalog', label: 'Katalog', roles: null },
  // Osoba 3: { to: '/loans', label: 'Moje pozajmice', roles: [ROLES.MEMBER] },
  // Osoba 4: { to: '/dashboard', label: 'Dashboard', roles: [ROLES.LIBRARIAN, ROLES.ADMIN] },
  { to: '/members', label: 'Članovi', roles: [ROLES.ADMIN, ROLES.MODERATOR] },
  { to: '/audit-log', label: 'Istorija aktivnosti', roles: [ROLES.ADMIN, ROLES.MODERATOR] },
];

export default function Navbar() {
  const { user, logout, hasRole } = useAuth();
  const navigate = useNavigate();

  const visible = NAV_ITEMS.filter((i) => !i.roles || hasRole(...i.roles));

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">📚 Biblioteka</Link>
        <nav className="nav-links">
          {visible.map((i) => (
            <NavLink key={i.to} to={i.to} end={i.to === '/'}>
              {i.label}
            </NavLink>
          ))}
        </nav>
        <div className="nav-user">
          {user ? (
            <>
              <Link to="/profile" className="muted">
                {user.firstName} · {ROLE_LABELS[user.role]}
              </Link>
              <Button variant="ghost" size="sm" onClick={handleLogout}>Odjava</Button>
            </>
          ) : (
            <>
              <NavLink to="/login">Prijava</NavLink>
              <NavLink to="/register">Registracija</NavLink>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
