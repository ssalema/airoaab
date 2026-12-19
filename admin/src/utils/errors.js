import { isOffline, isSlowConnection } from '../api/connection';

// `message` is for snackbars, `title`/`detail` for full screens, `lead` starts a sentence.
export const NETWORK_ISSUES = Object.freeze({
  offline: {
    title: "You're offline",
    message: "You're offline. Check your Wi-Fi or mobile data and try again.",
    detail: 'Check your Wi-Fi or mobile data. This page will retry by itself as soon as you are back online.',
    lead: "You're offline.",
  },
  // Connected to a network, but without internet.
  noInternet: {
    title: 'No internet connection',
    message: "Couldn't reach the server because your internet isn't working. Check your Wi-Fi or mobile data and try again.",
    detail: "Your device is connected to a network, but the internet isn't reachable. Check your Wi-Fi or mobile data, then try again.",
    lead: "Couldn't reach the server because your internet isn't working.",
  },
  slow: {
    title: 'Your internet connection is slow',
    message: "Couldn't reach the server in time because your internet connection is slow or unstable. Please try again.",
    detail: "Your internet connection is too slow or unstable to reach the server right now. Try again, or move to a spot with a better signal.",
    lead: "Couldn't reach the server in time because your internet connection is slow or unstable.",
  },
  // Internet is fine, the server is slow.
  serverSlow: {
    title: 'The server is taking longer than usual',
    message: 'Your internet is working, but the server is taking longer than usual to respond. Please try again in a moment.',
    detail: 'Your internet connection is working, but the server is taking longer than usual to respond. It may still be starting up; try again in a moment.',
    lead: 'The server is taking longer than usual to respond.',
  },
  // Cause unknown.
  timeout: {
    title: 'This is taking longer than usual',
    message: "This is taking longer than usual, so it didn't go through. Check your internet connection and try again.",
    detail: "This is taking longer than usual. Check your internet connection; if it's working, the server may still be starting up. Try again in a moment.",
    lead: 'This is taking longer than usual.',
  },
  unreachable: {
    title: "Couldn't connect",
    message: "Couldn't connect. Check your internet connection. If it's working, the server may be briefly unavailable.",
    detail: "Check that your internet is working. If it is, the server may be briefly unavailable; try again in a moment.",
    lead: "Couldn't connect.",
  },
  server: {
    title: 'Server is not responding',
    message: "The server isn't responding right now. Your internet is working. Please try again in a moment.",
    detail: "Your internet connection is working, but the server isn't responding right now. Please try again in a moment.",
    lead: "The server isn't responding. Your internet is working.",
  },
});

/** Request failed before any response. */
const FETCH_FAILURE = /network error|failed to fetch|dynamically imported module|importing a module script failed|load failed|networkerror/i;

/** Returns the connection problem, or null if the server sent its own error. */
export function getNetworkIssue(error) {
  if (!error) return null;
  // Already checked in api/connection.js.
  if (error.networkIssue) return error.networkIssue;
  const status = error.response?.status;
  // A gateway answered: the app server is down.
  if (status === 502 || status === 503 || status === 504) return 'server';
  if (status) return null;

  const timedOut = error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT';
  if (!timedOut && error.code !== 'ERR_NETWORK' && !FETCH_FAILURE.test(error.message ?? '')) return null;
  if (isOffline()) return 'offline';
  if (isSlowConnection()) return 'slow';
  return timedOut ? 'timeout' : 'unreachable';
}

/** A request that changes data, except sign-in and session calls. */
const isSave = (config) => Boolean(config) && !['get', 'head', undefined].includes(config.method?.toLowerCase()) && !config.url?.includes('/auth/');

/** Saves with a request id are stored only once. */
const isSafeToRepeat = ({ data }) => {
  const body = data instanceof FormData ? data.get('data') : data;
  return typeof body === 'string' && /"requestId"\s*:/.test(body);
};

/** A save without an answer may have worked, so say if it is safe to repeat. */
function unconfirmedSaveMessage(issue, config) {
  const { lead } = NETWORK_ISSUES[issue];
  const method = config.method?.toLowerCase();
  // The server refuses outdated forms, even if this form's first try caused the change.
  if (method === 'put') return `${lead} We couldn't confirm the change was saved. Please save again. If you are then told it was already changed, your first save went through.`;
  // Repeating these has the same result.
  if (method !== 'post') return `${lead} We couldn't confirm the change was saved. Please try again.`;
  return isSafeToRepeat(config)
    ? `${lead} We couldn't confirm it was saved. Please try again; it won't be saved twice.`
    : `${lead} We couldn't confirm it was saved, so check before entering it again.`;
}

/** Returns a user-friendly message for an API error. */
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback;
  const issue = getNetworkIssue(error);
  if (issue) return isSave(error.config) ? unconfirmedSaveMessage(issue, error.config) : NETWORK_ISSUES[issue].message;
  const { message, errors } = error.response?.data ?? {};
  if (message === 'Validation failed') return errors?.[0]?.message ?? 'Please check the highlighted fields.';
  return message || (error.response ? fallback : error.message) || fallback;
}

// Upload errors show as a message, since they have no form input.
const NON_FORM_FIELDS = new Set(['images', 'image', 'avatar', 'photo']);

/** Shows the server's field errors in the form. */
export function applyServerErrors(error, setError) {
  const errors = error?.response?.data?.errors;
  if (!Array.isArray(errors)) return false;
  let applied = false;
  for (const { field, message } of errors) {
    if (field && !NON_FORM_FIELDS.has(field)) {
      setError(field, { type: 'server', message });
      applied = true;
    }
  }
  return applied;
}
