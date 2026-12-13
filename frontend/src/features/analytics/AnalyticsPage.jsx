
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

const monthlyActivity = [
  { month: 'Jul', loans: 25, reservations: 4 },
  { month: 'Avg', loans: 32, reservations: 6 },
  { month: 'Sep', loans: 40, reservations: 5 },
  { month: 'Okt', loans: 45, reservations: 8 },
  { month: 'Nov', loans: 58, reservations: 10 },
  { month: 'Dec', loans: 48, reservations: 9 },
];

const popularGenres = [
  { name: 'Klasici', value: 87, fill: '#213f86' },
  { name: 'Romani', value: 74, fill: '#5276b5' },
  { name: 'Fantastika', value: 50, fill: '#85a5d5' },
  { name: 'IT', value: 37, fill: '#b9cce8' },
];

const popularBooks = [
  { name: 'Na Drini ćuprija', loans: 24 },
  { name: 'Ana Karenjina', loans: 18 },
  { name: 'Zločin i kazna', loans: 16 },
  { name: 'Clean Code', loans: 12 },
  { name: 'Prokleta avlija', loans: 10 },
];

const activeUsers = [
  { name: 'Korisnik 1', loans: 16 },
  { name: 'Korisnik 2', loans: 12 },
  { name: 'Korisnik 3', loans: 10 },
  { name: 'Korisnik 4', loans: 8 },
  { name: 'Korisnik 5', loans: 6 },
];

export default function AnalyticsPage() {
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

      <section
        className="analytics-charts-grid"
        aria-label="Grafički prikaz statistike"
      >
        <article className="analytics-panel">
          <h2>Pozajmice i rezervacije po mesecima</h2>
          <p>Mesečni pregled aktivnosti biblioteke.</p>

          <div className="analytics-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyActivity}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                />
                <XAxis dataKey="month" />
                <YAxis allowDecimals={false} />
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
          <p>Raspodela pozajmica prema žanrovima knjiga.</p>

          <div className="analytics-chart">
            <ResponsiveContainer width="100%" height="100%">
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
                  formatter={(value) => [value, 'Pozajmice']}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="analytics-panel">
          <h2>Najpopularnije knjige</h2>
          <p>Pet knjiga sa najvećim brojem pozajmica.</p>

          <div className="analytics-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={popularBooks}
                layout="vertical"
                margin={{ top: 10, right: 20, bottom: 10, left: 10 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                />
                <XAxis type="number" allowDecimals={false} />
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
        </article>

        <article className="analytics-panel">
          <h2>Najaktivniji korisnici</h2>
          <p>Pet korisnika sa najvećim brojem pozajmica.</p>

          <div className="analytics-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={activeUsers}
                layout="vertical"
                margin={{ top: 10, right: 20, bottom: 10, left: 10 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                />
                <XAxis type="number" allowDecimals={false} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={100}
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
        </article>
      </section>
    </div>
  );
}
