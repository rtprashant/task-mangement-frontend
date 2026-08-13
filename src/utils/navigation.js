export const navigation = [
  { label: 'Dashboard', path: '/dashboard' },
  { label: 'Projects', path: '/projects', permission: 'projects:read' },
  { label: 'Tasks', path: '/tasks', permission: 'tasks:read' },
  { label: 'User Management', path: '/users', permission: 'users:read' },
  { label: 'Roles', path: '/roles', permission: 'roles:read' },
];

export const formatDate = (value) => {
  if (!value) return '—';
  return new Date(value).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const formatDateTime = (value) => {
  if (!value) return '—';
  return new Date(value).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};
