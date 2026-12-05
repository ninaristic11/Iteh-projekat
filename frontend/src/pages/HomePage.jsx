import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { ROLE_LABELS } from '../constants/roles.js';
import { visibleNavItems } from '../constants/navigation.js';
import Icon from '../components/Icon.jsx';

export default function HomePage() {
  const { user } = useAuth();

  if (!user) {
    return (
      <section className="intro">
        <h1>Biblioteka</h1>
        <p className="lead">
          Za pozajmice, rezervacije i red čekanja potreban je članski nalog. Nalog je besplatan i
          otvarate ga sami.
        </p>
        <div className="button-row">
          <Link to="/register" className="btn btn-primary btn-md">Napravi nalog</Link>
          <Link to="/login" className="btn btn-secondary btn-md">Prijavi se</Link>
        </div>
      </section>
    );
  }

  const shortcuts = visibleNavItems(user).filter((i) => i.description);

  return (
    <>
      <header className="page-header">
        <div>
          <h1>Zdravo, {user.firstName}</h1>
          <p className="page-description">Prijavljeni ste kao {ROLE_LABELS[user.role].toLowerCase()}.</p>
        </div>
      </header>

      <ul className="shortcut-list">
        {shortcuts.map((s) => (
          <li key={s.to}>
            <Link to={s.to} className="shortcut">
              <Icon name={s.icon} size={22} />
              <span className="shortcut-text">
                <span className="shortcut-title">{s.label}</span>
                <span className="shortcut-desc">{s.description}</span>
              </span>
              <Icon name="chevronRight" size={18} className="shortcut-chevron" />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
