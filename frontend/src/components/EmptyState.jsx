export default function EmptyState({ title, hint, action }) {
  return (
    <div className="rounded-2xl border border-dashed border-surface-border bg-surface-raised/40 px-6 py-16 text-center">
      <p className="font-display text-lg font-medium text-slate-200">{title}</p>
      {hint && <p className="mt-2 text-sm text-slate-500">{hint}</p>}
      {action && <div className="mt-6 flex justify-center">{action}</div>}
    </div>
  );
}
