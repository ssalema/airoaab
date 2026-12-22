import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Stack, Typography, useMediaQuery, useTheme } from '@mui/material';
import { ExternalLink, Minimize2, ZoomIn, ZoomOut } from 'lucide-react';
import { radius } from '../../theme/theme';
import { fileUrl } from '../../utils/media';
import { ActionIconButton } from './ActionIconButton';
import { DialogCloseButton } from './DialogCloseButton';

const MIN_ZOOM = 1;
const MAX_ZOOM = 5;
const ZOOM_STEP = 1.25;
const clampZoom = (z) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(z * 100) / 100));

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

const FETCH_ERRORS = {
  404: 'This file is no longer in storage. It may have been deleted.',
  410: 'This link has expired. Close this window and reopen the record.',
};

/**
 * Downloads a PDF first, so a missing or expired file shows a clear message
 * instead of the storage service's error, and shows it from a blob: address
 * (the page's security policy allows blob: frames only).
 */
function useFileBlob(src, enabled) {
  const [state, setState] = useState({ url: '', error: '' });
  useEffect(() => {
    if (!enabled || !src) return undefined;
    const controller = new AbortController();
    let objectUrl = '';
    setState({ url: '', error: '' });
    fetch(src, { signal: controller.signal, cache: 'no-store', credentials: 'omit' })
      .then(async (res) => {
        if (!res.ok) throw new Error(FETCH_ERRORS[res.status] ?? 'This file could not be shown here. Open it in a new tab instead.');
        const data = await res.blob();
        // Some storage replies use a generic type; the browser needs application/pdf to show it.
        const type = data.type && data.type !== 'application/octet-stream' ? data.type : 'application/pdf';
        objectUrl = URL.createObjectURL(new Blob([data], { type }));
        setState({ url: objectUrl, error: '' });
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setState({ url: '', error: err instanceof TypeError ? 'The file could not be downloaded. Check the connection and try again.' : err.message });
      });
    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [src, enabled]);
  return state;
}

/** Remounts each time the dialog opens, so the loading state starts again. */
function Preview({ src, isImage, name }) {
  const [loaded, setLoaded] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const pdf = useFileBlob(src, !isImage);
  const failed = isImage ? imageFailed : Boolean(pdf.error);
  const message = isImage ? 'This file could not be shown here. Open it in a new tab instead.' : pdf.error;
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
          {message}
        </Typography>
      ) : isImage ? (
        <ZoomableImage src={src} alt={name} loaded={loaded} onLoad={() => setLoaded(true)} onError={() => setImageFailed(true)} />
      ) : (
        pdf.url && <Box
          component="iframe"
          src={pdf.url}
          title={name}
          onLoad={() => setLoaded(true)}
          sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
        />
      )}
    </Box>
  );
}

/**
 * A picture that starts fitted to the box and can be zoomed up to 5×.
 * Zoom: the + / − buttons, Ctrl + mouse wheel or a trackpad pinch, double-click, or the + / − / 0 keys.
 * Once zoomed, drag (or scroll) to move around.
 */
