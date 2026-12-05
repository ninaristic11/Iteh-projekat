import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import Button from '../../components/Button.jsx';
import FormInput from '../../components/FormInput.jsx';
import Notice from '../../components/Notice.jsx';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate(location.state?.from ?? '/', { replace: true });
    } catch (err) {
      setError(
        err.code === 'ACCOUNT_DEACTIVATED'
          ? 'Ovaj nalog je deaktiviran. Za ponovno aktiviranje obratite se biblioteci.'
          : err.message,
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h1>Prijava</h1>
      <p className="lead">Unesite email i lozinku svog naloga.</p>

      <form onSubmit={handleSubmit} noValidate className="stack">
        <Notice tone="error">{error}</Notice>
        <FormInput label="Email" type="email" autoComplete="email" value={email}
          onChange={(e) => setEmail(e.target.value)} required />
        <FormInput label="Lozinka" type="password" autoComplete="current-password" value={password}
          onChange={(e) => setPassword(e.target.value)} required />
        <Button type="submit" loading={loading} className="btn-block">Prijavi se</Button>
      </form>

      <p className="auth-switch">
        Nemate nalog? <Link to="/register">Napravite članski nalog</Link>
      </p>
    </>
  );
}
