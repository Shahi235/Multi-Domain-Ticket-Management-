export default function Spinner({ label = "Loading" }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-20 text-slate-400">
      <div
        className="h-10 w-10 animate-spin rounded-full border-2 border-slate-600 border-t-accent"
        role="status"
        aria-label={label}
      />
      <p className="text-sm">{label}…</p>
    </div>
  );
}
