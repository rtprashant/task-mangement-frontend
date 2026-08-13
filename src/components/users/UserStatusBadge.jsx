import { Badge } from '../ui/Badge';

export function UserStatusBadge({ isActive }) {
  return (
    <Badge tone={isActive ? 'success' : 'danger'}>
      {isActive ? 'Active' : 'Inactive'}
    </Badge>
  );
}
