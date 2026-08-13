import { useState } from 'react';
import { useUsers } from '../hooks/useUsers';
import { useAsyncData } from '../hooks/useAsyncData';
import { userService } from '../services/userService';
import { roleService } from '../services/roleService';
import { UserHeader } from '../components/users/UserHeader';
import { UserTable } from '../components/users/UserTable';
import { UserForm, emptyForm } from '../components/users/UserForm';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { SkeletonTable } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { Can } from '../components/rbac/Can';

export default function UsersPage() {
  const [search, setSearch] = useState('');
  const [modalMode, setModalMode] = useState(null);
  const [editingUser, setEditingUser] = useState(null);
  const [deleteUser, setDeleteUser] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const { data: users, loading, error, refetch } = useUsers(search);
  const rolesQuery = useAsyncData(() => roleService.list(), []);
  const roles = rolesQuery.data || [];

  const openCreate = () => {
    setModalMode('create');
    setEditingUser(null);
    setForm(emptyForm);
    setFormError('');
  };

  const openEdit = (user) => {
    setModalMode('edit');
    setEditingUser(user);
    setForm({
      name: user.name,
      email: user.email,
      password: '',
      isActive: user.isActive !== false,
      roles: user.roles || [],
    });
    setFormError('');
  };

  const closeModal = () => {
    setModalMode(null);
    setEditingUser(null);
    setForm(emptyForm);
    setFormError('');
  };

  const handleSave = async () => {
    setSaving(true);
    setFormError('');
    try {
      if (modalMode === 'create') {
        await userService.create({
          name: form.name,
          email: form.email,
          password: form.password,
          roles: form.roles,
        });
      } else {
        const payload = {
          name: form.name,
          email: form.email,
          roles: form.roles,
          isActive: form.isActive,
        };
        if (form.password) {
          payload.password = form.password;
        }
        await userService.update(editingUser.id, payload);
      }
      closeModal();
      refetch();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save user');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await userService.remove(deleteUser.id);
      setDeleteUser(null);
      refetch();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to delete user');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <UserHeader
        search={search}
        onSearchChange={setSearch}
        onCreateClick={openCreate}
      />

      {error ? <ErrorState message={error} onRetry={refetch} /> : null}
      {loading ? <SkeletonTable /> : null}

      {!loading && !error && users.length === 0 ? (
        <EmptyState
          title="No users found"
          description="Create a user or adjust your search."
          action={
            <Can permission="users:create">
              <Button onClick={openCreate}>Create user</Button>
            </Can>
          }
        />
      ) : null}

      {!loading && users.length > 0 ? (
        <UserTable users={users} onEdit={openEdit} onDelete={setDeleteUser} />
      ) : null}

      <Modal
        open={Boolean(modalMode)}
        title={modalMode === 'create' ? 'Create user' : `Edit user — ${editingUser?.name || ''}`}
        onClose={closeModal}
        footer={
          <>
            <Button variant="secondary" onClick={closeModal}>Cancel</Button>
            <Button loading={saving} onClick={handleSave}>
              {modalMode === 'create' ? 'Create user' : 'Save changes'}
            </Button>
          </>
        }
      >
        <UserForm
          mode={modalMode || 'create'}
          roles={roles}
          form={form}
          onChange={setForm}
          error={formError}
        />
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteUser)}
        title="Delete user"
        description={`Delete ${deleteUser?.email}? This action cannot be undone.`}
        confirmLabel="Delete user"
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteUser(null)}
      />
    </div>
  );
}
