import { createSyncStoragePersister } from '@tanstack/query-sync-storage-persister';
import { defaultShouldDehydrateQuery, QueryClient } from '@tanstack/react-query';

const DAY = 24 * 60 * 60 * 1000;

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Content rarely changes. Each visit still checks it once (main.jsx).
      staleTime: 5 * 60_000,
      refetchOnWindowFocus: false,
      gcTime: DAY,
      // Retry dropped connections, waiting longer each time.
      retry: (count, err) => {
        if (!err.offline && !(err.status >= 500)) return false;
        // No internet: do not retry.
        if (['offline', 'noInternet'].includes(err.networkIssue)) return false;
        // After a timeout, retry once, and only if the connection looks fine.
        if (err.timedOut) return count < 1 && ['timeout', 'serverSlow'].includes(err.networkIssue);
        return count < 2;
      },
      retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 8000),
    },
  },
});

/** Public content is kept in the browser, so repeat visits are fast. */
const persister = createSyncStoragePersister({ storage: window.localStorage, key: 'airoaab.cache' });
export const persistOptions = {
  persister,
  maxAge: DAY,
  buster: 'v2',
  // Never store customer details in the browser.
  dehydrateOptions: { shouldDehydrateQuery: (query) => defaultShouldDehydrateQuery(query) && query.queryKey[0] !== 'customer' },
};
