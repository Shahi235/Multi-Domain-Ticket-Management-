export default function ErrorBanner({ message, onRetry }) {
  return (
    <div
      className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-100"
      role="alert"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p>{message}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="shrink-0 rounded-lg bg-rose-500/20 px-3 py-1.5 font-medium text-rose-100 ring-1 ring-rose-500/40 hover:bg-rose-500/30"
          >
            Retry
          </button>
        )}
      </div>
    </div>
  );
}
