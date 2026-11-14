export default function ErrorState({ error, onRetry }) {
  // Different errors deserve different advice.
  const canRetry = !error.status || error.status >= 500; // 404 won't fix itself

  return (
    <div role="alert" className="p-6 rounded border border-red-300 bg-red-50 dark:bg-red-950 dark:border-red-800">
      <h2 className="font-bold text-red-900 dark:text-red-200">Could not load weather</h2>
      <p className="mt-1 text-red-800 dark:text-red-300">{error.message}</p>
      {canRetry && (
        <button onClick={onRetry} className="mt-4 px-4 py-2 rounded bg-red-800 text-white hover:bg-red-900">
          Try again
        </button>
      )}
    </div>
  );
}
