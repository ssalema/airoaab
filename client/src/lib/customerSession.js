import { useSyncExternalStore } from 'react';
import { clearDrafts } from './formDraft.js';

/** The BlueAab customer of this tab. Survives a reload and ends when they leave the forms. */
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
    // Storage blocked: the session lasts until a reload.
  }
  listeners.forEach((l) => l());
}

export const customerToken = () => state.token;
export const startSession = (token) => set(token);
export const endSession = () => {
  clearDrafts();
  set('');
};
/** The session expired: ask for the customer's details again. */
export const expireSession = () => set('', true);

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
export const useSession = () => useSyncExternalStore(subscribe, () => state);
