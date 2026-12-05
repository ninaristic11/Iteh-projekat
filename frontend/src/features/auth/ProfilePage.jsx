import { useAuth } from '../../context/AuthContext.jsx';
import { ROLE_LABELS } from '../../constants/roles.js';

export default function ProfilePage() {
  const { user } = useAuth();

  return (
    <section className="card narrow">
      <h1>Moj profil</h1>
      <dl className="details">
        <dt>Ime i prezime</dt>
        <dd>{user.firstName} {user.lastName}</dd>
        <dt>Email</dt>
        <dd>{user.email}</dd>
        <dt>Uloga</dt>
        <dd><span className={`badge role-${user.role.toLowerCase()}`}>{ROLE_LABELS[user.role]}</span></dd>
        <dt>Član od</dt>
        <dd>{new Date(user.createdAt).toLocaleDateString('sr-RS')}</dd>
      </dl>
    </section>
  );
}
