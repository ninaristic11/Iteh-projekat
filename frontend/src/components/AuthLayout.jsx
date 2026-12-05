import { Link, Outlet } from 'react-router-dom';
import { Logo, Shelf } from './Shelf.jsx';

// Raspored za prijavu i registraciju: levo polica, desno forma.
export default function AuthLayout() {
  return (
    <div className="auth">
      <section className="auth-panel" aria-hidden="true">
        <Link to="/" className="brand-link" tabIndex={-1}><Logo inverted /></Link>
        <p className="auth-panel-text">Sistem za članove i zaposlene biblioteke.</p>
        <Shelf count={26} className="auth-shelf" />
      </section>
      <main className="auth-main" id="sadrzaj">
        <Link to="/" className="brand-link auth-mobile-brand"><Logo /></Link>
        <div className="auth-form">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
