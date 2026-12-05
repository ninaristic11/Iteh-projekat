import { useCallback, useEffect, useState } from 'react';
import { api } from '../../api/client.js';
import DataTable from '../../components/DataTable.jsx';

const ACTION_LABELS = {
  USER_REGISTERED: 'Registracija',
  USER_LOGGED_IN: 'Prijava',
  USER_LOGIN_FAILED: 'Neuspešna prijava',
  USER_LOGGED_OUT: 'Odjava',
  USER_ACTIVATED: 'Aktiviran nalog',
  USER_DEACTIVATED: 'Deaktiviran nalog',
  USER_ROLE_CHANGED: 'Promena uloge',
  // Ostali moduli dodaju svoje: BOOK_CREATED: 'Dodata knjiga', LOAN_ISSUED: 'Izdata knjiga' ...
};

const fmt = (d) => new Date(d).toLocaleString('sr-RS', { dateStyle: 'short', timeStyle: 'short' });

export default function AuditLogPage() {
  const [filters, setFilters] = useState({ action: '', from: '', to: '' });
  const [page, setPage] = useState(1);
  const [actions, setActions] = useState([]);
  const [data, setData] = useState({ items: [], page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/audit-log/actions').then(setActions).catch(() => {});
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      // "to" uključuje ceo izabrani dan
      const to = filters.to ? `${filters.to}T23:59:59` : undefined;
      setData(await api.get('/audit-log', { ...filters, to, page }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    load();
  }, [load]);

  const setFilter = (key) => (e) => {
    setPage(1);
    setFilters((f) => ({ ...f, [key]: e.target.value }));
  };

  const columns = [
    { key: 'createdAt', header: 'Vreme', width: 150, render: (r) => fmt(r.createdAt) },
    {
      key: 'user',
      header: 'Korisnik',
      render: (r) => (r.user ? `${r.user.firstName} ${r.user.lastName}` : <span className="muted">—</span>),
    },
    { key: 'action', header: 'Akcija', render: (r) => ACTION_LABELS[r.action] ?? r.action },
    {
      key: 'entity',
      header: 'Objekat',
      render: (r) => (r.entityType ? `${r.entityType} #${r.entityId ?? '—'}` : '—'),
    },
    {
      key: 'details',
      header: 'Detalji',
      render: (r) => (r.details ? <code className="details-code">{JSON.stringify(r.details)}</code> : '—'),
    },
  ];

  return (
    <section>
      <div className="page-header">
        <h1>Istorija aktivnosti</h1>
        <span className="muted">Ukupno: {data.total}</span>
      </div>

      <div className="filters">
        <select value={filters.action} onChange={setFilter('action')} aria-label="Akcija">
          <option value="">Sve akcije</option>
          {actions.map((a) => (
            <option key={a} value={a}>{ACTION_LABELS[a] ?? a}</option>
          ))}
        </select>
        <label className="inline">
          Od <input type="date" value={filters.from} onChange={setFilter('from')} />
        </label>
        <label className="inline">
          Do <input type="date" value={filters.to} onChange={setFilter('to')} />
        </label>
      </div>

      {error && <p className="alert" role="alert">{error}</p>}

      <DataTable columns={columns} rows={data.items} loading={loading} emptyText="Nema zapisa"
        page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
    </section>
  );
}
