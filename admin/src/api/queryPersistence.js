import { defaultShouldDehydrateQuery, dehydrate, hydrate } from '@tanstack/react-query';

// Keeps the query cache in sessionStorage, so a reload shows the last data at once.
const STORAGE_KEY = 'ab-admin.queryCache';
const MAX_AGE_MS = 12 * 60 * 60 * 1000;
const SAVE_DELAY_MS = 1000;
// Keep only the latest queries, so saving stays fast.
const MAX_PERSISTED_QUERIES = 30;

// Skip settings (saved elsewhere) and single records, which must always be fresh.
const shouldPersist = (query) =>
  defaultShouldDehydrateQuery(query) && query.queryKey[0] !== 'site' && query.queryKey[1] !== 'detail';

export function clearPersistedQueries() {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage unavailable.
  }
}

/** Loads the saved cache, marked stale so it refetches on use. */
export function restoreQueryCache(queryClient) {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const { build, savedAt, state } = JSON.parse(raw);
    if (build !== __APP_BUILD__ || Date.now() - savedAt > MAX_AGE_MS) {
      clearPersistedQueries();
      return;
    }
    hydrate(queryClient, state);
    queryClient.invalidateQueries({ refetchType: 'none' });
  } catch {
    // Unreadable: start with an empty cache.
    clearPersistedQueries();
  }
}

/** Saves the cache when it changes and when the page is hidden. */
export function persistQueryCache(queryClient) {
  let timer = null;
  const save = () => {
    clearTimeout(timer);
    timer = null;
    try {
      const recent = new Set(
        queryClient
          .getQueryCache()
          .getAll()
          .filter(shouldPersist)
          .sort((a, b) => b.state.dataUpdatedAt - a.state.dataUpdatedAt)
          .slice(0, MAX_PERSISTED_QUERIES)
          .map((q) => q.queryHash),
      );
      const state = dehydrate(queryClient, { shouldDehydrateQuery: (q) => recent.has(q.queryHash) });
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ build: __APP_BUILD__, savedAt: Date.now(), state }));
    } catch {
      // Storage full or blocked: continue without saving.
    }
  };

  queryClient.getQueryCache().subscribe(() => {
    if (!timer) timer = setTimeout(save, SAVE_DELAY_MS);
  });
  window.addEventListener('pagehide', save);
}
