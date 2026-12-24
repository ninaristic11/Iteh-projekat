import { useCallback, useEffect, useState } from 'react';
import { api } from '../../api/client.js';
import { ROLE_LABELS } from '../../constants/roles.js';
import PageHeader from '../../components/PageHeader.jsx';
import DataTable from '../../components/DataTable.jsx';
import Button from '../../components/Button.jsx';
import Notice from '../../components/Notice.jsx';
import FormInput, { FormSelect } from '../../components/FormInput.jsx';

const ACTION_LABELS = {
  USER_REGISTERED: 'Registracija',
  USER_LOGGED_IN: 'Prijava',
  USER_LOGIN_FAILED: 'Neuspešna prijava',
  USER_LOGGED_OUT: 'Odjava',
  USER_ACTIVATED: 'Aktiviran nalog',
  USER_DEACTIVATED: 'Deaktiviran nalog',
  USER_ROLE_CHANGED: 'Promena uloge',
  BOOK_CREATED: 'Dodata knjiga',
  BOOK_UPDATED: 'Izmenjena knjiga',
  BOOK_DELETED: 'Obrisana knjiga',
  COPY_CREATED: 'Dodat primerak',
  COPY_STATUS_CHANGED: 'Promena statusa primerka',
  COPY_DELETED: 'Obrisan primerak',
  LOAN_ISSUED: 'Izdata knjiga',
  LOAN_RETURNED: 'Vraćena knjiga',
  LOAN_DUE_REMINDER_SENT: 'Poslat podsetnik za rok vraćanja',
  LOAN_OVERDUE_REMINDER_SENT: 'Poslato obaveštenje o kašnjenju',
  RESERVATION_CREATED: 'Ulazak u red čekanja',
  RESERVATION_ACCEPTED: 'Prihvaćena ponuda',
  RESERVATION_DECLINED: 'Odbijena ponuda',
  RESERVATION_CANCELLED: 'Otkazan red čekanja',
  RESERVATION_EXPIRED: 'Istekla ponuda',
  RESERVATION_OFFERED: 'Ponuđen primerak iz reda čekanja',
};

// Akcije koje traže pažnju (dobijaju boju u tabeli)
const WARNING_ACTIONS = new Set(['USER_LOGIN_FAILED', 'USER_DEACTIVATED']);

const ENTITY_LABELS = { User: 'Korisnik', Book: 'Knjiga', Copy: 'Primerak', Loan: 'Pozajmica', Reservation: 'Rezervacija' };

// Detalji kao rečenica umesto sirovog JSON-a
function describeDetails(action, details) {
  if (!details) return null;
  if (action === 'USER_ROLE_CHANGED') {
    return `${ROLE_LABELS[details.from] ?? details.from} u ${(ROLE_LABELS[details.to] ?? details.to).toLowerCase()}`;
  }
  if (action === 'USER_LOGIN_FAILED') return `Pokušaj za ${details.email}`;
  return Object.entries(details)
    .map(([k, v]) => `${k}: ${typeof v === 'object' ? JSON.stringify(v) : v}`)
    .join(', ');
}

const fmtDate = (d) => new Date(d).toLocaleDateString('sr-Latn-RS', { day: 'numeric', month: 'short', year: 'numeric' });
const fmtTime = (d) => new Date(d).toLocaleTimeString('sr-Latn-RS', { hour: '2-digit', minute: '2-digit' });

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
      // "do" uključuje ceo izabrani dan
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

  const hasFilters = filters.action || filters.from || filters.to;

  const columns = [
    {
      key: 'createdAt',
      header: 'Vreme',
      width: 150,
      render: (r) => (
        <div className="cell-stack">
          <span className="nowrap">{fmtDate(r.createdAt)}</span>
          <span className="cell-secondary">{fmtTime(r.createdAt)}</span>
        </div>
      ),
    },
    {
      key: 'user',
      header: 'Korisnik',
      render: (r) =>
        r.user ? (
          <div className="cell-stack">
            <span className="cell-primary">{r.user.firstName} {r.user.lastName}</span>
            <span className="cell-secondary">{ROLE_LABELS[r.user.role]}</span>
          </div>
        ) : (
          <span className="cell-secondary">Nepoznat korisnik</span>
        ),
    },
    {
      key: 'action',
      header: 'Akcija',
      render: (r) => (
        <span className={WARNING_ACTIONS.has(r.action) ? 'action action-warning' : 'action'}>
          {ACTION_LABELS[r.action] ?? r.action}
        </span>
      ),
    },
    {
      key: 'entity',
      header: 'Nad čim',
      render: (r) =>
        r.entityType ? `${ENTITY_LABELS[r.entityType] ?? r.entityType}${r.entityId ? ` #${r.entityId}` : ''}` : '',
    },
    {
      key: 'details',
      header: 'Detalji',
      render: (r) => <span className="cell-secondary">{describeDetails(r.action, r.details)}</span>,
    },
  ];

  return (
    <>
      <PageHeader
        title="Istorija aktivnosti"
        description="Svaka prijava, promena naloga i uloge, od najnovije. Zapisi se ne mogu menjati ni brisati."
      />

      <div className="toolbar">
        <FormSelect
          label="Akcija"
          value={filters.action}
          onChange={setFilter('action')}
          options={[{ value: '', label: 'Sve akcije' }, ...actions.map((a) => ({ value: a, label: ACTION_LABELS[a] ?? a }))]}
        />
        <FormInput label="Od datuma" type="date" value={filters.from} onChange={setFilter('from')} max={filters.to || undefined} />
        <FormInput label="Do datuma" type="date" value={filters.to} onChange={setFilter('to')} min={filters.from || undefined} />
        {hasFilters && (
          <Button variant="ghost" className="toolbar-clear" onClick={() => { setPage(1); setFilters({ action: '', from: '', to: '' }); }}>
            Poništi filtere
          </Button>
        )}
      </div>

      <Notice tone="error" onClose={() => setError('')}>{error}</Notice>

      <DataTable
        caption="Istorija aktivnosti"
        columns={columns}
        rows={data.items}
        loading={loading}
        emptyText={hasFilters ? 'Nema zapisa za izabrane filtere.' : 'Još nema zapisa.'}
        page={data.page}
        totalPages={data.totalPages}
        total={data.total}
        onPageChange={setPage}
      />
    </>
  );
}
