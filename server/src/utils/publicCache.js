/**
 * In-memory cache of website content. Cleared on every admin change;
 * other server instances catch up within TTL_MS.
 */
const TTL_MS = 60 * 1000;
const MAX_ENTRIES = 200;
const entries = new Map();

/** Returns the cached value or runs `load`. Simultaneous calls share one read. */
export function cached(key, load) {
  const hit = entries.get(key);
  if (hit && hit.expiresAt > Date.now()) return hit.value;

  // Promise.resolve: a Mongoose query runs on every .then(), so it must be turned into one promise first.
  const entry = { value: Promise.resolve(load()), expiresAt: Date.now() + TTL_MS };
  if (entries.size >= MAX_ENTRIES) entries.clear();
  entries.set(key, entry);
  // Do not cache errors.
  entry.value.catch(() => {
    if (entries.get(key) === entry) entries.delete(key);
  });
  return entry.value;
}

/** Also drops reads still in progress. */
export const clearPublicCache = () => entries.clear();
