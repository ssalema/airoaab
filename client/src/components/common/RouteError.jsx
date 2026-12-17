/** Shown when a page could not be downloaded or failed to display. */
export function RouteError() {
  return (
    <main className="container text-center py-5" style={{ marginTop: '100px' }}>
      <h1 className="section-title mb-3">This page could not be opened</h1>
      <p className="lead">Please check your internet connection and try again.</p>
      <button type="button" className="btn btn-primary btn-lg" onClick={() => window.location.reload()}>
        Try Again
      </button>
    </main>
  );
}
