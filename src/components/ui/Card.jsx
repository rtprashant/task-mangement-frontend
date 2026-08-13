export function Card({ title, description, children, actions, className = '' }) {
  return (
    <section className={`rounded-xl border border-border bg-white shadow-sm ${className}`}>
      {(title || description || actions) && (
        <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
          <div>
            {title ? <h2 className="text-base font-semibold text-ink">{title}</h2> : null}
            {description ? <p className="mt-1 text-sm text-muted">{description}</p> : null}
          </div>
          {actions ? <div className="flex gap-2">{actions}</div> : null}
        </div>
      )}
      <div className="px-5 py-4">{children}</div>
    </section>
  );
}
