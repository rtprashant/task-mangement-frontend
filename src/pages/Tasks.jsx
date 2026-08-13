import { useState } from 'react';
import { Link } from 'react-router-dom';
import { usePermissions } from '../hooks/usePermissions';
import { taskService } from '../services/taskService';
import { projectService } from '../services/projectService';
import { userService } from '../services/userService';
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

const statusTone = { todo: 'neutral', in_progress: 'warning', done: 'success' };
const priorityTone = { low: 'neutral', medium: 'primary', high: 'danger' };

export default function TasksPage() {
  const { hasPermission } = usePermissions();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deleteTask, setDeleteTask] = useState(null);
  const [form, setForm] = useState({
    title: '',
    description: '',
    status: 'todo',
    priority: 'medium',
    projectId: '',
    assigneeId: '',
    dueDate: '',
  });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const tasksQuery = useAsyncData(
    () => taskService.list({ search, status: status || undefined, priority: priority || undefined }),
    [search, status, priority]
  );
  const projectsQuery = useAsyncData(() => projectService.list({ limit: 100 }), []);
  const usersQuery = useAsyncData(
    () => (hasPermission('users:read') ? userService.list() : Promise.resolve([])),
    [hasPermission('users:read')]
  );

  const openCreate = () => {
    setEditingTask(null);
    setForm({
      title: '',
      description: '',
      status: 'todo',
      priority: 'medium',
      projectId: projectsQuery.data?.items?.[0]?.id || '',
      assigneeId: '',
      dueDate: '',
    });
    setModalOpen(true);
  };

  const openEdit = (task) => {
    setEditingTask(task);
    setForm({
      title: task.title,
      description: task.description || '',
      status: task.status,
      priority: task.priority,
      projectId: task.projectId,
      assigneeId: task.assigneeId || '',
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        ...form,
        projectId: Number(form.projectId),
        assigneeId: form.assigneeId ? Number(form.assigneeId) : null,
        dueDate: form.dueDate || null,
      };
      if (editingTask) {
        await taskService.update(editingTask.id, payload);
      } else {
        await taskService.create(payload);
      }
      setModalOpen(false);
      tasksQuery.refetch();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await taskService.remove(deleteTask.id);
      setDeleteTask(null);
      tasksQuery.refetch();
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    { key: 'title', label: 'Task' },
    { key: 'status', label: 'Status' },
    { key: 'priority', label: 'Priority' },
    { key: 'project', label: 'Project' },
    { key: 'assignee', label: 'Assignee' },
    { key: 'due', label: 'Due date' },
    { key: 'actions', label: 'Actions' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink">Tasks</h1>
          <p className="mt-1 text-sm text-muted">Manage work items across projects.</p>
        </div>
        <Can permission="tasks:create">
          <Button onClick={openCreate}>Create task</Button>
        </Can>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Input label="Search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search tasks" />
        <Select label="Status" value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">All statuses</option>
          <option value="todo">Todo</option>
          <option value="in_progress">In progress</option>
          <option value="done">Done</option>
        </Select>
        <Select label="Priority" value={priority} onChange={(event) => setPriority(event.target.value)}>
          <option value="">All priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </Select>
      </div>

      {tasksQuery.error ? <ErrorState message={tasksQuery.error} onRetry={tasksQuery.refetch} /> : null}
      {tasksQuery.loading ? <SkeletonTable /> : null}

      {!tasksQuery.loading && tasksQuery.data?.items?.length === 0 ? (
        <EmptyState title="No tasks found" description="Create a task to start tracking work." action={<Can permission="tasks:create"><Button onClick={openCreate}>Create task</Button></Can>} />
      ) : null}

      {!tasksQuery.loading && tasksQuery.data?.items?.length > 0 ? (
        <Table columns={columns}>
          {tasksQuery.data.items.map((task) => (
            <TableRow key={task.id}>
              <TableCell>
                <Link to={`/tasks/${task.id}`} className="font-medium text-primary-600 hover:text-primary-700">
                  {task.title}
                </Link>
              </TableCell>
              <TableCell><Badge tone={statusTone[task.status]}>{task.status.replace('_', ' ')}</Badge></TableCell>
              <TableCell><Badge tone={priorityTone[task.priority]}>{task.priority}</Badge></TableCell>
              <TableCell>{task.projectName || '—'}</TableCell>
              <TableCell>{task.assigneeName || '—'}</TableCell>
              <TableCell>{formatDate(task.dueDate)}</TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <Can permission="tasks:update">
                    <Button variant="secondary" size="sm" onClick={() => openEdit(task)}>Edit</Button>
                  </Can>
                  <Can permission="tasks:delete">
                    <Button variant="danger" size="sm" onClick={() => setDeleteTask(task)}>Delete</Button>
                  </Can>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </Table>
      ) : null}

      <Modal
        open={modalOpen}
        title={editingTask ? 'Edit task' : 'Create task'}
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button loading={saving} onClick={handleSave}>Save task</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input label="Title" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required />
          <Input label="Description" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
          <Select label="Project" value={form.projectId} onChange={(event) => setForm({ ...form, projectId: event.target.value })} required>
            {(projectsQuery.data?.items || []).map((project) => (
              <option key={project.id} value={project.id}>{project.name}</option>
            ))}
          </Select>
          <Select label="Assignee" value={form.assigneeId} onChange={(event) => setForm({ ...form, assigneeId: event.target.value })}>
            <option value="">Unassigned</option>
            {(usersQuery.data || []).map((user) => (
              <option key={user.id} value={user.id}>{user.name}</option>
            ))}
          </Select>
          <Select label="Status" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
            <option value="todo">Todo</option>
            <option value="in_progress">In progress</option>
            <option value="done">Done</option>
          </Select>
          <Select label="Priority" value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value })}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </Select>
          <Input label="Due date" type="date" value={form.dueDate} onChange={(event) => setForm({ ...form, dueDate: event.target.value })} />
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTask)}
        title="Delete task"
        description={`Delete ${deleteTask?.title}?`}
        confirmLabel="Delete task"
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteTask(null)}
      />
    </div>
  );
}
