import { useCallback, useEffect, useState } from 'react';
import { api } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { ROLES, ROLE_LABELS } from '../../constants/roles.js';
import DataTable from '../../components/DataTable.jsx';
import Button from '../../components/Button.jsx';
import ConfirmModal from '../../components/ConfirmModal.jsx';

// Ko kome sme da menja status; isto pravilo kao na backendu (constants/roles.js).
const CAN_MANAGE_STATUS_OF = {
  ADMIN: [ROLES.MEMBER, ROLES.LIBRARIAN, ROLES.MODERATOR],
  MODERATOR: [ROLES.MEMBER],
};

export default function MembersPage() {
  const { user: me, hasRole } = useAuth();
  const isAdmin = hasRole(ROLES.ADMIN);

  const [filters, setFilters] = useState({ search: '', role: isAdmin ? '' : ROLES.MEMBER, isActive: '' });
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [target, setTarget] = useState(null); // korisnik za koga se potvrđuje (de)aktivacija
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setData(await api.get('/users', { ...filters, page }));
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

  async function confirmStatusChange() {
    setSaving(true);
    try {
      await api.patch(`/users/${target.id}/status`, { isActive: !target.isActive });
      setTarget(null);
      await load();
    } catch (err) {
      setError(err.message);
      setTarget(null);
    } finally {
      setSaving(false);
    }
  }

  async function changeRole(u, role) {
    try {
      await api.patch(`/users/${u.id}/role`, { role });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  const canManage = (u) => u.id !== me.id && (CAN_MANAGE_STATUS_OF[me.role] ?? []).includes(u.role);

  const columns = [
    { key: 'name', header: 'Ime i prezime', render: (u) => `${u.firstName} ${u.lastName}` },
    { key: 'email', header: 'Email' },
    {
      key: 'role',
      header: 'Uloga',
      render: (u) =>
        isAdmin && u.id !== me.id ? (
          <select value={u.role} onChange={(e) => changeRole(u, e.target.value)} aria-label="Uloga">
            {Object.values(ROLES).map((r) => (
              <option key={r} value={r}>{ROLE_LABELS[r]}</option>
            ))}
          </select>
        ) : (
          <span className={`badge role-${u.role.toLowerCase()}`}>{ROLE_LABELS[u.role]}</span>
        ),
    },
    {
      key: 'isActive',
      header: 'Status',
      render: (u) => (
        <span className={`badge ${u.isActive ? 'ok' : 'off'}`}>{u.isActive ? 'Aktivan' : 'Deaktiviran'}</span>
      ),
    },
    {
      key: 'actions',
      header: '',
      width: 140,
      render: (u) =>
        canManage(u) && (
          <Button size="sm" variant={u.isActive ? 'danger' : 'secondary'} onClick={() => setTarget(u)}>
            {u.isActive ? 'Deaktiviraj' : 'Aktiviraj'}
          </Button>
        ),
    },
  ];

  return (
    <section>
      <div className="page-header">
        <h1>Članovi</h1>
        <span className="muted">Ukupno: {data.total}</span>
      </div>

      <div className="filters">
        <input type="search" placeholder="Pretraga po imenu ili emailu" value={filters.search}
          onChange={setFilter('search')} aria-label="Pretraga" />
        <select value={filters.role} onChange={setFilter('role')} aria-label="Uloga">
          <option value="">Sve uloge</option>
          {Object.values(ROLES).map((r) => (
            <option key={r} value={r}>{ROLE_LABELS[r]}</option>
          ))}
        </select>
        <select value={filters.isActive} onChange={setFilter('isActive')} aria-label="Status">
          <option value="">Svi statusi</option>
          <option value="true">Aktivni</option>
          <option value="false">Deaktivirani</option>
        </select>
      </div>

      {error && <p className="alert" role="alert">{error}</p>}

      <DataTable columns={columns} rows={data.items} loading={loading} emptyText="Nema korisnika"
        page={data.page} totalPages={data.totalPages} onPageChange={setPage} />

      <ConfirmModal
        open={!!target}
        title={target?.isActive ? 'Deaktivirati nalog?' : 'Aktivirati nalog?'}
        message={
          target &&
          (target.isActive
            ? `${target.firstName} ${target.lastName} neće moći da se prijavi ni da pozajmljuje knjige.`
            : `${target.firstName} ${target.lastName} ponovo će moći da koristi biblioteku.`)
        }
        confirmText={target?.isActive ? 'Deaktiviraj' : 'Aktiviraj'}
        danger={target?.isActive}
        loading={saving}
        onConfirm={confirmStatusChange}
        onCancel={() => setTarget(null)}
      />
    </section>
  );
}
