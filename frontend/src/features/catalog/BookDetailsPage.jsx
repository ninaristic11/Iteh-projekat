import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { ROLES } from '../../constants/roles.js';
import PageHeader from '../../components/PageHeader.jsx';
import DataTable from '../../components/DataTable.jsx';
import Button from '../../components/Button.jsx';
import Icon from '../../components/Icon.jsx';
import Notice from '../../components/Notice.jsx';
import ConfirmModal from '../../components/ConfirmModal.jsx';
import FormInput from '../../components/FormInput.jsx';
import { Badge } from '../../components/Badge.jsx';

export const COPY_STATUS = {
  AVAILABLE: { label: 'Dostupan', plural: 'dostupno', tone: 'success' },
  RESERVED: { label: 'Rezervisan', plural: 'rezervisano', tone: 'warning' },
  LOANED: { label: 'Izdat', plural: 'izdato', tone: 'info' },
  UNAVAILABLE: { label: 'Nedostupan', plural: 'nedostupno', tone: 'danger' },
};

export default function BookDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { hasRole } = useAuth();
  const isLibrarian = hasRole(ROLES.LIBRARIAN);

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [inventoryNumber, setInventoryNumber] = useState('');
  const [inventoryError, setInventoryError] = useState('');
  const [adding, setAdding] = useState(false);

  const [copyToDelete, setCopyToDelete] = useState(null);
  const [confirmBookDelete, setConfirmBookDelete] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setBook(await api.get(`/books/${id}`));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function addCopy(e) {
    e.preventDefault();
    setInventoryError('');
    setSuccess('');
    if (!inventoryNumber.trim()) {
      setInventoryError('Unesite inventarski broj');
      return;
    }
    setAdding(true);
    try {
      const copy = await api.post(`/books/${id}/copies`, { inventoryNumber: inventoryNumber.trim() });
      setSuccess(`Dodat primerak ${copy.inventoryNumber}.`);
      setInventoryNumber('');
      await load();
    } catch (err) {
      setInventoryError(err.message);
    } finally {
      setAdding(false);
    }
  }

  async function toggleStatus(copy) {
    setSuccess('');
    setError('');
    const status = copy.status === 'AVAILABLE' ? 'UNAVAILABLE' : 'AVAILABLE';
    try {
      await api.patch(`/copies/${copy.id}/status`, { status });
      setSuccess(`Primerak ${copy.inventoryNumber} je sada ${COPY_STATUS[status].label.toLowerCase()}.`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteCopy() {
    setSaving(true);
    setSuccess('');
    try {
      await api.delete(`/copies/${copyToDelete.id}`);
      setSuccess(`Primerak ${copyToDelete.inventoryNumber} je obrisan.`);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setCopyToDelete(null);
      setSaving(false);
    }
  }

  async function deleteBook() {
    setSaving(true);
    try {
      await api.delete(`/books/${id}`);
      navigate('/catalog', { replace: true });
    } catch (err) {
      setError(err.message);
      setConfirmBookDelete(false);
    } finally {
      setSaving(false);
    }
  }

  if (loading && !book) return <p className="muted">Učitavanje…</p>;
  if (!book) {
    return (
      <>
        <Notice tone="error">{error || 'Knjiga ne postoji.'}</Notice>
        <Link to="/catalog">Nazad na katalog</Link>
      </>
    );
  }

  const counts = book.copiesByStatus;
  // Ručno se menja samo dostupan <-> nedostupan; izdate i rezervisane vodi modul pozajmica.
  const canToggle = (copy) => copy.status === 'AVAILABLE' || copy.status === 'UNAVAILABLE';

  const columns = [
    { key: 'inventoryNumber', header: 'Inventarski broj', render: (c) => <span className="cell-primary">{c.inventoryNumber}</span> },
    {
      key: 'status',
      header: 'Status',
      width: 160,
      render: (c) => <Badge tone={COPY_STATUS[c.status].tone}>{COPY_STATUS[c.status].label}</Badge>,
    },
    {
      key: 'actions',
      header: 'Akcije',
      hideHeader: true,
      align: 'end',
      width: 260,
      render: (c) =>
        isLibrarian &&
        canToggle(c) && (
          <div className="button-row button-row-end">
            <Button size="sm" variant="secondary" onClick={() => toggleStatus(c)}>
              {c.status === 'AVAILABLE' ? 'Označi nedostupnim' : 'Vrati u ponudu'}
            </Button>
            <Button size="sm" variant="danger-quiet" onClick={() => setCopyToDelete(c)} aria-label={`Obriši primerak ${c.inventoryNumber}`}>
              Obriši
            </Button>
          </div>
        ),
    },
  ];

  return (
    <>
      <p className="back-link">
        <Link to="/catalog">
          <Icon name="chevronLeft" size={16} />
          Katalog
        </Link>
      </p>

      <PageHeader
        title={book.title}
        description={book.authors.map((a) => a.name).join(', ') || 'Nepoznat autor'}
        actions={
          isLibrarian && (
            <>
              <Link to={`/catalog/${book.id}/edit`} className="btn btn-secondary btn-md">
                Izmeni
              </Link>
              <Button variant="danger-quiet" onClick={() => setConfirmBookDelete(true)}>
                Obriši knjigu
              </Button>
            </>
          )
        }
      />

      <Notice tone="success" onClose={() => setSuccess('')}>{success}</Notice>
      <Notice tone="error" onClose={() => setError('')}>{error}</Notice>

      <section className="book-details">
        <div className="book-details-cover">
          {book.coverUrl ? (
            <img src={book.coverUrl} alt={`Korica: ${book.title}`} />
          ) : (
            <span className="book-cover-placeholder" aria-hidden="true">
              <Icon name="book" size={40} />
            </span>
          )}
        </div>

        <div className="book-details-info">
          <dl className="details">
            {book.isbn && (
              <>
                <dt>ISBN</dt>
                <dd>{book.isbn}</dd>
              </>
            )}
            {book.publishedYear && (
              <>
                <dt>Godina izdanja</dt>
                <dd>{book.publishedYear}</dd>
              </>
            )}
            {book.language && (
              <>
                <dt>Jezik</dt>
                <dd>{book.language}</dd>
              </>
            )}
            {book.genres.length > 0 && (
              <>
                <dt>Žanrovi</dt>
                <dd className="book-tags">
                  {book.genres.map((g) => (
                    <Badge key={g.id}>{g.name}</Badge>
                  ))}
                </dd>
              </>
            )}
          </dl>
          {book.description && <p className="book-description">{book.description}</p>}
        </div>
      </section>

      <h2>Primerci</h2>
      <ul className="copy-summary" aria-label="Broj primeraka po statusu">
        <li><strong>{counts.total}</strong> ukupno</li>
        {Object.entries(COPY_STATUS).map(([status, { plural }]) => (
          <li key={status}>
            <strong>{counts[status]}</strong> {plural}
          </li>
        ))}
      </ul>

      {isLibrarian && (
        <form className="toolbar" onSubmit={addCopy} noValidate>
          <FormInput
            label="Novi primerak"
            placeholder="npr. INV-0012-4"
            value={inventoryNumber}
            onChange={(e) => setInventoryNumber(e.target.value)}
            error={inventoryError}
            className="toolbar-grow"
          />
          <Button type="submit" loading={adding} className="toolbar-clear">
            Dodaj primerak
          </Button>
        </form>
      )}

      <DataTable caption={`Primerci knjige ${book.title}`} columns={columns} rows={book.copies} emptyText="Ova knjiga još nema primeraka." />

      <ConfirmModal
        open={!!copyToDelete}
        title={`Obrisati primerak ${copyToDelete?.inventoryNumber ?? ''}?`}
        message="Primerak sa istorijom pozajmica ne može da se obriše. Tada ga umesto toga označite kao nedostupan."
        confirmText="Obriši primerak"
        danger
        loading={saving}
        onConfirm={deleteCopy}
        onCancel={() => setCopyToDelete(null)}
      />

      <ConfirmModal
        open={confirmBookDelete}
        title={`Obrisati knjigu „${book.title}“?`}
        message="Knjiga može da se obriše samo ako nema nijedan primerak ni rezervaciju."
        confirmText="Obriši knjigu"
        danger
        loading={saving}
        onConfirm={deleteBook}
        onCancel={() => setConfirmBookDelete(false)}
      />
    </>
  );
}
