import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../../api/client.js';
import PageHeader from '../../components/PageHeader.jsx';
import Button from '../../components/Button.jsx';
import Notice from '../../components/Notice.jsx';
import FormInput from '../../components/FormInput.jsx';

const EMPTY = {
  isbn: '',
  title: '',
  authors: '',
  genres: '',
  publishedYear: '',
  language: '',
  coverUrl: '',
  description: '',
};

// "Ivo Andrić, Meša Selimović" -> ['Ivo Andrić', 'Meša Selimović']
const splitNames = (value) => value.split(',').map((s) => s.trim()).filter(Boolean);

function toForm(book) {
  return {
    isbn: book.isbn ?? '',
    title: book.title ?? '',
    authors: (book.authors ?? []).map((a) => a.name ?? a).join(', '),
    genres: (book.genres ?? []).map((g) => g.name ?? g).join(', '),
    publishedYear: book.publishedYear ? String(book.publishedYear) : '',
    language: book.language ?? '',
    coverUrl: book.coverUrl ?? '',
    description: book.description ?? '',
  };
}

// Kod nove knjige prazna polja se ne šalju. Kod izmene prazno polje šalje null,
// da bi se obrisala stara vrednost (npr. kad bibliotekar obriše opis).
function toPayload(form, isEdit) {
  const payload = {
    title: form.title.trim(),
    authors: splitNames(form.authors),
    genres: splitNames(form.genres),
  };
  for (const key of ['isbn', 'language', 'coverUrl', 'description']) {
    const value = form[key].trim();
    if (value) payload[key] = value;
    else if (isEdit) payload[key] = null;
  }
  const year = form.publishedYear.trim();
  if (year) payload.publishedYear = Number(year);
  else if (isEdit) payload.publishedYear = null;
  return payload;
}

export default function BookFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [looking, setLooking] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    api
      .get(`/books/${id}`)
      .then((book) => setForm(toForm(book)))
      .catch((err) => setError(err.message));
  }, [id, isEdit]);

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  async function lookupIsbn() {
    setError('');
    setInfo('');
    setErrors({});
    const isbn = form.isbn.replace(/-/g, '').trim();
    if (!isbn) {
      setErrors({ isbn: 'Unesite ISBN' });
      return;
    }
    setLooking(true);
    try {
      const found = await api.get(`/books/isbn/${isbn}`);
      // Popunjavaju se samo prazna polja, da ne pregazimo ono što je bibliotekar već uneo.
      setForm((f) => {
        const filled = toForm(found);
        const next = { ...f };
        for (const key of Object.keys(filled)) {
          if (!f[key].trim() && filled[key]) next[key] = filled[key];
        }
        return next;
      });
      setInfo('Podaci su preuzeti sa Open Library. Proverite ih pre čuvanja.');
    } catch (err) {
      if (err.details?.length) setErrors({ isbn: err.details[0].message });
      else setError(err.message);
    } finally {
      setLooking(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setErrors({});
    if (!form.title.trim()) {
      setErrors({ title: 'Naslov je obavezan' });
      return;
    }
    setSaving(true);
    try {
      const payload = toPayload(form, isEdit);
      const book = isEdit ? await api.patch(`/books/${id}`, payload) : await api.post('/books', payload);
      navigate(`/catalog/${book.id}`);
    } catch (err) {
      if (err.details?.length) {
        setErrors(Object.fromEntries(err.details.map((d) => [d.field.split('.')[0], d.message])));
      } else {
        setError(err.message);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader
        title={isEdit ? 'Izmena knjige' : 'Nova knjiga'}
        description={
          isEdit
            ? 'Izmenite podatke o naslovu. Primerci se menjaju na stranici knjige.'
            : 'Unesite ISBN i kliknite „Preuzmi podatke“ da se forma popuni sa Open Library, pa proverite i sačuvajte.'
        }
      />

      <Notice tone="info" onClose={() => setInfo('')}>{info}</Notice>
      <Notice tone="error" onClose={() => setError('')}>{error}</Notice>

      <form className="panel stack" onSubmit={handleSubmit} noValidate>
        <div className="isbn-row">
          <FormInput
            label="ISBN"
            value={form.isbn}
            onChange={set('isbn')}
            error={errors.isbn}
            hint="10 ili 13 cifara, crtice su dozvoljene"
            inputMode="numeric"
          />
          <Button variant="secondary" onClick={lookupIsbn} loading={looking}>
            Preuzmi podatke
          </Button>
        </div>

        <FormInput label="Naslov *" value={form.title} onChange={set('title')} error={errors.title} required />
        <FormInput
          label="Autori"
          value={form.authors}
          onChange={set('authors')}
          error={errors.authors}
          hint="Više autora odvojite zarezom"
        />
        <FormInput
          label="Žanrovi"
          value={form.genres}
          onChange={set('genres')}
          error={errors.genres}
          hint="Više žanrova odvojite zarezom"
        />

        <div className="field-row">
          <FormInput
            label="Godina izdanja"
            type="number"
            value={form.publishedYear}
            onChange={set('publishedYear')}
            error={errors.publishedYear}
          />
          <FormInput label="Jezik" value={form.language} onChange={set('language')} error={errors.language} />
        </div>

        <FormInput
          label="Link do korice"
          type="url"
          value={form.coverUrl}
          onChange={set('coverUrl')}
          error={errors.coverUrl}
        />

        <div className="field">
          <label htmlFor="book-description">Opis</label>
          <textarea
            id="book-description"
            rows={4}
            value={form.description}
            onChange={set('description')}
            aria-invalid={errors.description ? true : undefined}
          />
          {errors.description && <small className="field-error">{errors.description}</small>}
        </div>

        <div className="button-row">
          <Button type="submit" loading={saving}>
            {isEdit ? 'Sačuvaj izmene' : 'Dodaj knjigu'}
          </Button>
          <Link to={isEdit ? `/catalog/${id}` : '/catalog'} className="btn btn-secondary btn-md">
            Otkaži
          </Link>
        </div>
      </form>
    </>
  );
}
