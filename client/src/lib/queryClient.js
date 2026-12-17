import { createSyncStoragePersister } from '@tanstack/query-sync-storage-persister';
import { defaultShouldDehydrateQuery, QueryClient } from '@tanstack/react-query';

const DAY = 24 * 60 * 60 * 1000;

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: DAY,
      // Slow or dropped connections: try again, waiting a little longer each time.
      retry: (count, err) => count < 3 && (err.offline || err.status >= 500),
      retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 8000),
    },
  },
});

/** Public content is kept in the browser, so repeat visits show at once and refresh behind the scenes. */
const persister = createSyncStoragePersister({ storage: window.localStorage, key: 'airoaab.cache' });
export const persistOptions = {
  persister,
  maxAge: DAY,
  buster: 'v2',
  // Customer details are never written to the browser's storage.
  dehydrateOptions: { shouldDehydrateQuery: (query) => defaultShouldDehydrateQuery(query) && query.queryKey[0] !== 'customer' },
};
