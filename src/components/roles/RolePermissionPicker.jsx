import { useMemo } from 'react';
import {
  applyPermissionToggle,
  groupPermissionsByResource,
  hasNonReadPermissionInResource,
  isReadPermission,
} from '../../utils/permissions';

export function RolePermissionPicker({
  catalogPermissions = [],
  selectedPermissions = [],
  onChange,
}) {
  const catalogNames = useMemo(
    () => catalogPermissions.map((item) => item.name || item),
    [catalogPermissions]
  );

  const permissionGroups = groupPermissionsByResource(catalogNames);

  const togglePermission = (permission, checked) => {
    onChange(applyPermissionToggle(selectedPermissions, permission, checked, catalogNames));
  };

  if (!catalogNames.length) {
    return <p className="text-sm text-muted">No permissions available.</p>;
  }

  return (
    <div className="space-y-4">
      <p className="text-sm font-medium text-ink">Select permissions</p>
      <p className="text-xs text-muted">
        Selecting create, update, or delete will automatically include read for that section.
      </p>
      {permissionGroups.map((group) => {
        const readLocked = hasNonReadPermissionInResource(
          selectedPermissions,
          group.resource
        );

        return (
          <div
            key={group.resource}
            className="rounded-lg border border-border bg-slate-50/60 p-3 sm:p-4"
          >
            <p className="mb-3 text-sm font-semibold capitalize text-ink">{group.resource}</p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {group.permissions.map((permission) => {
                const isRead = isReadPermission(permission);
                const checked = selectedPermissions.includes(permission);
                const isReadDisabled = isRead && readLocked;

                return (
                  <label
                    key={permission}
                    className={`flex items-center gap-2 rounded-md border border-transparent px-2 py-1.5 text-sm ${
                      isReadDisabled
                        ? 'cursor-not-allowed opacity-80'
                        : 'cursor-pointer hover:bg-white'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={isReadDisabled}
                      onChange={(event) =>
                        togglePermission(permission, event.target.checked)
                      }
                      className="disabled:cursor-not-allowed"
                    />
                    <span className={isReadDisabled ? 'text-muted' : 'text-ink'}>
                      {permission}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
