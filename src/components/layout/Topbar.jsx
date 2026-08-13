import { Menu, LogOut, UserCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../ui/Button';

export function Topbar({ onMenuClick }) {
  const { user, logout } = useAuth();

  return (
    <header className="flex items-center justify-between border-b border-border bg-white px-4 py-3 md:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          className="rounded-md border border-border p-2 text-muted hover:bg-slate-50 md:hidden"
          onClick={onMenuClick}
        >
          <Menu size={18} />
        </button>
        <div>
          <p className="text-xs uppercase tracking-wide text-muted">Welcome back</p>
          <p className="text-sm font-semibold text-ink">{user?.name || user?.email}</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Link
          to="/profile"
          className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm text-muted hover:bg-slate-50 hover:text-ink"
        >
          <UserCircle2 size={18} />
          Profile
        </Link>
        <Button variant="secondary" size="sm" onClick={logout}>
          <LogOut size={16} />
          Logout
        </Button>
      </div>
    </header>
  );
}
