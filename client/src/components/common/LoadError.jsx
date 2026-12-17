/** Inline message for a section whose content could not be loaded. */
export function LoadError({ what, onRetry }) {
  return (
    <div className="text-center py-5" role="alert">
      <p className="text-muted mb-3">{what} could not be loaded. Please check your connection.</p>
      <button type="button" className="btn btn-outline-primary" onClick={onRetry}>
        Try Again
      </button>
    </div>
  );
}
