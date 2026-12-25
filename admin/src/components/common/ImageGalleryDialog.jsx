import { useEffect, useState } from 'react';
import { Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Typography, useMediaQuery, useTheme } from '@mui/material';
import { ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import { radius } from '../../theme/theme';
import { fileUrl, imageUrl } from '../../utils/media';
import { DialogCloseButton } from './DialogCloseButton';

const navButton = {
  position: 'absolute',
  top: '50%',
  transform: 'translateY(-50%)',
  zIndex: 1,
  bgcolor: 'background.paper',
  border: 1,
  borderColor: 'divider',
  boxShadow: 1,
  '&:hover': { bgcolor: 'background.paper', borderColor: 'primary.main', color: 'primary.main' },
};

/** Shows saved pictures one at a time, with previous / next when there are several. `index` is the one to open on. */
export function ImageGalleryDialog({ open, images, index = 0, title, onClose }) {
  const theme = useTheme();
  const phone = useMediaQuery(theme.breakpoints.down('sm'));
  const [current, setCurrent] = useState(index);
  const count = images.length;
  const many = count > 1;

  useEffect(() => {
    if (open) setCurrent(index);
  }, [open, index]);

  const go = (step) => setCurrent((i) => (i + step + count) % count);

  useEffect(() => {
    if (!open || !many) return undefined;
    const onKey = (e) => {
      if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'ArrowRight') go(1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, many, count]);

  const image = images[current];
  if (!image) return null;
  const src = fileUrl(image.url);
  const heading = title || 'Image';

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      fullScreen={phone}
      aria-labelledby="image-gallery-title"
      sx={{ '& .MuiDialog-paper': { height: { sm: 'calc(100% - 64px)' } } }}
    >
      <DialogTitle id="image-gallery-title" sx={{ pr: 7, overflowWrap: 'anywhere' }}>
        {heading}
        {many && (
          <Typography component="span" variant="body2" color="text.secondary" sx={{ ml: 1, fontWeight: 500 }}>
            {current + 1} of {count}
          </Typography>
        )}
      </DialogTitle>
      <DialogCloseButton onClose={onClose} />
      <DialogContent sx={{ pt: '0 !important', display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        <Box sx={{ position: 'relative', flex: 1, display: 'flex', minHeight: 320 }}>
          <Picture key={src} src={src} alt={many ? `${heading} ${current + 1}` : heading} />
          {many && (
            <>
              <IconButton aria-label="Previous image" onClick={() => go(-1)} sx={{ ...navButton, left: 12 }}>
                <ChevronLeft size={22} />
              </IconButton>
              <IconButton aria-label="Next image" onClick={() => go(1)} sx={{ ...navButton, right: 12 }}>
                <ChevronRight size={22} />
              </IconButton>
            </>
          )}
        </Box>
        {many && (
          <Box sx={{ display: 'flex', gap: 1, overflowX: 'auto', pb: 0.5, justifyContent: { sm: 'center' } }}>
            {images.map((img, i) => (
              <Box
                key={img.url}
                component="button"
                type="button"
                onClick={() => setCurrent(i)}
                aria-label={`Show image ${i + 1}`}
                aria-current={i === current ? 'true' : undefined}
                sx={{
                  position: 'relative',
                  flex: '0 0 auto',
                  width: 64,
                  height: 48,
                  p: 0,
                  cursor: 'pointer',
                  borderRadius: radius.sm,
                  border: 2,
                  borderColor: i === current ? 'primary.main' : 'divider',
                  overflow: 'hidden',
                  bgcolor: 'surface.subtle',
                  opacity: i === current ? 1 : 0.7,
                  transition: 'opacity .15s, border-color .15s',
                  '&:hover, &:focus-visible': { opacity: 1, borderColor: 'primary.main' },
                }}
              >
                <Box component="img" src={imageUrl(img.url, 120)} alt="" loading="lazy" sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />
              </Box>
            ))}
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button
          sx={{ width: { xs: '100%', sm: 'auto' } }}
          variant="contained"
          href={src}
          target="_blank"
          rel="noopener noreferrer"
          startIcon={<ExternalLink size={16} />}
        >
          Open in new tab
        </Button>
      </DialogActions>
    </Dialog>
  );
}

/** Keyed by src, so the loading state starts again for each picture. */
function Picture({ src, alt }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  return (
    <Box
      sx={{
        position: 'relative',
        flex: 1,
        borderRadius: radius.md,
        border: 1,
        borderColor: 'divider',
        bgcolor: 'surface.muted',
        overflow: 'hidden',
        display: 'grid',
        placeItems: 'center',
      }}
    >
      {!loaded && !failed && <CircularProgress size={28} sx={{ position: 'absolute' }} />}
      {failed ? (
        <Typography variant="body2" color="text.secondary" sx={{ p: 3, textAlign: 'center' }}>
          This image could not be shown here. Open it in a new tab instead.
        </Typography>
      ) : (
        <Box
          component="img"
          src={src}
          alt={alt}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
        />
      )}
    </Box>
  );
}
