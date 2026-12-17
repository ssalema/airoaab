// Tells a slow internet connection apart from a slow server.
// Keep the rules the same as admin/src/api/connection.js.

export const API_BASE = (import.meta.env.VITE_API_URL || '/api/v1').replace(/\/+$/, '');

/** Median network time above this means a slow connection. */
const SLOW_LINK_MS = 2500;
/** Only use calls from the last minute. */
const SAMPLE_WINDOW_MS = 60_000;
const MAX_SAMPLES = 8;
const PROBE_TIMEOUT_MS = 5000;
/** Loading a tiny file slower than this means a slow connection. */
const SLOW_PROBE_MS = 2000;
/** Failures close together share one check. */
const CHECK_REUSE_MS = 10_000;
// Connection types reported by Chromium that count as slow.
const WEAK_TYPES = ['slow-2g', '2g', '3g'];

let samples = [];

const recentSamples = () => samples.filter((s) => Date.now() - s.at < SAMPLE_WINDOW_MS);

/** Records the network part of an API call's time. */
export function recordTiming(totalMs, headers) {
  const serverMs = Number(/\bdur=([\d.]+)/.exec(headers?.['server-timing'] ?? '')?.[1]);
  if (!Number.isFinite(serverMs) || !Number.isFinite(totalMs)) return;
  samples = [...recentSamples(), { at: Date.now(), ms: Math.max(0, totalMs - serverMs) }].slice(-MAX_SAMPLES);
}

export const isOffline = () => navigator.onLine === false;

export function isSlowConnection() {
  if (WEAK_TYPES.includes(navigator.connection?.effectiveType)) return true;
  const recent = recentSamples().map((s) => s.ms).sort((a, b) => a - b);
  return recent.length >= 2 && recent[Math.floor(recent.length / 2)] > SLOW_LINK_MS;
}

/** One test request. Result: ok | error | timeout. */
async function probe(url) {
  const signal = AbortSignal.timeout(PROBE_TIMEOUT_MS);
  const start = performance.now();
  try {
    const response = await fetch(url, { cache: 'no-store', credentials: 'omit', signal });
    return { result: 'ok', status: response.status, ms: performance.now() - start };
  } catch {
    return { result: signal.aborted ? 'timeout' : 'error', status: 0, ms: performance.now() - start };
  }
}

let running = null;
let lastCheck = null;

/** Tests this site and the API. Site fails: internet problem. Only the API fails: server problem. */
function checkConnection() {
  if (lastCheck && Date.now() - lastCheck.at < CHECK_REUSE_MS) return Promise.resolve(lastCheck.state);
  running ??= Promise.all([probe(`/robots.txt?probe=${Date.now()}`), probe(`${API_BASE}/health?probe=${Date.now()}`)])
    .then(([site, api]) => {
      lastCheck = { at: Date.now(), state: { site, api } };
      return lastCheck.state;
    })
    .finally(() => {
      running = null;
    });
  return running;
}

/** Returns offline | noInternet | slow | server | serverSlow, or null when all is well. */
export async function findNetworkIssue() {
  if (isOffline()) return 'offline';
  const { site, api } = await checkConnection();
  if (isOffline()) return 'offline';
  if (site.result === 'error' && api.result !== 'ok') return 'noInternet';
  if (site.result !== 'ok' || site.ms >= SLOW_PROBE_MS || isSlowConnection()) return 'slow';
  // The internet is fine from here on.
  if (api.result !== 'ok' || api.status >= 500) return 'server';
  if (api.ms >= SLOW_PROBE_MS) return 'serverSlow';
  return null;
}

// Keep the texts the same as in the admin panel. `lead` starts a longer message.
export const NETWORK_ISSUES = Object.freeze({
  offline: {
    title: "You're offline",
    message: "You're offline. Check your Wi-Fi or mobile data and try again.",
    lead: "You're offline.",
  },
  // Connected to a network, but without internet.
  noInternet: {
    title: 'No internet connection',
    message: "Couldn't reach the server because your internet isn't working. Check your Wi-Fi or mobile data and try again.",
    lead: "Couldn't reach the server because your internet isn't working.",
  },
  slow: {
    title: 'Your internet connection is slow',
    message: "Couldn't reach the server in time because your internet connection is slow or unstable. Please try again.",
    lead: "Couldn't reach the server in time because your internet connection is slow or unstable.",
  },
  // Internet is fine, the server is slow.
  serverSlow: {
    title: 'The server is taking longer than usual',
    message: 'Your internet is working, but the server is taking longer than usual to respond. Please try again in a moment.',
    lead: 'The server is taking longer than usual to respond.',
  },
  // Cause unknown.
  timeout: {
    title: 'This is taking longer than usual',
    message: "This is taking longer than usual, so it didn't go through. Check your internet connection and try again.",
    lead: 'This is taking longer than usual.',
  },
  unreachable: {
    title: "Couldn't connect",
    message: "Couldn't connect. Check your internet connection and try again.",
    lead: "Couldn't connect.",
  },
  server: {
    title: 'Server is not responding',
    message: "The server isn't responding right now. Your internet is working. Please try again in a moment.",
    lead: "The server isn't responding. Your internet is working.",
  },
});

/** The connection problem behind a failed request, or null if the server answered. */
export async function diagnose(err) {
  const status = err.response?.status;
  // A gateway answered: the app server is down.
  if ([502, 503, 504].includes(status) && !err.response.data?.message) return 'server';
  if (status || err.code === 'ERR_CANCELED') return null;
  const timedOut = err.code === 'ECONNABORTED' || err.code === 'ETIMEDOUT';
  const issue = await findNetworkIssue().catch(() => null);
  if (issue) return issue;
  if (!timedOut) return 'unreachable';
  // An upload that timed out means a slow connection.
  return err.config?.data instanceof FormData ? 'slow' : 'timeout';
}

/* ---------- waiting requests, for the "slow connection" notice ---------- */

let pending = 0;
const listeners = new Set();
export function trackRequest(change) {
  pending += change;
  listeners.forEach((l) => l());
}
export const subscribeRequests = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
export const hasPendingRequests = () => pending > 0;
