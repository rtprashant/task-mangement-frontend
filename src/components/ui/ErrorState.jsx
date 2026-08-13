import { AlertCircle } from 'lucide-react';
import { Button } from './Button';

export function ErrorState({ title = 'Something went wrong', message, onRetry }) {
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 px-5 py-6">
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 text-red-600" size={18} />
        <div className="flex-1">
          <h3 className="text-sm font-semibold text-red-800">{title}</h3>
          {message ? <p className="mt-1 text-sm text-red-700">{message}</p> : null}
          {onRetry ? (
            <div className="mt-3">
              <Button variant="secondary" size="sm" onClick={onRetry}>Try again</Button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
