import { useSyncExternalStore } from 'react';

/**
 * The BlueAab customer of this browser tab. Kept for the tab only, so a shared computer
 * does not stay signed in, and shared by all BlueAab pages, so the mobile number or Customer ID is asked for once.
 */
const KEY = 'airoaab.customer';
const listeners = new Set();

const read = () => {
  try {
    return window.sessionStorage.getItem(KEY) ?? '';
  } catch {
    return '';
  }
};
let state = { token: read(), expired: false };

function set(token, expired = false) {
  state = { token, expired };
  try {
    if (token) window.sessionStorage.setItem(KEY, token);
    else window.sessionStorage.removeItem(KEY);
  } catch {
    // Storage is blocked in this browser: the session lasts until the page is reloaded.
  }
  listeners.forEach((l) => l());
}

export const customerToken = () => state.token;
export const startSession = (token) => set(token);
export const endSession = () => set('');
/** The server no longer accepts the session: the customer is asked for their details again. */
export const expireSession = () => set('', true);

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
export const useSession = () => useSyncExternalStore(subscribe, () => state);
