import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../../api/client.js';
import { ROLES } from '../../constants/roles.js';
import { useAuth } from '../../context/AuthContext.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import DataTable from '../../components/DataTable.jsx';
import Button from '../../components/Button.jsx';
import Notice from '../../components/Notice.jsx';
import FormInput, { FormSelect } from '../../components/FormInput.jsx';
import { Badge } from '../../components/Badge.jsx';

const STATUS_LABELS = {
  ACTIVE: 'Aktivna', RETURNED: 'Vraćena', WAITING: 'Čeka se',
  OFFERED: 'Ponuda aktivna', ACCEPTED: 'Prihvaćena', FULFILLED: 'Ispunjena',
  EXPIRED: 'Istekla', CANCELLED: 'Otkazana',
};
const formatDate = (value) => value ? new Date(value).toLocaleDateString('sr-Latn-RS') : '—';
const formatDateTime = (value) => value ? new Date(value).toLocaleString('sr-Latn-RS', { dateStyle: 'medium', timeStyle: 'short' }) : '—';
const dayWord = (days) => (days % 10 === 1 && days % 100 !== 11) ? 'dan' : 'dana';
const formatPenalty = (loan) => loan.lateFeeRsd > 0
  ? `${loan.lateDays} ${dayWord(loan.lateDays)} · ${new Intl.NumberFormat('sr-Latn-RS').format(loan.lateFeeRsd)} RSD`
  : '—';
const localDate = (date) => {
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 10);
};

function formatCountdown(milliseconds) {
  const totalSeconds = Math.ceil(Math.max(0, milliseconds) / 1000);
  const days = Math.floor(totalSeconds / 86_400);
  const hours = Math.floor((totalSeconds % 86_400) / 3_600);
  const minutes = Math.floor((totalSeconds % 3_600) / 60);
  const seconds = totalSeconds % 60;
  const time = [hours, minutes, seconds].map((part) => String(part).padStart(2, '0')).join(':');
  return days > 0 ? `${days} d ${time}` : time;
}

function OfferCountdown({ expiresAt }) {
  const [now, setNow] = useState(Date.now);
  const expiresAtMs = new Date(expiresAt).getTime();

  useEffect(() => {
    const currentTime = Date.now();
    setNow(currentTime);
    if (!Number.isFinite(expiresAtMs) || expiresAtMs <= currentTime) return undefined;

    const timer = window.setInterval(() => {
      const tickTime = Date.now();
      setNow(tickTime);
      if (tickTime >= expiresAtMs) window.clearInterval(timer);
    }, 1000);

    return () => window.clearInterval(timer);
  }, [expiresAtMs]);

  if (!Number.isFinite(expiresAtMs)) {
    return <span className="cell-secondary">Rok ponude nije dostupan.</span>;
  }
  if (expiresAtMs <= now) {
    return <span className="cell-secondary">Rok je istekao; obrada je u toku.</span>;
  }

  const countdown = formatCountdown(expiresAtMs - now);
  return (
    <span className="cell-secondary" role="timer" aria-label={`Ponuda ističe za ${countdown}`} aria-live="off">
      Preostalo: {countdown}
    </span>
  );
}

