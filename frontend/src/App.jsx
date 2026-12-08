import { Routes, Route } from 'react-router-dom';
import AppShell from './components/AppShell.jsx';
import AuthLayout from './components/AuthLayout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { ROLES } from './constants/roles.js';
import HomePage from './pages/HomePage.jsx';
import ForbiddenPage from './pages/ForbiddenPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import LoginPage from './features/auth/LoginPage.jsx';
import RegisterPage from './features/auth/RegisterPage.jsx';
import ProfilePage from './features/auth/ProfilePage.jsx';
import MembersPage from './features/users/MembersPage.jsx';
import AuditLogPage from './features/audit/AuditLogPage.jsx';
import AnalyticsPage from './features/analytics/AnalyticsPage.jsx';

export default function App() {
  return (
    <Routes>
      {/* Prijava i registracija: poseban raspored bez menija */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      {/* Sve ostalo: bočni meni + sadržaj */}
      <Route element={<AppShell />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/403" element={<ForbiddenPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/profile" element={<ProfilePage />} />
        </Route>

        <Route element={<ProtectedRoute roles={[ROLES.ADMIN, ROLES.MODERATOR]} />}>
          <Route path="/members" element={<MembersPage />} />
          <Route path="/audit-log" element={<AuditLogPage />} />
        </Route>

        {/* Osoba 2: /catalog, /books/:id ...  Osoba 3: /loans, /reservations ...  Osoba 4: /dashboard ... */}
        <Route element={<ProtectedRoute roles={[ROLES.LIBRARIAN, ROLES.ADMIN]} />}>
  <Route path="/dashboard" element={<AnalyticsPage />} />
</Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
