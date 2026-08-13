import { useState } from 'react';
import { Link } from 'react-router-dom';
import { projectService } from '../services/projectService';
import { useAsyncData } from '../hooks/useAsyncData';
import { Can } from '../components/rbac/Can';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Table, TableRow, TableCell } from '../components/ui/Table';
import { Badge } from '../components/ui/Badge';
import { SkeletonTable } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { formatDate } from '../utils/navigation';

const statusTone = {
  active: 'success',
  on_hold: 'warning',
  completed: 'primary',
};

export default function ProjectsPage() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [deleteProject, setDeleteProject] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', status: 'active' });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const projectsQuery = useAsyncData(
    () => projectService.list({ search, status: status || undefined }),
    [search, status]
  );

  const openCreate = () => {
    setEditingProject(null);
    setForm({ name: '', description: '', status: 'active' });
    setModalOpen(true);
  };

  const openEdit = (project) => {
    setEditingProject(project);
    setForm({
      name: project.name,
      description: project.description || '',
      status: project.status,
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (editingProject) {
        await projectService.update(editingProject.id, form);
      } else {
        await projectService.create(form);
      }
      setModalOpen(false);
      projectsQuery.refetch();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await projectService.remove(deleteProject.id);
      setDeleteProject(null);
      projectsQuery.refetch();
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    { key: 'name', label: 'Project' },
    { key: 'status', label: 'Status' },
    { key: 'owner', label: 'Owner' },
    { key: 'created', label: 'Created' },
    { key: 'actions', label: 'Actions' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink">Projects</h1>
          <p className="mt-1 text-sm text-muted">Track project status, owners, and delivery progress.</p>
        </div>
        <Can permission="projects:create">
          <Button onClick={openCreate}>Create project</Button>
        </Can>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Input label="Search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search projects" />
        <Select label="Status" value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="on_hold">On hold</option>
          <option value="completed">Completed</option>
        </Select>
      </div>

      {projectsQuery.error ? <ErrorState message={projectsQuery.error} onRetry={projectsQuery.refetch} /> : null}
      {projectsQuery.loading ? <SkeletonTable /> : null}

      {!projectsQuery.loading && projectsQuery.data?.items?.length === 0 ? (
        <EmptyState title="No projects found" description="Create a project to get started." action={<Can permission="projects:create"><Button onClick={openCreate}>Create project</Button></Can>} />
      ) : null}

      {!projectsQuery.loading && projectsQuery.data?.items?.length > 0 ? (
        <Table columns={columns}>
          {projectsQuery.data.items.map((project) => (
            <TableRow key={project.id}>
              <TableCell>
                <Link to={`/projects/${project.id}`} className="font-medium text-primary-600 hover:text-primary-700">
                  {project.name}
                </Link>
              </TableCell>
              <TableCell><Badge tone={statusTone[project.status]}>{project.status.replace('_', ' ')}</Badge></TableCell>
              <TableCell>{project.ownerName || '—'}</TableCell>
              <TableCell>{formatDate(project.createdAt)}</TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <Can permission="projects:update">
                    <Button variant="secondary" size="sm" onClick={() => openEdit(project)}>Edit</Button>
                  </Can>
                  <Can permission="projects:delete">
                    <Button variant="danger" size="sm" onClick={() => setDeleteProject(project)}>Delete</Button>
                  </Can>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </Table>
      ) : null}

      <Modal
        open={modalOpen}
        title={editingProject ? 'Edit project' : 'Create project'}
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button loading={saving} onClick={handleSave}>Save project</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input label="Name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
          <Input label="Description" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
          <Select label="Status" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
            <option value="active">Active</option>
            <option value="on_hold">On hold</option>
            <option value="completed">Completed</option>
          </Select>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteProject)}
        title="Delete project"
        description={`Delete ${deleteProject?.name}?`}
        confirmLabel="Delete project"
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteProject(null)}
      />
    </div>
  );
}
