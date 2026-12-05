import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// Reusable: štiti grupu ruta.
//   <Route element={<ProtectedRoute />}>                 → samo ulogovani
//   <Route element={<ProtectedRoute roles={['MEMBER']} />}> → samo te uloge
// Ovo je samo UX; prava zaštita je requireRole na backendu.
export default function ProtectedRoute({ roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <p className="muted">Učitavanje…</p>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/403" replace />;
  return <Outlet />;
}
