import { useEffect, useRef, useState } from 'react';
import { Box, Card, Tooltip, Typography } from '@mui/material';
import { Info } from 'lucide-react';
import { settingsApi } from '../../api/services';
import { useApiMutation } from '../../hooks/useApiMutation';
import { useSaveBarForm } from '../../hooks/useSaveBar';
import { cardPadding } from '../../theme/theme';
import { fileUrl, imageUrl } from '../../utils/media';
import { ImagePickerBox } from '../../components/common/ImagePickerBox';
import { SectionHeader } from '../../components/common/SectionHeader';

const IMAGES = {
  favicon: { title: 'Favicon', hint: 'Small icon in the browser tab. A square PNG, 96 × 96 px or larger. Up to 2 MB.', fallback: '/favicon.png', height: 130 },
  logo: { title: 'Logo', hint: 'Website header, emails and this panel. A transparent PNG about 600 × 200 px works best. Up to 2 MB.', fallback: '/logo.png', height: 150 },
};
const revoke = (change) => change?.preview && URL.revokeObjectURL(change.preview);

/** `change`: undefined | { file, preview } | 'remove' */
function BrandImage({ field, url, change, progress, disabled, onChange }) {
  const { title, hint, fallback, height } = IMAGES[field];
  const saved = change === 'remove' ? '' : url && (field === 'logo' ? imageUrl(url, 400) : fileUrl(url));
  const custom = change?.preview || saved;
  const removable = change?.file || (url && change !== 'remove');
  return (
    <div>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 0.75 }}>
        <Typography variant="subtitle2">{title}</Typography>
        <Tooltip title={hint} placement="top" describeChild>
          <Box component="span" tabIndex={0} aria-label={`About the ${title.toLowerCase()}`} sx={{ display: 'inline-flex', color: 'text.secondary', cursor: 'help', borderRadius: '50%', '&:focus-visible': { outline: 2, outlineColor: 'primary.main', outlineOffset: 2 } }}>
            <Info size={16} />
          </Box>
        </Tooltip>
      </Box>
      <ImagePickerBox
        src={custom || fallback}
        label={title.toLowerCase()}
        accept={['image/png', 'image/jpeg', 'image/webp', 'image/x-icon', 'image/vnd.microsoft.icon']}
        formats="PNG, JPG, WEBP or ICO"
        badge={!custom && <Typography variant="caption">Built-in</Typography>}
        progress={progress}
        disabled={disabled}
        onPick={(file) => onChange({ file, preview: URL.createObjectURL(file) })}
        onRemove={removable ? () => onChange(change?.file ? undefined : 'remove') : undefined}
        sx={{ height }}
      />
      {change && (
        <Typography variant="caption" color="warning.main" sx={{ display: 'block', fontWeight: 600, mt: 0.75 }}>
          {change === 'remove' ? `The built-in ${title.toLowerCase()} will be used when you save` : `New ${title.toLowerCase()} will be used when you save`}
        </Typography>
      )}
    </div>
  );
}

/** Favicon and logo. Changes apply from the page's save bar. */
export function BrandingCard({ data, bar }) {
  const [changes, setChanges] = useState({});
  // Current upload: { field, progress }
  const [upload, setUpload] = useState(null);
  const latest = useRef(changes);
  latest.current = changes;
  useEffect(() => () => Object.values(latest.current).forEach(revoke), []);

  const save = useApiMutation(
    async () => {
      for (const field of Object.keys(IMAGES)) {
        const change = changes[field];
        if (change === 'remove') await settingsApi.removeImage(field);
        else if (change) {
          setUpload({ field, progress: 0 });
          await settingsApi.setImage(field, change.file, (progress) => setUpload({ field, progress }));
        }
      }
    },
    {
      successMessage: 'Branding saved',
      onSuccess: () => {
        Object.values(changes).forEach(revoke);
        setChanges({});
      },
    },
  );
  const dirty = Object.values(changes).some(Boolean);
  useSaveBarForm(bar, 'branding', {
    dirty,
    saving: save.isPending,
    // Errors are already shown by useApiMutation.
    save: () => save.mutateAsync().catch(() => {}),
    cancel: () => {
      Object.values(changes).forEach(revoke);
      setChanges({});
    },
  });

  const change = (field, next) => {
    revoke(changes[field]);
    setChanges({ ...changes, [field]: next });
  };

  return (
    <Card sx={{ p: cardPadding, height: '100%' }}>
      <SectionHeader title="Branding" />
      <Box sx={{ display: 'grid', gap: 2 }}>
        {Object.keys(IMAGES).map((field) => (
          <BrandImage
            key={field}
            field={field}
            url={data[field]}
            change={changes[field]}
            progress={save.isPending && upload?.field === field && changes[field]?.file ? Math.min(upload.progress, 99) : null}
            disabled={save.isPending}
            onChange={(next) => change(field, next)}
          />
        ))}
      </Box>
    </Card>
  );
}
