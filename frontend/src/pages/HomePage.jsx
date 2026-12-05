import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { ROLE_LABELS } from '../constants/roles.js';

export default function HomePage() {
  const { user } = useAuth();

  return (
    <section className="card">
      <h1>Dobrodošli u biblioteku</h1>
      {user ? (
        <p>
          Prijavljeni ste kao <strong>{user.firstName} {user.lastName}</strong> ({ROLE_LABELS[user.role]}).
        </p>
      ) : (
        <p>
          Kao gost možete pregledati katalog. <Link to="/login">Prijavite se</Link> ili{' '}
          <Link to="/register">napravite nalog</Link> da biste pozajmljivali knjige.
        </p>
      )}
    </section>
  );
}
