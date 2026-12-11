import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useDebounce } from '../../hooks/useDebounce.js';
import { ROLES } from '../../constants/roles.js';
import PageHeader from '../../components/PageHeader.jsx';
import Button from '../../components/Button.jsx';
import Icon from '../../components/Icon.jsx';
import Notice from '../../components/Notice.jsx';
import FormInput, { FormSelect } from '../../components/FormInput.jsx';
import { BookCard } from '../../components/BookCard.jsx';

const PAGE_SIZE = 12;

export default function CatalogPage() {
  const { hasRole } = useAuth();
  const isLibrarian = hasRole(ROLES.LIBRARIAN);

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search.trim(), 300);
  const [authorId, setAuthorId] = useState('');
  const [genreId, setGenreId] = useState('');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [sort, setSort] = useState('title');
  const [page, setPage] = useState(1);

  const [authors, setAuthors] = useState([]);
  const [genres, setGenres] = useState([]);
  const [data, setData] = useState({ items: [], page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Šifarnici za filtere se učitavaju jednom.
  useEffect(() => {
    Promise.all([api.get('/authors'), api.get('/genres')])
      .then(([a, g]) => {
        setAuthors(a);
        setGenres(g);
      })
      .catch((err) => setError(err.message));
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setData(
        await api.get('/books', {
          search: debouncedSearch,
          authorId,
          genreId,
          available: onlyAvailable ? 'true' : undefined,
          sort,
          page,
          pageSize: PAGE_SIZE,
        }),
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, authorId, genreId, onlyAvailable, sort, page]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => setPage(1), [debouncedSearch, authorId, genreId, onlyAvailable, sort]);

  const hasFilters = search || authorId || genreId || onlyAvailable;
  function clearFilters() {
    setSearch('');
    setAuthorId('');
    setGenreId('');
    setOnlyAvailable(false);
  }

  return (
    <>
      <PageHeader
        title="Katalog"
        description="Pretražite naslove po nazivu, autoru ili ISBN-u i proverite koliko primeraka je trenutno slobodno."
        actions={
          isLibrarian && (
            <Link to="/catalog/new" className="btn btn-primary btn-md">
              Nova knjiga
            </Link>
          )
        }
      />

      <div className="toolbar">
        <FormInput
          label="Pretraga"
          type="search"
          icon="search"
          placeholder="Naslov, autor ili ISBN"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="toolbar-grow"
        />
        <FormSelect
          label="Autor"
          value={authorId}
          onChange={(e) => setAuthorId(e.target.value)}
          options={[{ value: '', label: 'Svi autori' }, ...authors.map((a) => ({ value: a.id, label: a.name }))]}
        />
        <FormSelect
          label="Žanr"
          value={genreId}
          onChange={(e) => setGenreId(e.target.value)}
          options={[{ value: '', label: 'Svi žanrovi' }, ...genres.map((g) => ({ value: g.id, label: g.name }))]}
        />
        <FormSelect
          label="Redosled"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          options={[
            { value: 'title', label: 'Po naslovu' },
            { value: 'newest', label: 'Najnovije dodate' },
          ]}
        />
        <label className="checkbox-field">
          <input type="checkbox" checked={onlyAvailable} onChange={(e) => setOnlyAvailable(e.target.checked)} />
          Samo dostupne
        </label>
        {hasFilters && (
          <Button variant="ghost" onClick={clearFilters} className="toolbar-clear">
            Poništi filtere
          </Button>
        )}
      </div>

      <Notice tone="error" onClose={() => setError('')}>{error}</Notice>

      {loading && data.items.length === 0 ? (
        <p className="muted">Učitavanje…</p>
      ) : data.items.length === 0 ? (
        <p className="catalog-empty">
          {hasFilters ? 'Nijedan naslov ne odgovara pretrazi.' : 'Katalog je prazan.'}
        </p>
      ) : (
        <div className="book-grid" aria-busy={loading || undefined}>
          {data.items.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      )}

      {data.totalPages > 1 && (
        <nav className="pagination" aria-label="Strane kataloga">
          <span className="pagination-info">
            Strana {data.page} od {data.totalPages}
            <span className="muted">, ukupno {data.total}</span>
          </span>
          <div className="pagination-buttons">
            <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
              <Icon name="chevronLeft" size={16} />
              Prethodna
            </Button>
            <Button variant="secondary" size="sm" disabled={page >= data.totalPages} onClick={() => setPage(page + 1)}>
              Sledeća
              <Icon name="chevronRight" size={16} />
            </Button>
          </div>
        </nav>
      )}
    </>
  );
}
