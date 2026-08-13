export function Table({ columns, children }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-white">
      <table className="min-w-full divide-y divide-border text-sm">
        <thead className="bg-slate-50">
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted"
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">{children}</tbody>
      </table>
    </div>
  );
}

export function TableRow({ children }) {
  return <tr className="hover:bg-slate-50/80">{children}</tr>;
}

export function TableCell({ children, className = '' }) {
  return <td className={`px-4 py-3 align-middle text-ink ${className}`}>{children}</td>;
}
