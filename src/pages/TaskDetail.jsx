import { Link, useParams } from 'react-router-dom';
import { taskService } from '../services/taskService';
import { useAsyncData } from '../hooks/useAsyncData';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Spinner } from '../components/ui/Spinner';
import { ErrorState } from '../components/ui/ErrorState';
import { formatDate, formatDateTime } from '../utils/navigation';

const statusTone = { todo: 'neutral', in_progress: 'warning', done: 'success' };
const priorityTone = { low: 'neutral', medium: 'primary', high: 'danger' };

export default function TaskDetailPage() {
  const { id } = useParams();
  const taskQuery = useAsyncData(() => taskService.get(id), [id]);

  if (taskQuery.loading) return <Spinner fullPage label="Loading task..." />;
  if (taskQuery.error) return <ErrorState message={taskQuery.error} onRetry={taskQuery.refetch} />;

  const task = taskQuery.data;

  return (
    <div className="space-y-6">
      <div>
        <Link to="/tasks" className="text-sm text-primary-600 hover:text-primary-700">← Back to tasks</Link>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold text-ink">{task.title}</h1>
          <Badge tone={statusTone[task.status]}>{task.status.replace('_', ' ')}</Badge>
          <Badge tone={priorityTone[task.priority]}>{task.priority}</Badge>
        </div>
        <p className="mt-2 max-w-3xl text-sm text-muted">{task.description || 'No description provided.'}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card title="Project">
          <Link to={`/projects/${task.projectId}`} className="text-sm font-medium text-primary-600 hover:text-primary-700">
            {task.projectName || 'View project'}
          </Link>
        </Card>
        <Card title="Assignee">
          <p className="text-sm text-ink">{task.assigneeName || 'Unassigned'}</p>
        </Card>
        <Card title="Due date">
          <p className="text-sm text-ink">{formatDate(task.dueDate)}</p>
        </Card>
        <Card title="Timeline">
          <p className="text-sm text-muted">Created {formatDate(task.createdAt)}</p>
          <p className="mt-1 text-sm text-muted">Updated {formatDateTime(task.updatedAt)}</p>
        </Card>
      </div>
    </div>
  );
}
