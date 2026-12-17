import { useEffect, useState } from 'react';
import { useRouteError } from 'react-router';
import { findNetworkIssue, NETWORK_ISSUES } from '../../lib/connection.js';

/** Each browser's message for a failed page download. */
const DOWNLOAD_FAILED = /dynamically imported module|importing a module script failed|failed to fetch|load failed|networkerror|unable to preload/i;
const reload = () => window.location.reload();

/** Shown when a page fails to download or display. */
export function RouteError() {
  const failedDownload = DOWNLOAD_FAILED.test(useRouteError()?.message ?? '');
  const [issue, setIssue] = useState(null);

  useEffect(() => {
    if (!failedDownload) return undefined;
    let active = true;
    findNetworkIssue().then((found) => active && setIssue(found)).catch(() => {});
    // Reload when the connection is back.
    window.addEventListener('online', reload);
    return () => {
      active = false;
      window.removeEventListener('online', reload);
    };
  }, [failedDownload]);

  // Page files do not come from the API, so only internet problems count.
  const internet = ['offline', 'noInternet', 'slow'].includes(issue) ? NETWORK_ISSUES[issue] : null;
  const text = {
    offline: 'Check your Wi-Fi or mobile data. This page will open by itself as soon as you are back online.',
    noInternet: "This page could not be opened because your internet isn't working. Check your Wi-Fi or mobile data and try again.",
    slow: 'This page could not be opened because your internet connection is slow or unstable. Please try again.',
  }[issue];
  return (
    <main className="page-main" role="alert">
      <div className="container page-section text-center">
        <h1 className="section-title">{internet?.title ?? 'This page could not be opened'}</h1>
        <p className="lead">{text ?? (failedDownload ? 'Your connection may have dropped for a moment. Please try again.' : 'Something went wrong. Please try again.')}</p>
        <button type="button" className="btn btn-primary btn-lg" onClick={reload}>
          Try Again
        </button>
      </div>
    </main>
  );
}
