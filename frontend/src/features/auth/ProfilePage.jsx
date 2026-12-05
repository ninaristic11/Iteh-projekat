import { useAuth } from '../../context/AuthContext.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import { RoleBadge, StatusBadge } from '../../components/Badge.jsx';

const ROLE_HELP = {
  MEMBER: 'Možete da pozajmljujete i rezervišete knjige i da ulazite u red čekanja.',
  LIBRARIAN: 'Vodite katalog, izdajete i primate knjige i pratite statistiku.',
  MODERATOR: 'Aktivirate i deaktivirate članske naloge i pratite istoriju aktivnosti.',
  ADMIN: 'Dodeljujete uloge, upravljate nalozima i imate uvid u istoriju i statistiku.',
};

export default function ProfilePage() {
  const { user } = useAuth();

  return (
    <>
      <PageHeader title="Moj profil" description={ROLE_HELP[user.role]} />

      <section className="panel">
        <dl className="details">
          <dt>Ime i prezime</dt>
          <dd>{user.firstName} {user.lastName}</dd>
          <dt>Email</dt>
          <dd>{user.email}</dd>
          <dt>Uloga</dt>
          <dd><RoleBadge role={user.role} /></dd>
          <dt>Status naloga</dt>
          <dd><StatusBadge active={user.isActive} /></dd>
          <dt>Nalog otvoren</dt>
          <dd>{new Date(user.createdAt).toLocaleDateString('sr-Latn-RS', { day: 'numeric', month: 'long', year: 'numeric' })}</dd>
        </dl>
      </section>
    </>
  );
}
