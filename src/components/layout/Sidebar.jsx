import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { navigation } from '../../utils/navigation';
import { usePermissions } from '../../hooks/usePermissions';

export function Sidebar({ open, onClose }) {
  const { hasPermission } = usePermissions();
  const items = navigation.filter(
    (item) => !item.permission || hasPermission(item.permission)
  );

  const content = (
    <aside className="flex h-full w-64 flex-col border-r border-border bg-white">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary-600">Workspace</p>
          <h1 className="text-lg font-semibold text-ink">ProjectFlow</h1>
        </div>
        <button type="button" className="rounded-md p-1 text-muted hover:bg-slate-100 md:hidden" onClick={onClose}>
          <X size={18} />
        </button>
      </div>
      <nav className="flex-1 space-y-1 px-3 py-4">
        {items.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={onClose}
            className={({ isActive }) =>
              `block rounded-md px-3 py-2 text-sm font-medium transition ${
                isActive
                  ? 'bg-primary-50 text-primary-700'
                  : 'text-muted hover:bg-slate-100 hover:text-ink'
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );

  return (
    <>
      <div className="hidden md:block">{content}</div>
      <AnimatePresence>
        {open ? (
          <div className="fixed inset-0 z-40 md:hidden">
            <motion.button
              type="button"
              aria-label="Close navigation"
              className="absolute inset-0 bg-slate-900/40"
              onClick={onClose}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.2 }}
              className="absolute left-0 top-0 h-full"
            >
              {content}
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
