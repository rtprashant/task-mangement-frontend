import { Can } from '../rbac/Can';
import { Button } from '../ui/Button';

export function UserActions({ user, onEdit, onDelete }) {
  return (
    <div className="flex flex-wrap gap-2">
      <Can permission="users:update">
        <Button variant="secondary" size="sm" onClick={() => onEdit(user)}>
          Edit
        </Button>
      </Can>
      <Can permission="users:delete">
        <Button variant="danger" size="sm" onClick={() => onDelete(user)}>
          Delete
        </Button>
      </Can>
    </div>
  );
}
