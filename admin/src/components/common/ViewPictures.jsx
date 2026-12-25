import { useState } from 'react';
import { Box, Typography } from '@mui/material';
import { radius } from '../../theme/theme';
import { imageUrl } from '../../utils/media';
import { ImageGalleryDialog } from './ImageGalleryDialog';

const tile = { position: 'relative', display: 'block', width: '100%', p: 0, cursor: 'zoom-in', borderRadius: radius.md, border: 1, borderColor: 'divider', overflow: 'hidden', bgcolor: 'surface.subtle' };

/** Saved pictures; each opens in a gallery pop-up. The first is marked "Main" when there are several. */
export function ViewPictures({ images, alt, aspectRatio = '4 / 3', single = false }) {
  const [openAt, setOpenAt] = useState(null);
  if (!images.length) return <Typography variant="body2" color="text.secondary">No image added.</Typography>;
  return (
    <>
      <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: single ? '1fr' : 'repeat(auto-fill, minmax(140px, 1fr))' }}>
        {images.map((image, i) => (
          <Box
            key={image.url}
            component="button"
            type="button"
            onClick={() => setOpenAt(i)}
            aria-label={`View image ${i + 1}`}
            sx={{ ...tile, aspectRatio, '&:hover, &:focus-visible': { borderColor: 'primary.main' } }}
          >
            <Box component="img" src={imageUrl(image.url, single ? 480 : 220)} alt={alt ? `${alt} ${images.length > 1 ? i + 1 : ''}`.trim() : ''} loading="lazy" sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />
            {i === 0 && images.length > 1 && (
              <Typography variant="caption" sx={{ position: 'absolute', top: 6, left: 6, px: 0.75, borderRadius: radius.sm, bgcolor: 'primary.main', color: 'common.white', fontWeight: 600 }}>Main</Typography>
            )}
          </Box>
        ))}
      </Box>
      <ImageGalleryDialog open={openAt !== null} images={images} index={openAt ?? 0} title={alt} onClose={() => setOpenAt(null)} />
    </>
  );
}
