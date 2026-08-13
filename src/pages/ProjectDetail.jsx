import { Link, useParams } from 'react-router-dom';
import { projectService } from '../services/projectService';
import { useAsyncData } from '../hooks/useAsyncData';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Spinner } from '../components/ui/Spinner';
import { ErrorState } from '../components/ui/ErrorState';
import { formatDate, formatDateTime } from '../utils/navigation';

export default function ProjectDetailPage() {
  const { id } = useParams();
  const projectQuery = useAsyncData(() => projectService.get(id), [id]);

  if (projectQuery.loading) return <Spinner fullPage label="Loading project..." />;
  if (projectQuery.error) return <ErrorState message={projectQuery.error} onRetry={projectQuery.refetch} />;

  const project = projectQuery.data;

  return (
    <div className="space-y-6">
      <div>
        <Link to="/projects" className="text-sm text-primary-600 hover:text-primary-700">← Back to projects</Link>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold text-ink">{project.name}</h1>
          <Badge tone="primary">{project.status.replace('_', ' ')}</Badge>
        </div>
        <p className="mt-2 max-w-3xl text-sm text-muted">{project.description || 'No description provided.'}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card title="Owner">
          <p className="text-sm text-ink">{project.ownerName || 'Unassigned'}</p>
        </Card>
        <Card title="Timeline">
          <p className="text-sm text-muted">Created {formatDate(project.createdAt)}</p>
          <p className="mt-1 text-sm text-muted">Updated {formatDateTime(project.updatedAt)}</p>
        </Card>
      </div>
    </div>
  );
}
