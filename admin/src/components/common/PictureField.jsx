import { useSnackbar } from 'notistack';
import { Typography } from '@mui/material';
import { imageUrl } from '../../utils/media';
import { IMAGE_TYPES, prepareImage } from '../../utils/prepareImage';
import { ImagePickerBox } from './ImagePickerBox';

/** Single picture with preview. `reading`: a large photo is being resized. */
export function PictureField({ preview, saved, onPick, reading, onReading, disabled, error }) {
  const { enqueueSnackbar } = useSnackbar();
  const pick = async (file) => {
    onReading(true);
    try {
      onPick(await prepareImage(file));
    } catch (e) {
      enqueueSnackbar(e.message, { variant: 'warning' });
    } finally {
      onReading(false);
    }
  };
  return (
    <div>
      <ImagePickerBox
        src={preview || imageUrl(saved, 480)}
        label="picture"
        accept={IMAGE_TYPES}
        // Checked again after resizing.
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
