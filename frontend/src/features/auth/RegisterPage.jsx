import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import Button from '../../components/Button.jsx';
import FormInput from '../../components/FormInput.jsx';

const EMPTY = { firstName: '', lastName: '', email: '', password: '' };

export default function RegisterPage() {
  const { register, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    setLoading(true);
    try {
      await register(form);
      await login(form.email, form.password);
      navigate('/', { replace: true });
    } catch (err) {
      if (err.details) {
        setFieldErrors(Object.fromEntries(err.details.map((d) => [d.field, d.message])));
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="card narrow">
      <h1>Registracija</h1>
      <p className="muted">Novi nalog dobija ulogu člana.</p>
      <form onSubmit={handleSubmit} noValidate>
        <FormInput label="Ime" value={form.firstName} onChange={set('firstName')} error={fieldErrors.firstName} />
        <FormInput label="Prezime" value={form.lastName} onChange={set('lastName')} error={fieldErrors.lastName} />
        <FormInput label="Email" type="email" autoComplete="email" value={form.email}
          onChange={set('email')} error={fieldErrors.email} />
        <FormInput label="Lozinka" type="password" autoComplete="new-password" value={form.password}
          onChange={set('password')} error={fieldErrors.password}
          hint="Najmanje 8 znakova, jedno veliko slovo i jedna cifra" />
        {error && <p className="alert" role="alert">{error}</p>}
        <Button type="submit" loading={loading} className="full">Napravi nalog</Button>
      </form>
      <p className="muted center">
        Već imate nalog? <Link to="/login">Prijavite se</Link>
      </p>
    </section>
  );
}
