import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { settingsApi } from '../api/services';
import { queryKeys } from '../api/queryKeys';
import { fileUrl, imageUrl } from '../utils/media';

const DEFAULT_NAME = 'Airoaab Technologies';
/** Last business details seen on this device, so the logo and name show at once. */
const CACHE_KEY = 'ab-admin.site';

function readCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY)) ?? undefined;
  } catch {
    return undefined;
  }
}

export function useSiteSettings() {
  const { data, dataUpdatedAt, isLoading } = useQuery({
    queryKey: queryKeys.site,
    queryFn: () => settingsApi.site().then((r) => r.data),
    staleTime: 5 * 60 * 1000,
    initialData: readCache,
    // Dated 0, so the saved copy is always refreshed on load.
    initialDataUpdatedAt: 0,
  });
  return {
    data,
    dataUpdatedAt,
    isLoading,
    siteName: data?.businessName || DEFAULT_NAME,
    tagline: data?.tagline ?? '',
    logoUrl: data?.logo ? imageUrl(data.logo, 330) : '',
    faviconUrl: fileUrl(data?.favicon),
  };
}

/** Keeps the tab title and icon in step with Settings. Used once, in App. */
export function useDocumentBranding(signedIn) {
  const { data, dataUpdatedAt, siteName, faviconUrl } = useSiteSettings();

  useEffect(() => {
    if (!data || !dataUpdatedAt) return;
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(data));
    } catch {
      // Storage unavailable: the name and logo load with the request instead.
    }
  }, [data, dataUpdatedAt]);

  // Before sign-in the tab says only "Admin", so the page tells a stranger nothing.
  useEffect(() => {
    document.title = signedIn ? `${siteName} - Admin` : 'Admin';
  }, [signedIn, siteName]);

  useEffect(() => {
    document.getElementById('app-favicon').href = faviconUrl || '/favicon.png';
    document.getElementById('app-touch-icon').href = faviconUrl || '/apple-icon.png';
  }, [faviconUrl]);
}
