import { useState } from 'react';
import { useSnackbar } from 'notistack';
import { Typography } from '@mui/material';
import { imageUrl } from '../../utils/media';
import { IMAGE_TYPES, prepareImage } from '../../utils/prepareImage';
import { ImagePickerBox } from './ImagePickerBox';

/** One picture: preview, replace, and large photos made smaller before upload. */
export function PictureField({ preview, saved, onPick, disabled, error }) {
  const { enqueueSnackbar } = useSnackbar();
  const [reading, setReading] = useState(false);
  const pick = async (file) => {
    setReading(true);
    try {
      onPick(await prepareImage(file));
    } catch (e) {
      enqueueSnackbar(e.message, { variant: 'warning' });
    } finally {
      setReading(false);
    }
  };
  return (
    <div>
      <ImagePickerBox
        src={preview || imageUrl(saved, 480)}
        label="picture"
        accept={IMAGE_TYPES}
        // Checked again after the picture is made smaller.
        maxSize={40 * 1024 * 1024}
        disabled={disabled || reading}
        onPick={pick}
        sx={{ height: 'auto', aspectRatio: '16 / 10', ...(error && { borderColor: 'error.main' }) }}
      />
      <Typography variant="caption" color={error ? 'error' : 'text.secondary'} sx={{ mt: 0.75, display: 'block' }}>
        {error?.message ?? 'PNG, JPG or WEBP. Large photos are made smaller automatically.'}
      </Typography>
    </div>
  );
}
