import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';

export default function ForbiddenPage() {
  return (
    <section className="intro">
      <Icon name="lock" size={32} className="intro-icon" />
      <h1>Nemate pristup ovoj stranici</h1>
      <p className="lead">
        Stranica je dostupna samo određenim ulogama. Ako mislite da bi trebalo da je vidite, obratite
        se administratoru.
      </p>
      <div className="button-row">
        <Link to="/" className="btn btn-secondary btn-md">Nazad na početnu</Link>
      </div>
    </section>
  );
}
