import { useEffect } from 'react';

/** Downloads the next page early, so a lost connection cannot hide a form's result. */
export function usePreload(load) {
  useEffect(() => {
    // Ignore errors: the page loads again when opened.
    load().catch(() => {});
  }, [load]);
}
