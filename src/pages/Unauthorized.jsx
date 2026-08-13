import { Link } from 'react-router-dom';
import { Card } from '../components/ui/Card';

export default function UnauthorizedPage() {
  return (
    <div className="mx-auto max-w-xl">
      <Card title="403 — Access denied" description="You don't have permission to access this page.">
        <Link to="/dashboard" className="text-sm font-medium text-primary-600 hover:text-primary-700">
          Return to dashboard
        </Link>
      </Card>
    </div>
  );
}
