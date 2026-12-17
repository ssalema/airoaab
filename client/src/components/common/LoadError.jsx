/** Shown when a section could not load. */
export function LoadError({ what, error, onRetry }) {
  return (
    <div className="text-center py-5" role="alert">
      <p className="fw-semibold mb-1">{what} could not be loaded</p>
      <p className="text-muted mb-3">{error?.message ?? 'Please check your connection.'}</p>
      <button type="button" className="btn btn-outline-primary" onClick={onRetry}>
        Try Again
      </button>
    </div>
  );
}
