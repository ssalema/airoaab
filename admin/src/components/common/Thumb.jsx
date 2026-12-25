import { useState } from 'react';
import { Box, Typography } from '@mui/material';
import { Image as ImageIcon } from 'lucide-react';
import { iconStroke, radius } from '../../theme/theme';
import { imageUrl } from '../../utils/media';

/** Small picture, or an icon if it is missing or fails to load. */
export function Thumb({ url }) {
  const [failed, setFailed] = useState(false);
  return (
    <Box component="span" sx={{ position: 'relative', display: 'grid', placeItems: 'center', width: 56, height: 44, flexShrink: 0, overflow: 'hidden', borderRadius: radius.sm, bgcolor: url && !failed ? 'transparent' : 'surface.muted', color: 'text.secondary' }}>
      {url && !failed ? (
        <Box component="img" src={imageUrl(url, 56)} alt="" loading="lazy" onError={() => setFailed(true)} sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain' }} />
      ) : (
        <ImageIcon size={20} strokeWidth={iconStroke.badge} />
      )}
    </Box>
  );
}

/** First column of product, portfolio and blog lists. */
export function ThumbCell({ url, title, subtitle }) {
  return (
    <Box component="span" sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0, maxWidth: 420 }}>
      <Thumb url={url} />
      <Box component="span" sx={{ minWidth: 0 }}>
        <Typography variant="body2" component="span" noWrap sx={{ display: 'block', fontWeight: 600, color: 'primary.main' }}>{title}</Typography>
        {subtitle && <Typography variant="caption" component="span" color="text.secondary" noWrap sx={{ display: 'block' }}>{subtitle}</Typography>}
      </Box>
    </Box>
  );
}
