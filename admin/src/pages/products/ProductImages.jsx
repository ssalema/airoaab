import { useRef, useState } from 'react';
import { useSnackbar } from 'notistack';
import { Box, CircularProgress, IconButton, Tooltip, Typography } from '@mui/material';
import { ArrowLeft, ArrowRight, ImagePlus, ImageUp, Trash2 } from 'lucide-react';
import { MAX_PRODUCT_IMAGES } from '../../config/constants';
import { iconStroke, onBrand, radius } from '../../theme/theme';
import { imageUrl } from '../../utils/media';
import { IMAGE_TYPES, prepareImage } from '../../utils/prepareImage';

const tile = { position: 'relative', aspectRatio: '4 / 3', borderRadius: radius.md, border: 1, borderColor: 'divider', overflow: 'hidden', bgcolor: 'surface.subtle' };

/**
 * value = [{ key, url, publicId?, file? }]; `file` means not uploaded yet.
 * The first picture is shown on the website card.
 */
export function ProductImages({ value, onChange, reading, onReading, disabled, error }) {
  const input = useRef(null);
  const swapInput = useRef(null);
  // Key of the picture being replaced, so its tile can show progress.
  const swapKey = useRef(null);
  const [swapping, setSwapping] = useState(null);
  // The list can change while new pictures are read, so use the latest one.
  const latest = useRef(value);
  latest.current = value;
  const { enqueueSnackbar } = useSnackbar();
  const room = MAX_PRODUCT_IMAGES - value.length;

  const add = async (files) => {
    if (files.length > room) enqueueSnackbar(`A product can have up to ${MAX_PRODUCT_IMAGES} images`, { variant: 'warning' });
    onReading(true);
    const added = [];
    for (const file of files.slice(0, room)) {
      try {
        const ready = await prepareImage(file);
        const url = URL.createObjectURL(ready);
        added.push({ key: url, url, file: ready });
      } catch (e) {
        enqueueSnackbar(e.message, { variant: 'warning' });
      }
    }
    onReading(false);
    if (added.length) onChange([...latest.current, ...added]);
  };

  const startReplace = (key) => {
    swapKey.current = key;
    swapInput.current?.click();
  };

  // Puts the new picture in the same place, so the order (and Main) stays.
  const replace = async (file) => {
    const key = swapKey.current;
    swapKey.current = null;
    if (!key) return;
    setSwapping(key);
    onReading(true);
    try {
      const ready = await prepareImage(file);
      const url = URL.createObjectURL(ready);
      const list = latest.current;
      if (list.some((v) => v.key === key)) {
        onChange(list.map((v) => (v.key === key ? { key: url, url, file: ready } : v)));
      } else {
        URL.revokeObjectURL(url);
      }
    } catch (e) {
      enqueueSnackbar(e.message, { variant: 'warning' });
    } finally {
      setSwapping(null);
      onReading(false);
    }
  };

  const move = (index, step) => {
    const next = [...value];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    onChange(next);
  };

  return (
    <>
      <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))' }}>
        {value.map((image, i) => (
          <Box key={image.key} sx={{ ...tile, display: 'flex', flexDirection: 'column' }}>
            <Box component="img" src={image.file ? image.url : imageUrl(image.url, 220)} alt={`Image ${i + 1}`} sx={{ width: '100%', flex: 1, minHeight: 0, objectFit: 'contain', display: 'block' }} />
            {i === 0 && (
              <Typography variant="caption" sx={{ position: 'absolute', top: 6, left: 6, px: 0.75, borderRadius: radius.sm, bgcolor: 'primary.main', color: 'common.white', fontWeight: 600 }}>Main</Typography>
            )}
            {swapping === image.key && (
              <Box sx={{ position: 'absolute', inset: 0, display: 'grid', placeContent: 'center', bgcolor: 'overlay.toolbar' }}>
                <CircularProgress size={22} sx={{ color: 'common.white' }} />
              </Box>
            )}
            <Box sx={{ position: 'relative', flexShrink: 0, display: 'flex', justifyContent: 'center', bgcolor: 'overlay.toolbar' }}>
              {[
                { label: 'Move earlier', Icon: ArrowLeft, run: () => move(i, -1), off: i === 0 },
                { label: 'Replace', Icon: ImageUp, run: () => startReplace(image.key), off: reading },
                { label: 'Remove', Icon: Trash2, run: () => onChange(value.filter((v) => v !== image)) },
                { label: 'Move later', Icon: ArrowRight, run: () => move(i, 1), off: i === value.length - 1 },
              ].map(({ label, Icon, run, off }) => (
                <Tooltip key={label} title={label}>
                  <span>
                    <IconButton size="small" aria-label={`${label}: image ${i + 1}`} disabled={disabled || off} onClick={run} sx={{ color: 'common.white', '&.Mui-disabled': { color: onBrand.textSubtle } }}>
                      <Icon size={16} />
                    </IconButton>
                  </span>
                </Tooltip>
              ))}
            </Box>
          </Box>
        ))}
        {room > 0 && (
          <Box
            component="button"
            type="button"
            disabled={disabled || reading}
            onClick={() => input.current?.click()}
            sx={{ ...tile, borderStyle: 'dashed', borderColor: 'outline.main', display: 'grid', placeContent: 'center', justifyItems: 'center', gap: 0.5, font: 'inherit', color: 'text.secondary', cursor: 'pointer', '&:hover, &:focus-visible': { borderColor: 'primary.main', color: 'primary.main' } }}
          >
            {reading ? <CircularProgress size={22} /> : <ImagePlus size={24} strokeWidth={iconStroke.badge} />}
            <Typography variant="caption">Add images</Typography>
          </Box>
        )}
      </Box>
      <input
        ref={input}
        type="file"
        hidden
        multiple
        accept={IMAGE_TYPES.join(',')}
        onChange={(e) => {
          const files = [...e.target.files];
          e.target.value = '';
          if (files.length) add(files);
        }}
      />
      <input
        ref={swapInput}
        type="file"
        hidden
        accept={IMAGE_TYPES.join(',')}
        onChange={(e) => {
          const [file] = e.target.files;
          e.target.value = '';
          if (file) replace(file);
          else swapKey.current = null;
        }}
      />
      <Typography variant="caption" color={error ? 'error' : 'text.secondary'}>
        {error?.message ?? `PNG, JPG or WEBP, up to ${MAX_PRODUCT_IMAGES} images. Large photos are made smaller automatically.`}
      </Typography>
    </>
  );
}