export default function LoansPage() {
  const { user, hasRole } = useAuth();
  const isLibrarian = hasRole(ROLES.LIBRARIAN);
  const [loans, setLoans] = useState({ items: [], page: 1, totalPages: 1, total: 0 });
  const [reservations, setReservations] = useState([]);
  const [books, setBooks] = useState([]);
  const [members, setMembers] = useState([]);
  const [copies, setCopies] = useState([]);
  const [memberSearch, setMemberSearch] = useState('');
  const [memberId, setMemberId] = useState('');
  const [memberSearchLoading, setMemberSearchLoading] = useState(false);
  const [memberSearchMessage, setMemberSearchMessage] = useState('');
  const [bookId, setBookId] = useState('');
  const [copyId, setCopyId] = useState('');
  const [dueDate, setDueDate] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() + 14);
    return localDate(date);
  });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadBooks = useCallback(async () => {
    const result = await api.get('/books', { pageSize: 100, sort: 'title' });
    setBooks(result.items);
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      if (isLibrarian) {
        setLoans(await api.get('/loans', { page, pageSize: 20 }));
      } else {
        const [myLoans, myReservations] = await Promise.all([
          api.get('/loans/mine', { page, pageSize: 20 }),
          api.get('/reservations/mine'),
        ]);
        setLoans(myLoans);
        setReservations(myReservations);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [isLibrarian, page]);

  useEffect(() => { loadData(); }, [loadData]);
  useEffect(() => { loadBooks().catch((err) => setError(err.message)); }, [loadBooks]);

  const bookOptions = useMemo(() => books.map((book) => ({
    value: String(book.id),
    label: `${book.title}${book.availableCopies ? ` — dostupno: ${book.availableCopies}` : ' — trenutno nema slobodnih primeraka'}`,
  })), [books]);

  useEffect(() => {
    const query = memberSearch.trim();
    if (!isLibrarian || memberId || query.length < 2) {
      setMembers([]);
      setMemberSearchLoading(false);
      setMemberSearchMessage('');
      return undefined;
    }

    let current = true;
    setMemberSearchLoading(true);
    setMemberSearchMessage('');
    const timer = window.setTimeout(async () => {
      try {
        const result = await api.get('/loans/members', { search: query });
        if (!current) return;
        setMembers(result);
        setMemberSearchMessage(result.length ? '' : 'Nije pronađen aktivan član.');
      } catch (err) {
        if (current) setMemberSearchMessage(err.message);
      } finally {
        if (current) setMemberSearchLoading(false);
      }
    }, 300);

    return () => {
      current = false;
      window.clearTimeout(timer);
    };
  }, [isLibrarian, memberId, memberSearch]);

  function selectMember(member) {
    setMemberId(String(member.id));
    setMemberSearch(`${member.firstName} ${member.lastName} — ${member.email}`);
    setMembers([]);
    setMemberSearchMessage('');
  }

  async function chooseBook(value) {
    setBookId(value);
    setCopyId('');
    setCopies([]);
    if (!value || !isLibrarian) return;
    try {
      const book = await api.get(`/books/${value}`);
      setCopies(book.copies.filter((copy) => ['AVAILABLE', 'RESERVED'].includes(copy.status)));
    } catch (err) { setError(err.message); }
  }

  async function issueLoan(event) {
    event.preventDefault();
    setError(''); setSuccess(''); setSaving(true);
    try {
      await api.post('/loans', {
        memberId: Number(memberId),
        copyId: Number(copyId),
        dueAt: new Date(`${dueDate}T23:59:59`).toISOString(),
      });
      setSuccess('Pozajmica je izdata.');
      setMemberId(''); setBookId(''); setCopyId(''); setCopies([]); setMembers([]); setMemberSearch('');
      await loadData();
      await loadBooks();
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  async function returnLoan(loan) {
    setError(''); setSuccess(''); setSaving(true);
    try {
      const result = await api.post(`/loans/${loan.id}/return`, {});
      setSuccess(result.offer
        ? `Knjiga je vraćena. Ponuda za rezervaciju poslata je prvom članu u redu (važi do ${formatDate(result.offer.expiresAt)}).`
        : 'Knjiga je vraćena i primerak je ponovo dostupan.');
      await loadData(); await loadBooks();
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  async function joinWaitlist(event) {
    event.preventDefault();
    setError(''); setSuccess(''); setSaving(true);
    try {
      await api.post('/reservations', { bookId: Number(bookId) });
      setSuccess('Ušli ste u red čekanja za ovu knjigu.');
      setBookId('');
      await loadData();
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  async function decideReservation(reservation, decision) {
    setError(''); setSuccess(''); setSaving(true);
    try {
      await api.patch(`/reservations/${reservation.id}/decision`, { decision });
      setSuccess(decision === 'ACCEPT' ? 'Ponuda je prihvaćena. Javite se bibliotekaru da preuzmete primerak.' : 'Ponuda je odbijena i prosleđena je sledećem članu.');
      await loadData();
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  async function cancelReservation(reservation) {
    setError(''); setSuccess(''); setSaving(true);
    try {
      await api.delete(`/reservations/${reservation.id}`);
      setSuccess('Uklonjeni ste iz reda čekanja.');
      await loadData();
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  const loanColumns = [
    ...(!isLibrarian ? [] : [{ key: 'member', header: 'Član', render: (loan) => <div className="cell-stack"><span className="cell-primary">{loan.member.firstName} {loan.member.lastName}</span><span className="cell-secondary">{loan.member.email}</span></div> }]),
    { key: 'book', header: 'Knjiga', render: (loan) => <div className="cell-stack"><span className="cell-primary">{loan.copy.book.title}</span><span className="cell-secondary">Primerak: {loan.copy.inventoryNumber}</span></div> },
    { key: 'issuedAt', header: 'Izdato', render: (loan) => formatDate(loan.issuedAt) },
    { key: 'dueAt', header: 'Rok vraćanja', render: (loan) => <span className={loan.status === 'ACTIVE' && new Date(loan.dueAt) < new Date() ? 'action action-warning' : ''}>{formatDate(loan.dueAt)}</span> },
    { key: 'lateFeeRsd', header: 'Obračunati penal', render: (loan) => formatPenalty(loan) },
    { key: 'status', header: 'Status', render: (loan) => <Badge tone={loan.status === 'ACTIVE' ? 'neutral' : 'success'}>{STATUS_LABELS[loan.status]}</Badge> },
    ...(isLibrarian ? [{ key: 'actions', header: 'Akcije', hideHeader: true, align: 'end', width: 150, render: (loan) => loan.status === 'ACTIVE' && <Button size="sm" variant="secondary" loading={saving} onClick={() => returnLoan(loan)}>Evidentiraj vraćanje</Button> }] : []),
  ];

  const reservationColumns = [
    { key: 'book', header: 'Naslov', render: (r) => <span className="cell-primary">{r.book.title}</span> },
    { key: 'status', header: 'Status', render: (r) => <Badge>{STATUS_LABELS[r.status] ?? r.status}</Badge> },
    { key: 'expiresAt', header: 'Rok ponude', render: (r) => <div className="cell-stack"><span>{formatDateTime(r.expiresAt)}</span>{r.status === 'OFFERED' && r.expiresAt && <OfferCountdown expiresAt={r.expiresAt} />}</div> },
    { key: 'actions', header: 'Akcije', hideHeader: true, align: 'end', width: 260, render: (r) => r.status === 'OFFERED' ? <div className="button-row"><Button size="sm" loading={saving} onClick={() => decideReservation(r, 'ACCEPT')}>Prihvati</Button><Button size="sm" variant="secondary" loading={saving} onClick={() => decideReservation(r, 'DECLINE')}>Odbij</Button></div> : r.status === 'WAITING' ? <Button size="sm" variant="secondary" loading={saving} onClick={() => cancelReservation(r)}>Izađi iz reda</Button> : null },
  ];

  return (
    <>
      <PageHeader
        title={isLibrarian ? 'Pozajmice' : 'Moje pozajmice'}
        description={isLibrarian ? 'Izdajte primerak članu i evidentirajte vraćanje. Prva rezervacija se nudi na 24 sata; kašnjenje se obračunava po 50 RSD za svaki započeti dan.' : 'Pregled izdatih knjiga, rokova vraćanja, penala i ponuda iz reda čekanja.'}
      />
      <Notice tone="success" onClose={() => setSuccess('')}>{success}</Notice>
      <Notice tone="error" onClose={() => setError('')}>{error}</Notice>

      {isLibrarian ? (
        <section className="stack" style={{ marginBottom: '1.5rem' }}>
          <h2>Izdaj knjigu članu</h2>
          <form className="stack" onSubmit={issueLoan}>
            <div className="toolbar">
              <div className="member-search">
                <FormInput
                  label="Pronađi člana po emailu"
                  type="search"
                  minLength={2}
                  autoComplete="off"
                  role="combobox"
                  aria-expanded={!memberId && memberSearch.trim().length >= 2}
                  aria-controls="member-search-options"
                  value={memberSearch}
                  onChange={(e) => { setMemberSearch(e.target.value); setMemberId(''); }}
                  placeholder="npr. clan@biblioteka.test"
                  className="member-search-input"
                />
                {!memberId && memberSearch.trim().length >= 2 && (
                  <div className="member-search-dropdown" id="member-search-options" role="listbox" aria-label="Pronađeni članovi">
                    {memberSearchLoading ? <div className="member-search-empty">Pretražujem članove…</div> : members.length ? members.map((member) => (
                      <button className="member-search-option" type="button" role="option" aria-selected="false" key={member.id} onClick={() => selectMember(member)}>
                        <span className="cell-primary">{member.firstName} {member.lastName}</span>
                        <span className="cell-secondary">{member.email}</span>
                      </button>
                    )) : memberSearchMessage ? <div className="member-search-empty">{memberSearchMessage}</div> : null}
                  </div>
                )}
                {memberId && <p className="member-search-selected" role="status">Izabran član: {memberSearch}</p>}
              </div>
            </div>
            <div className="toolbar">
              <FormSelect label="Naslov" value={bookId} onChange={(e) => chooseBook(e.target.value)} options={[{ value: '', label: 'Izaberite naslov' }, ...bookOptions]} />
              <FormSelect label="Primerak" value={copyId} onChange={(e) => setCopyId(e.target.value)} options={[{ value: '', label: 'Izaberite primerak' }, ...copies.map((copy) => ({ value: String(copy.id), label: `${copy.inventoryNumber} — ${copy.status === 'AVAILABLE' ? 'dostupan' : 'rezervisan'}` }))]} />
              <FormInput label="Rok vraćanja" type="date" min={localDate(new Date())} value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
              <Button type="submit" loading={saving} disabled={!memberId || !copyId || !dueDate}>Izdaj pozajmicu</Button>
            </div>
          </form>
        </section>
      ) : (
        <section className="stack" style={{ marginBottom: '1.5rem' }}>
          <h2>Red čekanja</h2>
          <p className="page-description">Kada nema slobodnih primeraka, možete da uđete u red. Ako dobijete ponudu, prihvatite je u roku od 24 sata.</p>
          <form className="toolbar" onSubmit={joinWaitlist}>
            <FormSelect label="Knjiga bez slobodnih primeraka" value={bookId} onChange={(e) => setBookId(e.target.value)} options={[{ value: '', label: 'Izaberite naslov' }, ...bookOptions.filter((book) => books.find((b) => String(b.id) === book.value)?.availableCopies === 0)]} />
            <Button type="submit" loading={saving} disabled={!bookId}>Uđi u red čekanja</Button>
          </form>
          <DataTable caption="Moje rezervacije i red čekanja" columns={reservationColumns} rows={reservations} loading={loading} emptyText="Nemate rezervacije ni aktivan red čekanja." />
        </section>
      )}

      <section className="stack">
        <h2>{isLibrarian ? 'Evidencija pozajmica' : 'Istorija pozajmica'}</h2>
        <DataTable caption={isLibrarian ? 'Sve pozajmice' : `Pozajmice korisnika ${user?.email}`} columns={loanColumns} rows={loans.items} loading={loading} page={loans.page} totalPages={loans.totalPages} total={loans.total} onPageChange={setPage} emptyText="Nema pozajmica za prikaz." />
      </section>
    </>
  );
}
