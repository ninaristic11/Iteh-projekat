import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import Button from '../../components/Button.jsx';
import FormInput from '../../components/FormInput.jsx';
import Notice from '../../components/Notice.jsx';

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
        // Po polju prikazujemo prvu poruku (npr. „bar 8 znakova“ pre „bar jedna cifra“)
        const errors = {};
        for (const d of err.details) errors[d.field] ??= d.message;
        setFieldErrors(errors);
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h1>Novi članski nalog</h1>
      <p className="lead">Sa nalogom člana možete da pozajmljujete i rezervišete knjige.</p>

      <form onSubmit={handleSubmit} noValidate className="stack">
        <Notice tone="error">{error}</Notice>
        <div className="field-row">
          <FormInput label="Ime" autoComplete="given-name" value={form.firstName}
            onChange={set('firstName')} error={fieldErrors.firstName} />
          <FormInput label="Prezime" autoComplete="family-name" value={form.lastName}
            onChange={set('lastName')} error={fieldErrors.lastName} />
        </div>
        <FormInput label="Email" type="email" autoComplete="email" value={form.email}
          onChange={set('email')} error={fieldErrors.email} />
        <FormInput label="Lozinka" type="password" autoComplete="new-password" value={form.password}
          onChange={set('password')} error={fieldErrors.password}
          hint="Najmanje 8 znakova, jedno veliko slovo i jedna cifra." />
        <Button type="submit" loading={loading} className="btn-block">Napravi nalog</Button>
      </form>

      <p className="auth-switch">
        Već imate nalog? <Link to="/login">Prijavite se</Link>
      </p>
    </>
  );
}
