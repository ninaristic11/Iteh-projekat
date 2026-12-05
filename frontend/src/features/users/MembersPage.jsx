import { useCallback, useEffect, useState } from 'react';
import { api } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useDebounce } from '../../hooks/useDebounce.js';
import { ROLES, ROLE_LABELS } from '../../constants/roles.js';
import PageHeader from '../../components/PageHeader.jsx';
import DataTable from '../../components/DataTable.jsx';
import Button from '../../components/Button.jsx';
import ConfirmModal from '../../components/ConfirmModal.jsx';
import Notice from '../../components/Notice.jsx';
import FormInput, { FormSelect } from '../../components/FormInput.jsx';
import { Badge, RoleBadge, StatusBadge } from '../../components/Badge.jsx';

// Ko kome sme da menja status; isto pravilo kao na backendu (constants/roles.js).
const CAN_MANAGE_STATUS_OF = {
  ADMIN: [ROLES.MEMBER, ROLES.LIBRARIAN, ROLES.MODERATOR],
  MODERATOR: [ROLES.MEMBER],
};

const ROLE_OPTIONS = Object.values(ROLES).map((r) => ({ value: r, label: ROLE_LABELS[r] }));

const fullName = (u) => `${u.firstName} ${u.lastName}`;

export default function MembersPage() {
  const { user: me, hasRole } = useAuth();
  const isAdmin = hasRole(ROLES.ADMIN);

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search.trim(), 300);
  const [role, setRole] = useState(isAdmin ? '' : ROLES.MEMBER);
  const [isActive, setIsActive] = useState('');
  const [page, setPage] = useState(1);

  const [data, setData] = useState({ items: [], page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [target, setTarget] = useState(null); // korisnik za koga se potvrđuje (de)aktivacija
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setData(await api.get('/users', { search: debouncedSearch, role, isActive, page }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, role, isActive, page]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => setPage(1), [debouncedSearch, role, isActive]);

  const hasFilters = search || isActive || (isAdmin ? role : role !== ROLES.MEMBER);
  function clearFilters() {
    setSearch('');
    setRole(isAdmin ? '' : ROLES.MEMBER);
    setIsActive('');
  }

  async function confirmStatusChange() {
    setSaving(true);
    setSuccess('');
    try {
      const updated = await api.patch(`/users/${target.id}/status`, { isActive: !target.isActive });
      setSuccess(`Nalog korisnika ${fullName(updated)} je ${updated.isActive ? 'aktiviran' : 'deaktiviran'}.`);
      setTarget(null);
      await load();
    } catch (err) {
      setError(err.message);
      setTarget(null);
    } finally {
      setSaving(false);
    }
  }

  async function changeRole(u, newRole) {
    setSuccess('');
    setError('');
    try {
      const updated = await api.patch(`/users/${u.id}/role`, { role: newRole });
      setSuccess(`${fullName(updated)} sada ima ulogu: ${ROLE_LABELS[updated.role].toLowerCase()}.`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  const canManage = (u) => u.id !== me.id && (CAN_MANAGE_STATUS_OF[me.role] ?? []).includes(u.role);

  const columns = [
    {
      key: 'name',
      header: 'Korisnik',
      render: (u) => (
        <div className="cell-person">
          <span className="cell-primary">
            {fullName(u)} {u.id === me.id && <Badge>Vi</Badge>}
          </span>
          <span className="cell-secondary">{u.email}</span>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Uloga',
      width: 190,
      render: (u) =>
        isAdmin && u.id !== me.id ? (
          <select
            className="select-compact"
            value={u.role}
            onChange={(e) => changeRole(u, e.target.value)}
            aria-label={`Uloga korisnika ${fullName(u)}`}
          >
            {ROLE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        ) : (
          <RoleBadge role={u.role} />
        ),
    },
    { key: 'isActive', header: 'Status', width: 150, render: (u) => <StatusBadge active={u.isActive} /> },
    {
      key: 'createdAt',
      header: 'Nalog otvoren',
      width: 140,
      render: (u) => <span className="nowrap">{new Date(u.createdAt).toLocaleDateString('sr-Latn-RS')}</span>,
    },
    {
      key: 'actions',
      header: 'Akcije',
      hideHeader: true,
      align: 'end',
      width: 140,
      render: (u) =>
        canManage(u) && (
          <Button
            size="sm"
            variant={u.isActive ? 'danger-quiet' : 'secondary'}
            onClick={() => setTarget(u)}
            aria-label={`${u.isActive ? 'Deaktiviraj' : 'Aktiviraj'} nalog korisnika ${fullName(u)}`}
          >
            {u.isActive ? 'Deaktiviraj' : 'Aktiviraj'}
          </Button>
        ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Članovi"
        description={
          isAdmin
            ? 'Svi nalozi u sistemu. Ulogu menjate izborom iz liste, a pristup dugmetom Deaktiviraj.'
            : 'Nalozi članova biblioteke. Deaktiviran član ne može da se prijavi ni da pozajmljuje.'
        }
      />

      <div className="toolbar">
        <FormInput
          label="Pretraga"
          type="search"
          icon="search"
          placeholder="Ime, prezime ili email"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="toolbar-grow"
        />
        <FormSelect
          label="Uloga"
          value={role}
          onChange={(e) => setRole(e.target.value)}
          options={[{ value: '', label: 'Sve uloge' }, ...ROLE_OPTIONS]}
        />
        <FormSelect
          label="Status"
          value={isActive}
          onChange={(e) => setIsActive(e.target.value)}
          options={[
            { value: '', label: 'Svi' },
            { value: 'true', label: 'Aktivni' },
            { value: 'false', label: 'Deaktivirani' },
          ]}
        />
        {hasFilters && (
          <Button variant="ghost" onClick={clearFilters} className="toolbar-clear">Poništi filtere</Button>
        )}
      </div>

      <Notice tone="success" onClose={() => setSuccess('')}>{success}</Notice>
      <Notice tone="error" onClose={() => setError('')}>{error}</Notice>

      <DataTable
        caption="Lista korisnika"
        columns={columns}
        rows={data.items}
        loading={loading}
        emptyText={hasFilters ? 'Nijedan nalog ne odgovara filterima.' : 'Još nema naloga.'}
        page={data.page}
        totalPages={data.totalPages}
        total={data.total}
        onPageChange={setPage}
      />

      <ConfirmModal
        open={!!target}
        title={target?.isActive ? `Deaktivirati nalog: ${target && fullName(target)}?` : `Aktivirati nalog: ${target && fullName(target)}?`}
        message={
          target &&
          (target.isActive
            ? 'Korisnik neće moći da se prijavi ni da pozajmljuje knjige. Nalog možete ponovo aktivirati u svakom trenutku.'
            : 'Korisnik ponovo može da se prijavi i koristi biblioteku.')
        }
        confirmText={target?.isActive ? 'Deaktiviraj nalog' : 'Aktiviraj nalog'}
        danger={target?.isActive}
        loading={saving}
        onConfirm={confirmStatusChange}
        onCancel={() => setTarget(null)}
      />
    </>
  );
}
