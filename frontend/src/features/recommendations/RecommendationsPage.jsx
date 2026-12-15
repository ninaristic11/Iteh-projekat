
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client.js';
import PageHeader from '../../components/PageHeader.jsx';
import { BookCard } from '../../components/BookCard.jsx';
import Button from '../../components/Button.jsx';
import Notice from '../../components/Notice.jsx';
import './recommendations.css';

export default function RecommendationsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadRecommendations() {
      setLoading(true);
      setError('');

      try {
        const result = await api.get('/recommendations');

        if (!cancelled) {
          setData(result);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof TypeError
              ? 'Nije moguće uspostaviti vezu sa serverom.'
              : err.message || 'Došlo je do greške pri učitavanju preporuka.',
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadRecommendations();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  return (
    <div className="recommendations-page">
      <PageHeader
        title="Preporuke za vas"
        description="Otkrijte knjige koje odgovaraju vašim čitalačkim interesovanjima."
        actions={
          <Link to="/catalog" className="btn btn-secondary btn-md">
            Pogledaj katalog
          </Link>
        }
      />

      {loading ? (
        <p className="muted" role="status">
          Učitavanje preporuka…
        </p>
      ) : error ? (
        <div className="recommendations-error" role="alert">
          <Notice tone="error">{error}</Notice>

          <Button
            variant="secondary"
            onClick={() => setReloadKey((key) => key + 1)}
          >
            Pokušaj ponovo
          </Button>
        </div>
      ) : !data?.recommendations?.length ? (
        <div className="recommendations-empty">
          <h2>Trenutno nema novih preporuka</h2>
          <p>
            Posetite katalog i istražite ostale naslove iz naše biblioteke.
          </p>
          <Link to="/catalog" className="btn btn-primary btn-md">
            Istraži katalog
          </Link>
        </div>
      ) : (
        <>
          <section className="recommendations-intro">
            <h2>
              {data.personalized
                ? 'Izabrano prema vašem ukusu'
                : 'Otkrijte knjige iz naše biblioteke'}
            </h2>

            <p>
              {data.personalized
                ? 'Na osnovu vaših prethodnih pozajmica izdvojili smo knjige autora i žanrova koji bi mogli da vas zainteresuju, uz dodatne predloge iz kataloga.'
                : 'Još nemamo dovoljno podataka za personalizovane preporuke. Za početak vam predlažemo popularne i druge naslove iz kataloga.'}
            </p>
          </section>

          <div className="recommendations-heading">
            <h2>Preporučene knjige</h2>
            <span className="muted">
              Broj preporuka: {data.recommendations.length}
            </span>
          </div>

          <div className="book-grid">
            {data.recommendations.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                footer={
                  <div className="recommendation-reasons">
                    <h4>
                      {book.score > 0
                        ? 'Zašto vam preporučujemo ovu knjigu?'
                        : 'Predlog za čitanje'}
                    </h4>

                    <ul>
                      {book.reasons.map((reason, index) => (
                        <li key={index}>{reason}</li>
                      ))}
                    </ul>
                  </div>
                }
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
