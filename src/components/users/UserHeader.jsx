import { Can } from '../rbac/Can';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

export function UserHeader({ search, onSearchChange, onCreateClick }) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <h1 className="text-2xl font-semibold text-ink">User Management</h1>
        <p className="mt-1 text-sm text-muted">
          Create users, assign roles, and manage account status.
        </p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <Input
          label="Search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search by name or email"
          className="sm:w-72"
        />
        <Can permission="users:create">
          <Button onClick={onCreateClick}>Create user</Button>
        </Can>
      </div>
    </div>
  );
}
