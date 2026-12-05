import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { ROLE_LABELS } from '../constants/roles.js';
import { visibleNavItems } from '../constants/navigation.js';
import { Logo } from './Shelf.jsx';
import Icon from './Icon.jsx';

// Raspored aplikacije: bočni meni + sadržaj. Na telefonu meni se otvara dugmetom.
export default function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [location.pathname]);

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  const items = visibleNavItems(user);

  return (
    <div className={`shell ${open ? 'shell-open' : ''}`}>
      <a href="#sadrzaj" className="skip-link">Preskoči na sadržaj</a>

      <header className="topbar">
        <Link to="/" className="brand-link"><Logo /></Link>
        <button
          type="button"
          className="icon-button"
          aria-expanded={open}
          aria-controls="glavni-meni"
          onClick={() => setOpen((o) => !o)}
        >
          <Icon name={open ? 'x' : 'menu'} label={open ? 'Zatvori meni' : 'Otvori meni'} />
        </button>
      </header>

      <aside className="sidebar" id="glavni-meni">
        <Link to="/" className="brand-link sidebar-brand"><Logo /></Link>

        <nav className="side-nav" aria-label="Glavni meni">
          {items.map((i) => (
            <NavLink key={i.to} to={i.to} end={i.to === '/'} className="side-link">
              <Icon name={i.icon} />
              <span>{i.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="side-footer">
          {user ? (
            <>
              <div className="side-user">
                <span className="side-user-name">{user.firstName} {user.lastName}</span>
                <span className="side-user-role">{ROLE_LABELS[user.role]}</span>
              </div>
              <button type="button" className="side-link side-logout" onClick={handleLogout}>
                <Icon name="logout" />
                <span>Odjavi se</span>
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="side-link">
                <Icon name="login" />
                <span>Prijava</span>
              </NavLink>
              <NavLink to="/register" className="side-link">
                <Icon name="userPlus" />
                <span>Napravi nalog</span>
              </NavLink>
            </>
          )}
        </div>
      </aside>

      <div className="scrim" onClick={() => setOpen(false)} aria-hidden="true" />

      <main className="content" id="sadrzaj" tabIndex={-1}>
        <Outlet />
      </main>
    </div>
  );
}
