import axios from 'axios';
import { API_BASE_URL } from '../config/constants';
import { diagnoseNetworkError, recordTiming } from './connection';

// Kept in memory only, for safety against XSS. The refresh token is an httpOnly cookie.
let accessToken = null;
// Uses the token's lifetime, so a wrong device clock does not matter.
let accessExpiresAt = null;
let onSessionExpired = () => {};

function localExpiry(token) {
  try {
    const { iat, exp } = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return Number.isFinite(iat) && Number.isFinite(exp) ? Date.now() + (exp - iat) * 1000 : null;
  } catch {
    return null;
  }
}

export const tokenStore = {
  get: () => accessToken,
  set: (token) => {
    accessToken = token;
    accessExpiresAt = token ? localExpiry(token) : null;
  },
  clear: () => {
    accessToken = null;
    accessExpiresAt = null;
  },
};

export const setSessionExpiredHandler = (handler) => {
  onSessionExpired = handler;
};

export const http = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 30_000,
  headers: { 'Content-Type': 'application/json' },
});

const AUTH_ENDPOINTS = ['/auth/login', '/auth/refresh', '/auth/logout'];
const isAuthEndpoint = (url) => AUTH_ENDPOINTS.some((p) => url?.includes(p));
// Endpoints that need no session.
const isPublicEndpoint = (url) => isAuthEndpoint(url) || url?.includes('/public/site');

/** Refresh the token this long before it expires. */
const EXPIRY_MARGIN_MS = 30_000;

http.interceptors.request.use(async (config) => {
  // Wait for the session to be restored.
  if (!accessToken && refreshPromise && !isPublicEndpoint(config.url)) {
    await refreshPromise.catch(() => {});
  }
  // About to expire: refresh first. If that fails, the 401 handling below takes over.
  if (accessToken && accessExpiresAt && accessExpiresAt - Date.now() < EXPIRY_MARGIN_MS && !isPublicEndpoint(config.url)) {
    await refreshSession().catch(() => {});
  }
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  // Set last, so waiting for the session is not counted.
  config.sentAt = performance.now();
  return config;
});

/** Feeds the slow-connection check. */
const timeResponse = (response) => {
  if (response?.config?.sentAt) recordTiming(performance.now() - response.config.sentAt, response.headers);
};

/** Only a 401 ends the session, not timeouts or server errors. */
export const isSessionRejected = (error) => error?.response?.status === 401;

// Requests that get a 401 together share one refresh.
let refreshPromise = null;

// Restoring gets longer, because a sleeping server takes time to wake up.
const REFRESH_TIMEOUT_MS = 15_000;
const RESTORE_TIMEOUT_MS = 45_000;

// Tabs share the refresh cookie, so only one may refresh at a time.
const oneTabAtATime = (run) => (navigator.locks?.request ? navigator.locks.request('ab-admin.session-refresh', run) : run());

const postRefresh = (timeout) =>
  oneTabAtATime(() => axios.post(`${API_BASE_URL}/auth/refresh`, null, { withCredentials: true, timeout }));

/** Server waking up, or a dropped connection. */
const isFastFailure = (error) => [502, 503, 504].includes(error?.response?.status) || error?.code === 'ERR_NETWORK';

/** Restore on page load: longer timeout and one retry. */
const restoreSession = () =>
  postRefresh(RESTORE_TIMEOUT_MS).catch((error) => {
    if (!isFastFailure(error)) throw error;
    return new Promise((resolve) => { setTimeout(resolve, 2000); }).then(() => postRefresh(RESTORE_TIMEOUT_MS));
  });

function refreshSession(restore = false) {
  if (!refreshPromise) {
    // The app waits for this call, so it needs its own timeout.
    refreshPromise = (restore ? restoreSession() : postRefresh(REFRESH_TIMEOUT_MS))
      .then(({ data }) => {
        tokenStore.set(data.data.accessToken);
        return data.data;
      })
      // Find out if the internet or the server is at fault.
      .catch((error) => diagnoseNetworkError(error).then(() => Promise.reject(error)))
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

// Started in main.jsx before React renders.
let startupRefresh = null;

export function beginSessionRestore() {
  startupRefresh ??= refreshSession(true);
  // Avoids an "unhandled rejection" warning.
  startupRefresh.catch(() => {});
}

/** Returns the early restore first, then a new refresh on each retry. */
export function takeSessionRestore() {
  const early = startupRefresh;
  startupRefresh = null;
  return early ?? refreshSession(true);
}

http.interceptors.response.use(
  (response) => {
    timeResponse(response);
    return response;
  },
  async (error) => {
    timeResponse(error.response);
    const original = error.config;
    const status = error.response?.status;
    if (status === 401 && original && !original._retry && !isAuthEndpoint(original.url)) {
      original._retry = true;
      try {
        await refreshSession();
        return http(original);
      } catch (refreshError) {
        if (isSessionRejected(refreshError)) {
          tokenStore.clear();
          onSessionExpired();
        }
        // Only this request fails; the session is kept.
        return Promise.reject(refreshError);
      }
    }
    // Find out if the internet or the server is at fault.
    await diagnoseNetworkError(error);
    return Promise.reject(error);
  },
);

/** Returns the response body: { success, message, data, meta }. */
export const unwrap = (promise) => promise.then(({ data }) => data);
