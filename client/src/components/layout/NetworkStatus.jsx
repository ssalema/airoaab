import { useIsFetching } from '@tanstack/react-query';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { findNetworkIssue, hasPendingRequests, isOffline, isSlowConnection, subscribeRequests } from '../../lib/connection.js';

/** Show the notice after waiting this long. */
const SLOW_AFTER_MS = 8000;
/** Check the connection this long before the notice. */
const CHECK_AHEAD_MS = 3000;
const BACK_ONLINE_MS = 3000;

const NOTICES = {
  offline: { icon: 'fa-exclamation-triangle', text: "You're offline. Check your Wi-Fi or mobile data." },
  // Cause not known yet.
  waiting: { text: 'This is taking longer than usual. Still working…' },
  slow: { text: 'Your internet connection is slow. Still working…' },
  noInternet: { text: "Can't reach the internet right now. Check your Wi-Fi or mobile data. Still trying…" },
  server: { text: 'Your internet is working, but the server is slow to respond. Still working…' },
  back: { icon: 'fa-check-circle', text: "You're back online." },
};

const subscribeOnline = (listener) => {
  window.addEventListener('online', listener);
  window.addEventListener('offline', listener);
  return () => {
    window.removeEventListener('online', listener);
    window.removeEventListener('offline', listener);
  };
};

/** Notice for offline, slow connection or slow server. `loading`: a page is downloading. */
export function NetworkStatus({ loading }) {
  const offline = useSyncExternalStore(subscribeOnline, isOffline);
  // Includes reads waiting to retry.
  const reading = useIsFetching() > 0;
  const busy = useSyncExternalStore(subscribeRequests, hasPendingRequests) || reading || loading;
  const [slow, setSlow] = useState(false);
  const [cause, setCause] = useState(null);
  const [back, setBack] = useState(false);
  const [wasOffline, setWasOffline] = useState(offline);

  useEffect(() => {
    if (!busy) return undefined;
    let active = true;
    const check = setTimeout(async () => {
      if (isSlowConnection()) setCause('slow');
      const issue = await findNetworkIssue().catch(() => null);
      if (active && issue) setCause(issue === 'serverSlow' ? 'server' : issue);
    }, SLOW_AFTER_MS - CHECK_AHEAD_MS);
    const timer = setTimeout(() => setSlow(true), SLOW_AFTER_MS);
    return () => {
      active = false;
      clearTimeout(check);
      clearTimeout(timer);
      setSlow(false);
      setCause(null);
    };
  }, [busy]);

  if (offline !== wasOffline) {
    setWasOffline(offline);
    setBack(!offline);
  }
  useEffect(() => {
    if (!back) return undefined;
    const timer = setTimeout(() => setBack(false), BACK_ONLINE_MS);
    return () => clearTimeout(timer);
  }, [back]);

  const kind = offline ? 'offline' : slow ? (cause ?? 'waiting') : back ? 'back' : null;
  const notice = NOTICES[kind];
  return (
    <div className="network-notice" role="status">
      {notice && (
        <div className={`network-notice__box is-${kind}`}>
          {notice.icon ? <i className={`fas ${notice.icon}`} aria-hidden="true"></i> : <span className="network-notice__spinner" aria-hidden="true" />}
          {notice.text}
        </div>
      )}
    </div>
  );
}
