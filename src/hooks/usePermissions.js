import { useMemo } from 'react';
import { useAuth } from './useAuth';
import {
  hasAllPermissions,
  hasAnyPermission,
  hasPermission,
} from '../utils/permissions';

export function usePermissions() {
  const { user } = useAuth();
  const permissions = user?.permissions || [];

  return useMemo(
    () => ({
      permissions,
      hasPermission: (permission) => hasPermission(permissions, permission),
      hasAnyPermission: (required) => hasAnyPermission(permissions, required),
      hasAllPermissions: (required) => hasAllPermissions(permissions, required),
    }),
    [permissions]
  );
}
