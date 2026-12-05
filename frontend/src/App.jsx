import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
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

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/403" element={<ForbiddenPage />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/profile" element={<ProfilePage />} />
          </Route>

          <Route element={<ProtectedRoute roles={[ROLES.ADMIN, ROLES.MODERATOR]} />}>
            <Route path="/members" element={<MembersPage />} />
            <Route path="/audit-log" element={<AuditLogPage />} />
          </Route>

          {/* Osoba 2: /catalog, /books/:id ...  Osoba 3: /loans, /reservations ...  Osoba 4: /dashboard ... */}

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </>
  );
}
