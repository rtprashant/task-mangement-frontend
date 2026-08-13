import { Loader2 } from 'lucide-react';

export function Spinner({ fullPage = false, label = 'Loading...' }) {
  const content = (
    <div className="flex items-center gap-2 text-sm text-muted">
      <Loader2 className="animate-spin" size={18} />
      <span>{label}</span>
    </div>
  );

  if (fullPage) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        {content}
      </div>
    );
  }

  return content;
}
