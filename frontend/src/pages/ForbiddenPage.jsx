import { Link } from 'react-router-dom';

export default function ForbiddenPage() {
  return (
    <section className="card narrow center">
      <h1>403</h1>
      <p>Nemate dozvolu za pristup ovoj stranici.</p>
      <Link to="/">Nazad na početnu</Link>
    </section>
  );
}
