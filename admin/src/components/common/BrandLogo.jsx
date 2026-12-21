import { Box, Skeleton } from '@mui/material';
import { useSiteSettings } from '../../hooks/useSiteSettings';

/** Used until a logo is uploaded in Settings. */
const DEFAULT_LOGO = '/logo.png';

/** zoom > 1 enlarges the logo past its transparent margins; the parent should clip with overflow: hidden. */
export function BrandLogo({ height, zoom = 1 }) {
  const { siteName, logoUrl, isLoading, data } = useSiteSettings();

  // Only the first visit waits; later the cached logo shows at once.
  if (isLoading && !data) {
    return <Skeleton variant="rounded" width={height * 3} height={height} sx={{ maxWidth: '100%' }} />;
  }
  return (
    <Box
      component="img"
      src={logoUrl || DEFAULT_LOGO}
      alt={siteName}
      onError={(e) => {
        // Use the default logo if the uploaded one fails to load.
        if (!e.currentTarget.src.endsWith(DEFAULT_LOGO)) e.currentTarget.src = DEFAULT_LOGO;
      }}
      sx={{ maxHeight: height, maxWidth: '100%', objectFit: 'contain', display: 'block', transform: zoom !== 1 ? `scale(${zoom})` : undefined }}
    />
  );
}
