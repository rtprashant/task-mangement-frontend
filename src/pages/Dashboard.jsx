import { useAuth } from '../hooks/useAuth';
import { usePermissions } from '../hooks/usePermissions';
import { useAsyncData } from '../hooks/useAsyncData';
import { projectService } from '../services/projectService';
import { taskService } from '../services/taskService';
import { Card } from '../components/ui/Card';
import { Skeleton } from '../components/ui/Skeleton';
import { ErrorState } from '../components/ui/ErrorState';
import { Link } from 'react-router-dom';

function StatCard({ label, value, loading }) {
  return (
    <Card className="p-0">
      <div className="px-5 py-4">
        <p className="text-sm text-muted">{label}</p>
        {loading ? <Skeleton className="mt-3 h-8 w-16" /> : <p className="mt-2 text-3xl font-semibold text-ink">{value}</p>}
      </div>
    </Card>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { hasPermission } = usePermissions();

  const projectsQuery = useAsyncData(
    () => (hasPermission('projects:read') ? projectService.list({ limit: 100 }) : Promise.resolve({ items: [], total: 0 })),
    [hasPermission('projects:read')]
  );

  const tasksQuery = useAsyncData(
    () => (hasPermission('tasks:read') ? taskService.list({ limit: 100 }) : Promise.resolve({ items: [], total: 0 })),
    [hasPermission('tasks:read')]
  );

  const projects = projectsQuery.data?.items || [];
  const tasks = tasksQuery.data?.items || [];
  const openTasks = tasks.filter((task) => task.status !== 'done').length;
  const doneTasks = tasks.filter((task) => task.status === 'done').length;
  const overdueTasks = tasks.filter(
    (task) => task.dueDate && task.status !== 'done' && new Date(task.dueDate) < new Date()
  ).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-ink">Dashboard</h1>
        <p className="mt-1 text-sm text-muted">Welcome back, {user?.name}. Here is your workspace overview.</p>
      </div>

      {(projectsQuery.error || tasksQuery.error) && (
        <ErrorState message={projectsQuery.error || tasksQuery.error} onRetry={() => { projectsQuery.refetch(); tasksQuery.refetch(); }} />
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {hasPermission('projects:read') ? (
          <StatCard label="Projects" value={projectsQuery.data?.total ?? 0} loading={projectsQuery.loading} />
        ) : null}
        {hasPermission('tasks:read') ? (
          <>
            <StatCard label="Open tasks" value={openTasks} loading={tasksQuery.loading} />
            <StatCard label="Completed tasks" value={doneTasks} loading={tasksQuery.loading} />
            <StatCard label="Overdue tasks" value={overdueTasks} loading={tasksQuery.loading} />
          </>
        ) : null}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {hasPermission('projects:read') ? (
          <Card title="Recent projects">
            {projectsQuery.loading ? <Skeleton className="h-24 w-full" /> : (
              <ul className="space-y-3">
                {projects.slice(0, 5).map((project) => (
                  <li key={project.id} className="flex items-center justify-between text-sm">
                    <Link to={`/projects/${project.id}`} className="font-medium text-ink hover:text-primary-600">
                      {project.name}
                    </Link>
                    <span className="capitalize text-muted">{project.status.replace('_', ' ')}</span>
                  </li>
                ))}
                {projects.length === 0 ? <p className="text-sm text-muted">No projects yet.</p> : null}
              </ul>
            )}
          </Card>
        ) : null}

        {hasPermission('tasks:read') ? (
          <Card title="Upcoming tasks">
            {tasksQuery.loading ? <Skeleton className="h-24 w-full" /> : (
              <ul className="space-y-3">
                {tasks.filter((task) => task.status !== 'done').slice(0, 5).map((task) => (
                  <li key={task.id} className="flex items-center justify-between text-sm">
                    <Link to={`/tasks/${task.id}`} className="font-medium text-ink hover:text-primary-600">
                      {task.title}
                    </Link>
                    <span className="capitalize text-muted">{task.priority}</span>
                  </li>
                ))}
                {tasks.filter((task) => task.status !== 'done').length === 0 ? (
                  <p className="text-sm text-muted">No open tasks.</p>
                ) : null}
              </ul>
            )}
          </Card>
        ) : null}
      </div>
    </div>
  );
}
