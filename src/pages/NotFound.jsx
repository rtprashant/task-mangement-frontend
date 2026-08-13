import { Link } from 'react-router-dom';
import { Card } from '../components/ui/Card';

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl">
      <Card title="Page not found" description="The page you're looking for doesn't exist.">
        <Link to="/dashboard" className="text-sm font-medium text-primary-600 hover:text-primary-700">
          Go to dashboard
        </Link>
      </Card>
    </div>
  );
}
