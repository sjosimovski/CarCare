/**
 * features/auth/ProtectedRoute.tsx
 * ----------------------------------------------------------------------------
 * Wraps routes that require a login. While the session is being restored it
 * shows a spinner; if there is no user it redirects to /login; otherwise it
 * renders the protected content via <Outlet/>.
 */

import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { FullPageSpinner } from '../../components/shared/Spinner';

export function ProtectedRoute() {
  const { user, loading } = useAuth();

  if (loading) return <FullPageSpinner />;
  if (!user) return <Navigate to="/login" replace />;
  return <Outlet />;
}