function ZoomableImage({ src, alt, loaded, onLoad, onError }) {
  const viewportRef = useRef(null);
  const [zoom, setZoom] = useState(1);
  const [natural, setNatural] = useState(null); // { w, h } of the picture file
  const [box, setBox] = useState(null); // { w, h } of the visible area
  const pending = useRef(null); // where to scroll after a zoom, so the anchor point stays put
  const drag = useRef(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return undefined;
    const measure = () => setBox({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const fit = natural && box ? Math.min(box.w / natural.w, box.h / natural.h) : 0;
  const size = fit ? { w: natural.w * fit * zoom, h: natural.h * fit * zoom } : null;

  /** Zooms to `next`, keeping the point at (x, y) in the visible area (default: its centre) still. */
  const zoomTo = useCallback(
    (next, x, y) => {
      const el = viewportRef.current;
      const target = clampZoom(next);
      if (!el || !size || target === zoom) return;
      const ax = x ?? el.clientWidth / 2;
      const ay = y ?? el.clientHeight / 2;
      const offX = Math.max(0, (el.clientWidth - size.w) / 2);
      const offY = Math.max(0, (el.clientHeight - size.h) / 2);
      pending.current = {
        rx: (el.scrollLeft + ax - offX) / size.w,
        ry: (el.scrollTop + ay - offY) / size.h,
        ax,
        ay,
      };
      setZoom(target);
    },
    [size, zoom],
  );

  useLayoutEffect(() => {
    const el = viewportRef.current;
    const p = pending.current;
    if (!el || !p || !size) return;
    pending.current = null;
    const offX = Math.max(0, (el.clientWidth - size.w) / 2);
    const offY = Math.max(0, (el.clientHeight - size.h) / 2);
    el.scrollLeft = p.rx * size.w + offX - p.ax;
    el.scrollTop = p.ry * size.h + offY - p.ay;
  }, [zoom, size]);

  // Ctrl + wheel and trackpad pinch. Added by hand: React's wheel listener cannot call preventDefault.
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return undefined;
    const onWheel = (e) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      zoomTo(zoom * (e.deltaY < 0 ? ZOOM_STEP : 1 / ZOOM_STEP), e.clientX - rect.left, e.clientY - rect.top);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [zoom, zoomTo]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input, textarea, [contenteditable="true"]')) return;
      if (e.key === '+' || e.key === '=') zoomTo(zoom * ZOOM_STEP);
      else if (e.key === '-' || e.key === '_') zoomTo(zoom / ZOOM_STEP);
      else if (e.key === '0') zoomTo(1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoom, zoomTo]);

  const zoomed = zoom > 1;

  const onPointerDown = (e) => {
    // Touch screens pan by scrolling natively.
    if (!zoomed || e.pointerType === 'touch' || e.button !== 0) return;
    const el = viewportRef.current;
    drag.current = { x: e.clientX, y: e.clientY, left: el.scrollLeft, top: el.scrollTop };
    el.setPointerCapture(e.pointerId);
    setDragging(true);
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const el = viewportRef.current;
    el.scrollLeft = d.left - (e.clientX - d.x);
    el.scrollTop = d.top - (e.clientY - d.y);
  };
  const endDrag = () => {
    drag.current = null;
    setDragging(false);
  };

  const onDoubleClick = (e) => {
    const rect = viewportRef.current.getBoundingClientRect();
    zoomTo(zoomed ? 1 : 2, e.clientX - rect.left, e.clientY - rect.top);
  };

  return (
    <>
      <Box
        ref={viewportRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDoubleClick={onDoubleClick}
        sx={{
          position: 'absolute',
          inset: 0,
          overflow: zoomed ? 'auto' : 'hidden',
          cursor: zoomed ? (dragging ? 'grabbing' : 'grab') : 'zoom-in',
          userSelect: 'none',
        }}
      >
        <Box
          sx={{
            display: 'grid',
            placeItems: 'center',
            width: size ? Math.max(size.w, box.w) : '100%',
            height: size ? Math.max(size.h, box.h) : '100%',
          }}
        >
          <Box
            component="img"
            src={src}
            alt={alt}
            draggable={false}
            onLoad={(e) => {
              setNatural({ w: e.currentTarget.naturalWidth || 1, h: e.currentTarget.naturalHeight || 1 });
              onLoad();
            }}
            onError={onError}
            sx={{
              display: 'block',
              maxWidth: 'none',
              objectFit: 'contain',
              // Until the picture's size is known, fit it to the box the plain way.
              ...(size ? { width: size.w, height: size.h } : { width: '100%', height: '100%' }),
            }}
          />
        </Box>
      </Box>

      {loaded && size && (
        <Stack
          direction="row"
          spacing={0.5}
          sx={{
            position: 'absolute',
            bottom: 12,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 1,
            alignItems: 'center',
            p: 0.5,
            bgcolor: 'background.paper',
            border: 1,
            borderColor: 'divider',
            borderRadius: radius.lg,
            boxShadow: 1,
          }}
        >
          <ActionIconButton title="Zoom out" disabled={zoom <= MIN_ZOOM} onClick={() => zoomTo(zoom / ZOOM_STEP)}>
            <ZoomOut size={16} />
          </ActionIconButton>
          <Typography
            variant="body2"
            aria-live="polite"
            sx={{ minWidth: 48, textAlign: 'center', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}
          >
            {Math.round(zoom * 100)}%
          </Typography>
          <ActionIconButton title="Zoom in" disabled={zoom >= MAX_ZOOM} onClick={() => zoomTo(zoom * ZOOM_STEP)}>
            <ZoomIn size={16} />
          </ActionIconButton>
          <ActionIconButton title="Fit to screen" disabled={!zoomed} onClick={() => zoomTo(1)}>
            <Minimize2 size={16} />
          </ActionIconButton>
        </Stack>
      )}
    </>
  );
}
