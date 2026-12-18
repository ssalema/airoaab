import { Box, Typography } from '@mui/material';
import { radius } from '../../theme/theme';
import { fileUrl, imageUrl } from '../../utils/media';

const tile = { position: 'relative', display: 'block', borderRadius: radius.md, border: 1, borderColor: 'divider', overflow: 'hidden', bgcolor: 'surface.subtle' };

/** Saved pictures; each opens full size. The first is marked "Main" when there are several. */
export function ViewPictures({ images, alt, aspectRatio = '4 / 3', single = false }) {
  if (!images.length) return <Typography variant="body2" color="text.secondary">No image added.</Typography>;
  return (
    <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: single ? '1fr' : 'repeat(auto-fill, minmax(140px, 1fr))' }}>
      {images.map((image, i) => (
        <Box
          key={image.url}
          component="a"
          href={fileUrl(image.url)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open image ${i + 1} full size`}
          sx={{ ...tile, aspectRatio, '&:hover, &:focus-visible': { borderColor: 'primary.main' } }}
        >
          <Box component="img" src={imageUrl(image.url, single ? 480 : 220)} alt={alt ? `${alt} ${images.length > 1 ? i + 1 : ''}`.trim() : ''} loading="lazy" sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
          {i === 0 && images.length > 1 && (
            <Typography variant="caption" sx={{ position: 'absolute', top: 6, left: 6, px: 0.75, borderRadius: radius.sm, bgcolor: 'primary.main', color: 'common.white', fontWeight: 600 }}>Main</Typography>
          )}
        </Box>
      ))}
    </Box>
  );
}
