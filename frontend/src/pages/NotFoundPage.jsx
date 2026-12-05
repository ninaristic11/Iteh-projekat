import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <section className="intro">
      <h1>Stranica ne postoji</h1>
      <p className="lead">Proverite adresu ili se vratite na početnu stranu.</p>
      <div className="button-row">
        <Link to="/" className="btn btn-secondary btn-md">Nazad na početnu</Link>
      </div>
    </section>
  );
}
