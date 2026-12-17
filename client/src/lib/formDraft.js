/**
 * Keeps typed form text in this tab until it is sent, so a reload loses nothing.
 * Files and consent are not kept.
 */
const PREFIX = 'airoaab.draft.';

export function readDraft(key, defaults) {
  try {
    const saved = JSON.parse(window.sessionStorage.getItem(PREFIX + key)) ?? {};
    return Object.fromEntries(Object.entries(defaults).map(([name, value]) => [name, typeof value === 'string' && typeof saved[name] === 'string' ? saved[name] : value]));
  } catch {
    return defaults;
  }
}

export function saveDraft(key, values) {
  try {
    window.sessionStorage.setItem(PREFIX + key, JSON.stringify(Object.fromEntries(Object.entries(values).filter(([, v]) => typeof v === 'string'))));
  } catch {
    // Storage blocked or full: continue without a draft.
  }
}

export function clearDrafts(key = '') {
  try {
    Object.keys(window.sessionStorage).filter((k) => (key ? k === PREFIX + key : k.startsWith(PREFIX))).forEach((k) => window.sessionStorage.removeItem(k));
  } catch {
    // No draft.
  }
}
