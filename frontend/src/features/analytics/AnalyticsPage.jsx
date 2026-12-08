import PageHeader from '../../components/PageHeader.jsx';
import StatCard from '../../components/StatCard.jsx';
import './analytics.css';

export default function AnalyticsPage() {
  const statistics = [
    {
      title: 'Ukupno pozajmica',
      value: 248,
      description: 'Evidentirane pozajmice',
    },
    {
      title: 'Aktivni korisnici',
      value: 86,
      description: 'Aktivni članovi biblioteke',
    },
    {
      title: 'Ukupno rezervacija',
      value: 42,
      description: 'Evidentirane rezervacije',
    },
    {
      title: 'Ukupno knjiga',
      value: 520,
      description: 'Naslovi u katalogu',
    },
  ];

  return (
    <div className="analytics-page">
      <PageHeader
        title="Analitika biblioteke"
        description="Pregled statistike i aktivnosti biblioteke."
      />

      <p className="analytics-demo-notice">
        Trenutno su prikazani testni podaci.
      </p>

      <section
        className="analytics-stats-grid"
        aria-label="Statistički pokazatelji"
      >
        {statistics.map((stat) => (
          <StatCard
            key={stat.title}
            title={stat.title}
            value={stat.value}
            description={stat.description}
          />
        ))}
      </section>

      <section className="analytics-charts-grid">
        <article className="analytics-panel">
          <h2>Pozajmice i rezervacije po mesecima</h2>
          <p>Ovde će biti prikazan mesečni pregled aktivnosti.</p>
        </article>

        <article className="analytics-panel">
          <h2>Najpopularniji žanrovi</h2>
          <p>Ovde će biti prikazana statistika po žanrovima.</p>
        </article>

        <article className="analytics-panel">
          <h2>Najpopularnije knjige</h2>
          <p>Ovde će biti prikazane najčešće pozajmljivane knjige.</p>
        </article>

        <article className="analytics-panel">
          <h2>Najaktivniji korisnici</h2>
          <p>Ovde će biti prikazani najaktivniji članovi biblioteke.</p>
        </article>
      </section>
    </div>
  );
}