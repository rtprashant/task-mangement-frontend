export const normalizePermissions = (permissions) =>
  Array.isArray(permissions) ? permissions.filter(Boolean) : [];

export const hasPermission = (permissions, permission) =>
  normalizePermissions(permissions).includes(permission);

export const hasAnyPermission = (permissions, required = []) =>
  required.some((permission) => hasPermission(permissions, permission));

export const hasAllPermissions = (permissions, required = []) =>
  required.every((permission) => hasPermission(permissions, permission));

export const groupPermissionsByResource = (permissions = []) => {
  const groups = {};

  permissions.forEach((permission) => {
    const [resource] = permission.split(':');
    if (!groups[resource]) {
      groups[resource] = [];
    }
    groups[resource].push(permission);
  });

  return Object.entries(groups)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([resource, items]) => ({ resource, permissions: items.sort() }));
};

export const isReadPermission = (permission) => permission.endsWith(':read');

export const getResourceName = (permission) => permission.split(':')[0];

export const hasNonReadPermissionInResource = (permissions, resource) =>
  permissions.some(
    (permission) =>
      permission.startsWith(`${resource}:`) && !isReadPermission(permission)
  );

export const applyPermissionToggle = (selected, permission, checked, catalog = []) => {
  const resource = getResourceName(permission);
  const readPermission = `${resource}:read`;
  const readInCatalog = catalog.includes(readPermission);

  if (isReadPermission(permission)) {
    if (hasNonReadPermissionInResource(selected, resource)) {
      return selected;
    }

    return checked
      ? [...new Set([...selected, permission])]
      : selected.filter((item) => item !== permission);
  }

  let next = checked
    ? [...new Set([...selected, permission])]
    : selected.filter((item) => item !== permission);

  if (checked && readInCatalog) {
    next = [...new Set([...next, readPermission])];
  }

  if (
    !checked &&
    readInCatalog &&
    !hasNonReadPermissionInResource(next, resource)
  ) {
    next = next.filter((item) => item !== readPermission);
  }

  return next;
};
