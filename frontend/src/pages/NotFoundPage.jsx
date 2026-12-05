import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <section className="card narrow center">
      <h1>404</h1>
      <p>Stranica ne postoji.</p>
      <Link to="/">Nazad na početnu</Link>
    </section>
  );
}
