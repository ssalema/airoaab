import { useState } from 'react';
import { Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Typography, useMediaQuery, useTheme } from '@mui/material';
import { ExternalLink } from 'lucide-react';
import { radius } from '../../theme/theme';
import { fileUrl } from '../../utils/media';
import { DialogCloseButton } from './DialogCloseButton';

/** Shows a PDF or image in the page. `file`: { url, name, mime }. */
export function FilePreviewDialog({ open, file, title, onClose }) {
  const theme = useTheme();
  const phone = useMediaQuery(theme.breakpoints.down('sm'));
  const src = fileUrl(file?.url);
  const isImage = file?.mime?.startsWith('image/');
  const heading = title || file?.name || 'File';

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      fullScreen={phone}
      aria-labelledby="file-preview-title"
      // Fills most of the screen, so the file is easy to read.
      sx={{ '& .MuiDialog-paper': { height: { sm: 'calc(100% - 64px)' } } }}
    >
      <DialogTitle id="file-preview-title" sx={{ pr: 7, overflowWrap: 'anywhere' }}>{heading}</DialogTitle>
      <DialogCloseButton onClose={onClose} />
      <DialogContent sx={{ pt: '0 !important', display: 'flex', flexDirection: 'column' }}>
        <Preview src={src} isImage={isImage} name={heading} />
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

/** Remounts each time the dialog opens, so the loading state starts again. */
function Preview({ src, isImage, name }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  return (
    <Box
      sx={{
        position: 'relative',
        flex: 1,
        minHeight: 320,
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
          This file could not be shown here. Open it in a new tab instead.
        </Typography>
      ) : isImage ? (
        <Box
          component="img"
          src={src}
          alt={name}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          sx={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', display: 'block' }}
        />
      ) : (
        <Box
          component="iframe"
          src={src}
          title={name}
          onLoad={() => setLoaded(true)}
          sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
        />
      )}
    </Box>
  );
}
