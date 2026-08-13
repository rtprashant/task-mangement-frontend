import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { usePermissions } from '../../hooks/usePermissions';
import { Spinner } from '../ui/Spinner';

export function ProtectedRoute({
  children,
  permission,
  permissions,
  mode = 'any',
}) {
  const { isAuthenticated, loading } = useAuth();
  const { hasAnyPermission, hasAllPermissions } = usePermissions();
  const location = useLocation();

  if (loading) {
    return <Spinner fullPage label="Checking session..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  const list = permissions || (permission ? [permission] : []);
  if (list.length > 0) {
    const allowed =
      mode === 'all' ? hasAllPermissions(list) : hasAnyPermission(list);
    if (!allowed) {
      return <Navigate to="/unauthorized" replace />;
    }
  }

  return children;
}
