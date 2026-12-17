// Remembers the signed-in user, so a reload shows the layout at once. Grants no access.
const STORAGE_KEY = 'ab-admin.sessionUser';

export function readSessionHint() {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY)) ?? null;
  } catch {
    return null;
  }
}

export function saveSessionHint(user) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  } catch {
    // Storage unavailable.
  }
}

export function clearSessionHint() {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
  }
}
