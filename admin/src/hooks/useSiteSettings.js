import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { settingsApi } from '../api/services';
import { queryKeys } from '../api/queryKeys';
import { fileUrl, imageUrl } from '../utils/media';

const DEFAULT_NAME = 'Airoaab Technologies';
/** Saved business details, so the logo and name show at once. */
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
    // Always refresh the saved copy.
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

/** Updates the tab title and icon. Used once, in App. */
export function useDocumentBranding() {
  const { data, dataUpdatedAt, siteName, faviconUrl } = useSiteSettings();

  useEffect(() => {
    if (!data || !dataUpdatedAt) return;
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(data));
    } catch {
      // Storage unavailable.
    }
  }, [data, dataUpdatedAt]);

  // Falls back to the default name until the business name is known.
  useEffect(() => {
    const title = `${siteName} - Admin Panel`;
    document.title = title;
    document.getElementById('app-name')?.setAttribute('content', title);
    document.getElementById('app-ios-name')?.setAttribute('content', title);
  }, [siteName]);

  useEffect(() => {
    document.getElementById('app-favicon').href = faviconUrl || '/favicon.png';
    document.getElementById('app-touch-icon').href = faviconUrl || '/apple-icon.png';
  }, [faviconUrl]);
}
