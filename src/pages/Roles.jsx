import { useState } from 'react';
import { roleService } from '../services/roleService';
import { permissionService } from '../services/permissionService';
import { useAsyncData } from '../hooks/useAsyncData';
import { Can } from '../components/rbac/Can';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { SkeletonTable } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { RolePermissionPicker } from '../components/roles/RolePermissionPicker';

export default function RolesPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [deleteRole, setDeleteRole] = useState(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedPermissions, setSelectedPermissions] = useState([]);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const rolesQuery = useAsyncData(() => roleService.list(), []);
  const permissionsQuery = useAsyncData(() => permissionService.list(), []);

  const openCreate = () => {
    setEditingRole(null);
    setName('');
    setDescription('');
    setSelectedPermissions([]);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (role) => {
    setEditingRole(role);
    setName(role.name);
    setDescription(role.description || '');
    setSelectedPermissions(role.permissions || []);
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    setFormError('');
    try {
      const payload = { name, description, permissions: selectedPermissions };
      if (editingRole) {
        await roleService.update(editingRole.id, payload);
      } else {
        await roleService.create(payload);
      }
      setModalOpen(false);
      rolesQuery.refetch();
      permissionsQuery.refetch();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save role');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await roleService.remove(deleteRole.id);
      setDeleteRole(null);
      rolesQuery.refetch();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink">Roles</h1>
          <p className="mt-1 text-sm text-muted">
            Create roles and assign permissions from the system catalog.
          </p>
        </div>
        <Can permission="roles:create">
          <Button onClick={openCreate}>Create role</Button>
        </Can>
      </div>

      {rolesQuery.error ? <ErrorState message={rolesQuery.error} onRetry={rolesQuery.refetch} /> : null}
      {rolesQuery.loading ? <SkeletonTable /> : null}

      {!rolesQuery.loading && rolesQuery.data?.length === 0 ? (
        <EmptyState title="No roles yet" description="Create a role and select permissions for it." />
      ) : null}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {(rolesQuery.data || []).map((role) => (
          <Card
            key={role.id}
            title={role.name}
            description={role.description || 'No description'}
            actions={
              <>
                <Can permission="roles:update">
                  <Button variant="secondary" size="sm" onClick={() => openEdit(role)}>Edit</Button>
                </Can>
                <Can permission="roles:delete">
                  <Button variant="danger" size="sm" onClick={() => setDeleteRole(role)}>Delete</Button>
                </Can>
              </>
            }
          >
            <p className="text-sm text-muted">{role.permissionCount} permissions assigned</p>
            {role.permissions?.length ? (
              <p className="mt-2 line-clamp-2 text-xs text-muted">
                {(role.permissions || []).join(', ')}
              </p>
            ) : null}
          </Card>
        ))}
      </div>

      <Modal
        open={modalOpen}
        title={editingRole ? 'Edit role' : 'Create role'}
        onClose={() => setModalOpen(false)}
        size="lg"
        footer={
          <>
            <Button variant="secondary" className="w-full sm:w-auto" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button className="w-full sm:w-auto" loading={saving} onClick={handleSave}>Save role</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input label="Name" value={name} onChange={(event) => setName(event.target.value)} required />
          <Input label="Description" value={description} onChange={(event) => setDescription(event.target.value)} />
          <RolePermissionPicker
            catalogPermissions={permissionsQuery.data || []}
            selectedPermissions={selectedPermissions}
            onChange={setSelectedPermissions}
          />
          {formError ? <p className="text-sm text-red-600">{formError}</p> : null}
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteRole)}
        title="Delete role"
        description={`Delete role ${deleteRole?.name}?`}
        confirmLabel="Delete role"
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteRole(null)}
      />
    </div>
  );
}
