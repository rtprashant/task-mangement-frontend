import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { UserRoleSelector } from './UserRoleSelector';

const emptyForm = {
  name: '',
  email: '',
  password: '',
  isActive: true,
  roles: [],
};

export function UserForm({
  mode = 'create',
  roles,
  form,
  onChange,
  error,
}) {
  const update = (field, value) => onChange({ ...form, [field]: value });

  return (
    <div className="space-y-4">
      <Input
        label="Name"
        value={form.name}
        onChange={(event) => update('name', event.target.value)}
        required
      />
      <Input
        label="Email"
        type="email"
        value={form.email}
        onChange={(event) => update('email', event.target.value)}
        required
      />
      <Input
        label={mode === 'create' ? 'Password' : 'New password (optional)'}
        type="password"
        value={form.password}
        onChange={(event) => update('password', event.target.value)}
        required={mode === 'create'}
        placeholder={mode === 'edit' ? 'Leave blank to keep current password' : ''}
      />
      {mode === 'edit' ? (
        <Select
          label="Status"
          value={form.isActive ? 'active' : 'inactive'}
          onChange={(event) => update('isActive', event.target.value === 'active')}
        >
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </Select>
      ) : null}
      <div>
        <p className="mb-2 text-sm font-medium text-ink">Roles</p>
        <UserRoleSelector
          roles={roles}
          selectedRoles={form.roles}
          onChange={(value) => update('roles', value)}
        />
      </div>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
    </div>
  );
}

export { emptyForm };
