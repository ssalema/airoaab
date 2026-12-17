import { useEffect, useRef, useState } from 'react';
import { Box, Card, Typography } from '@mui/material';
import { settingsApi } from '../../api/services';
import { useApiMutation } from '../../hooks/useApiMutation';
import { useReportDirty } from '../../hooks/useDirtyForms';
import { cardPadding } from '../../theme/theme';
import { fileUrl, imageUrl } from '../../utils/media';
import { ImagePickerBox } from '../../components/common/ImagePickerBox';
import { SaveButton } from '../../components/common/SaveButton';
import { SectionHeader } from '../../components/common/SectionHeader';

const IMAGES = {
  logo: { title: 'Logo', hint: 'Website header, emails and this panel. A transparent PNG about 600 × 200 px works best.', fallback: '/logo.png', height: 150 },
  favicon: { title: 'Favicon', hint: 'Small icon in the browser tab. A square PNG, 96 × 96 px or larger.', fallback: '/favicon.png', height: 130 },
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
      <Typography variant="subtitle2" sx={{ mb: 0.75 }}>{title}</Typography>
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
      <Typography variant="caption" color="text.secondary" component="p" sx={{ mt: 0.75, mb: 0 }}>{hint} Up to 2 MB.</Typography>
      {change && (
        <Typography variant="caption" color="warning.main" sx={{ display: 'block', fontWeight: 600 }}>
          {change === 'remove' ? `The built-in ${title.toLowerCase()} will be used when you save` : `New ${title.toLowerCase()} will be used when you save`}
        </Typography>
      )}
    </div>
  );
}

/** Logo and favicon. Changes apply on Save. */
export function BrandingCard({ data, onDirty }) {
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
  useReportDirty(onDirty, 'branding', dirty && !save.isPending);

  const change = (field, next) => {
    revoke(changes[field]);
    setChanges({ ...changes, [field]: next });
  };

  return (
    <Card sx={{ p: cardPadding, height: '100%' }}>
      <SectionHeader title="Branding" subtitle="Logo and browser tab icon." />
      <Box
        component="form"
        onSubmit={(e) => {
          e.preventDefault();
          save.mutate();
        }}
        sx={{ display: 'grid', gap: 2 }}
      >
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
        <SaveButton saving={save.isPending} disabled={!dirty} />
      </Box>
    </Card>
  );
}
