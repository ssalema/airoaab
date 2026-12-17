import { API_BASE_URL } from '../config/constants';

// Tells a slow internet connection apart from a slow server.
// Keep the rules the same as client/src/lib/connection.js.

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

/** Records the network part of an API call's time. */
export function recordTiming(totalMs, headers) {
  const header = typeof headers?.get === 'function' ? headers.get('server-timing') : headers?.['server-timing'];
  const serverMs = Number(/\bdur=([\d.]+)/.exec(header ?? '')?.[1]);
  if (!Number.isFinite(serverMs) || !Number.isFinite(totalMs)) return;
  const now = Date.now();
  samples = [...samples.filter((s) => now - s.at < SAMPLE_WINDOW_MS), { at: now, ms: Math.max(0, totalMs - serverMs) }].slice(-MAX_SAMPLES);
}

function recentLinkMs() {
  const now = Date.now();
  const recent = samples.filter((s) => now - s.at < SAMPLE_WINDOW_MS).map((s) => s.ms).sort((a, b) => a - b);
  return recent.length >= 2 ? recent[Math.floor(recent.length / 2)] : null;
}

export const isOffline = () => typeof navigator !== 'undefined' && navigator.onLine === false;

export function isSlowConnection() {
  if (WEAK_TYPES.includes(globalThis.navigator?.connection?.effectiveType)) return true;
  return (recentLinkMs() ?? 0) > SLOW_LINK_MS;
}

/** One test request. Result: ok | error | timeout. */
async function probe(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PROBE_TIMEOUT_MS);
  const start = performance.now();
  try {
    const response = await fetch(url, { cache: 'no-store', credentials: 'omit', signal: controller.signal });
    return { result: 'ok', status: response.status, ms: performance.now() - start };
  } catch {
    return { result: controller.signal.aborted ? 'timeout' : 'error', status: 0, ms: performance.now() - start };
  } finally {
    clearTimeout(timer);
  }
}

let running = null;
let lastCheck = null;

/** Tests this site and the API. Site fails: internet problem. Only the API fails: server problem. */
export function checkConnection() {
  if (lastCheck && Date.now() - lastCheck.at < CHECK_REUSE_MS) return Promise.resolve(lastCheck.state);
  running ??= Promise.all([
    probe(`${import.meta.env.BASE_URL}robots.txt?probe=${Date.now()}`),
    probe(`${API_BASE_URL}/health?probe=${Date.now()}`),
  ])
    .then(([site, api]) => {
      const state = { site, api };
      lastCheck = { at: Date.now(), state };
      return state;
    })
    .finally(() => {
      running = null;
    });
  return running;
}

/** Returns offline | noInternet | slow | server | serverSlow, or null when all is well. */
export function classifyConnection({ site, api }) {
  if (isOffline()) return 'offline';
  if (site.result === 'error' && api.result !== 'ok') return 'noInternet';
  if (site.result !== 'ok' || site.ms >= SLOW_PROBE_MS || isSlowConnection()) return 'slow';
  // The internet is fine from here on.
  if (api.result !== 'ok' || api.status >= 500) return 'server';
  if (api.ms >= SLOW_PROBE_MS) return 'serverSlow';
  return null;
}

/** The request got no answer. */
function isNoResponse(error) {
  if (!error || error.response || error.code === 'ERR_CANCELED') return false;
  return error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT' || error.code === 'ERR_NETWORK';
}

/** Sets `error.networkIssue` on a request that got no answer. Never throws. */
export async function diagnoseNetworkError(error) {
  if (!isNoResponse(error) || error.networkIssue) return error;
  try {
    const timedOut = error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT';
    const issue = classifyConnection(await checkConnection());
    // Cause unknown. An upload that timed out means a slow connection.
    const timeout = error.config?.data instanceof FormData ? 'slow' : 'timeout';
    error.networkIssue = issue ?? (timedOut ? timeout : 'unreachable');
  } catch {
    // utils/errors.js handles it.
  }
  return error;
}
