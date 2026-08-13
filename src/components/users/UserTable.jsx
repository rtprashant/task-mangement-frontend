import { Table, TableRow, TableCell } from '../ui/Table';
import { UserStatusBadge } from './UserStatusBadge';
import { UserActions } from './UserActions';
import { formatDate } from '../../utils/navigation';

export function UserTable({ users, onEdit, onDelete }) {
  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'status', label: 'Status' },
    { key: 'roles', label: 'Roles' },
    { key: 'created', label: 'Created' },
    { key: 'actions', label: 'Actions' },
  ];

  return (
    <Table columns={columns}>
      {users.map((user) => (
        <TableRow key={user.id}>
          <TableCell className="font-medium">{user.name}</TableCell>
          <TableCell>{user.email}</TableCell>
          <TableCell>
            <UserStatusBadge isActive={user.isActive !== false} />
          </TableCell>
          <TableCell>{(user.roles || []).join(', ') || '—'}</TableCell>
          <TableCell>{formatDate(user.createdAt)}</TableCell>
          <TableCell>
            <UserActions user={user} onEdit={onEdit} onDelete={onDelete} />
          </TableCell>
        </TableRow>
      ))}
    </Table>
  );
}
