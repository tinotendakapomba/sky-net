// role="status" tells screen readers something is happening.
export default function LoadingState() {
  return (
    <div role="status" aria-live="polite" className="space-y-4">
      <span className="sr-only">Loading weather...</span>
      <div className="h-48 rounded bg-stone-300 dark:bg-stone-700 animate-pulse" />
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-24 rounded bg-stone-300 dark:bg-stone-700 animate-pulse" />
        ))}
      </div>
    </div>
  );
}
