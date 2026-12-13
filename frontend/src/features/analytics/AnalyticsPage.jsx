import { useEffect, useState } from 'react';
import { api } from '../../api/client.js';
import PageHeader from '../../components/PageHeader.jsx';
import StatCard from '../../components/StatCard.jsx';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
} from 'recharts';
import './analytics.css';

const GENRE_COLORS = [
  '#213f86',
  '#5276b5',
  '#85a5d5',
  '#b9cce8',
  '#356859',
  '#70a288',
  '#b58b45',
  '#8b6fa8',
];

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadAnalytics() {
      setLoading(true);
      setError('');

      try {
        const result = await api.get('/analytics');

        if (!cancelled) {
          setData(result);
        }
      } catch (err) {
        if (!cancelled) {
          setData(null);
          setError(
  err instanceof TypeError
    ? 'Nije moguće uspostaviti vezu sa serverom. Pokušajte ponovo.'
    : err.message ||
        'Došlo je do greške pri učitavanju analitike.',
);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadAnalytics();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const statistics = data
    ? [
        {
          title: 'Ukupno pozajmica',
          value: data.statistics.totalLoans,
          description: 'Evidentirane pozajmice',
        },
        {
          title: 'Aktivni korisnici',
          value: data.statistics.activeMembers,
          description: 'Aktivni članovi biblioteke',
        },
        {
          title: 'Ukupno rezervacija',
          value: data.statistics.totalReservations,
          description: 'Evidentirane rezervacije',
        },
        {
          title: 'Ukupno knjiga',
          value: data.statistics.totalBooks,
          description: 'Naslovi u katalogu',
        },
      ]
    : [];

  const monthlyActivity = data?.monthlyActivity ?? [];

  const popularGenres = (data?.popularGenres ?? []).map(
    (genre, index) => ({
      ...genre,
      fill: GENRE_COLORS[index % GENRE_COLORS.length],
    }),
  );

  const popularBooks = data?.popularBooks ?? [];
  const activeUsers = data?.activeUsers ?? [];

  const hasMonthlyActivity = monthlyActivity.some(
    (month) => month.loans > 0 || month.reservations > 0,
  );

  return (
    <div className="analytics-page">
      <PageHeader
        title="Analitika biblioteke"
        description="Pregled statistike i aktivnosti biblioteke."
      />

      {loading && (
        <div
          className="analytics-state"
          role="status"
        >
          Učitavanje statističkih podataka...
        </div>
      )}

      {!loading && error && (
        <div
          className="analytics-state analytics-error"
          role="alert"
        >
          <p>{error}</p>

          <button
            type="button"
            className="analytics-retry-button"
            onClick={() => setReloadKey((key) => key + 1)}
          >
            Pokušaj ponovo
          </button>
        </div>
      )}

      {!loading && !error && data && (
        <>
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

          <section
            className="analytics-charts-grid"
            aria-label="Grafički prikaz statistike"
          >
            <article className="analytics-panel">
              <h2>Pozajmice i rezervacije po mesecima</h2>
              <p>
                Pregled aktivnosti biblioteke u poslednjih
                šest meseci.
              </p>

              {!hasMonthlyActivity && (
                <p className="analytics-empty-message">
                  Nema evidentiranih aktivnosti u ovom periodu.
                </p>
              )}

              <div className="analytics-chart">
                <ResponsiveContainer
                  width="100%"
                  height="100%"
                >
                  <BarChart data={monthlyActivity}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                    />
                    <XAxis dataKey="month" />
                    <YAxis
                      allowDecimals={false}
                      domain={[0, 'auto']}
                    />
                    <Tooltip />
                    <Legend />

                    <Bar
                      dataKey="loans"
                      name="Pozajmice"
                      fill="#213f86"
                      radius={[4, 4, 0, 0]}
                    />

                    <Bar
                      dataKey="reservations"
                      name="Rezervacije"
                      fill="#85a5d5"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </article>

            <article className="analytics-panel">
              <h2>Najpopularniji žanrovi</h2>
              <p>
                Raspodela pozajmica prema žanrovima knjiga.
              </p>

              {popularGenres.length === 0 ? (
                <div className="analytics-empty">
                  Nema podataka o pozajmicama po žanrovima.
                </div>
              ) : (
                <div className="analytics-chart">
                  <ResponsiveContainer
                    width="100%"
                    height="100%"
                  >
                    <PieChart>
                      <Pie
                        data={popularGenres}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="45%"
                        innerRadius="35%"
                        outerRadius="65%"
                        paddingAngle={2}
                        label={({ percent }) =>
                          `${((percent ?? 0) * 100).toFixed(0)}%`
                        }
                      />

                      <Tooltip
                        formatter={(value) => [
                          value,
                          'Pozajmice',
                        ]}
                      />

                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </article>

            <article className="analytics-panel">
              <h2>Najpopularnije knjige</h2>
              <p>
                Pet knjiga sa najvećim brojem pozajmica.
              </p>

              {popularBooks.length === 0 ? (
                <div className="analytics-empty">
                  Još uvek nema evidentiranih pozajmica knjiga.
                </div>
              ) : (
                <div className="analytics-chart">
                  <ResponsiveContainer
                    width="100%"
                    height="100%"
                  >
                    <BarChart
                      data={popularBooks}
                      layout="vertical"
                      margin={{
                        top: 10,
                        right: 20,
                        bottom: 10,
                        left: 10,
                      }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        horizontal={false}
                      />

                      <XAxis
                        type="number"
                        allowDecimals={false}
                      />

                      <YAxis
                        type="category"
                        dataKey="name"
                        width={120}
                        tick={{ fontSize: 12 }}
                      />

                      <Tooltip />

                      <Bar
                        dataKey="loans"
                        name="Pozajmice"
                        fill="#213f86"
                        radius={[0, 4, 4, 0]}
                        barSize={22}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </article>

            <article className="analytics-panel">
              <h2>Najaktivniji korisnici</h2>
              <p>
                Pet korisnika sa najvećim brojem pozajmica.
              </p>

              {activeUsers.length === 0 ? (
                <div className="analytics-empty">
                  Još uvek nema podataka o aktivnosti članova.
                </div>
              ) : (
                <div className="analytics-chart">
                  <ResponsiveContainer
                    width="100%"
                    height="100%"
                  >
                    <BarChart
                      data={activeUsers}
                      layout="vertical"
                      margin={{
                        top: 10,
                        right: 20,
                        bottom: 10,
                        left: 10,
                      }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        horizontal={false}
                      />

                      <XAxis
                        type="number"
                        allowDecimals={false}
                      />

                      <YAxis
                        type="category"
                        dataKey="name"
                        width={110}
                        tick={{ fontSize: 12 }}
                      />

                      <Tooltip />

                      <Bar
                        dataKey="loans"
                        name="Pozajmice"
                        fill="#5276b5"
                        radius={[0, 4, 4, 0]}
                        barSize={22}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </article>
          </section>
        </>
      )}
    </div>
  );
}