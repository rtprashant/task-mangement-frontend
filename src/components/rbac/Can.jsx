import { usePermissions } from '../../hooks/usePermissions';

export function Can({
  permission,
  permissions,
  mode = 'any',
  children,
  fallback = null,
}) {
  const { hasAnyPermission, hasAllPermissions } = usePermissions();
  const list = permissions || (permission ? [permission] : []);
  const allowed =
    mode === 'all' ? hasAllPermissions(list) : hasAnyPermission(list);

  return allowed ? children : fallback;
}
