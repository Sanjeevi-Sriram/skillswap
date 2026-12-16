// Guards private pages: shows a loader while checking, redirects to /login if not signed in.
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute() {
  const { user, loading } = useAuth();
  if (loading) return <p className="muted center pad">Loading…</p>;
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}
