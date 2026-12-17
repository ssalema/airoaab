import { useState } from 'react';
import { Box, Card, Typography } from '@mui/material';
import { settingsApi } from '../../api/services';
import { useApiMutation } from '../../hooks/useApiMutation';
import { cardPadding } from '../../theme/theme';
import { fileUrl, imageUrl } from '../../utils/media';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { ImagePickerBox } from '../../components/common/ImagePickerBox';
import { SectionHeader } from '../../components/common/SectionHeader';

const IMAGES = {
  logo: { title: 'Logo', hint: 'Website header, emails and this panel. A transparent PNG about 600 × 200 px works best.', fallback: '/logo.png', height: 150 },
  favicon: { title: 'Favicon', hint: 'Small icon in the browser tab. A square PNG, 96 × 96 px or larger.', fallback: '/favicon.png', height: 130 },
};

function BrandImage({ field, url }) {
  const { title, hint, fallback, height } = IMAGES[field];
  const [progress, setProgress] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const upload = useApiMutation((file) => {
    setProgress(0);
    return settingsApi.setImage(field, file, setProgress);
  });
  const remove = useApiMutation(() => settingsApi.removeImage(field), { onSuccess: () => setConfirming(false) });
  const saved = url && (field === 'logo' ? imageUrl(url, 400) : fileUrl(url));
  return (
    <div>
      <Typography variant="subtitle2" sx={{ mb: 0.75 }}>{title}</Typography>
      <ImagePickerBox
        src={saved || fallback}
        label={title.toLowerCase()}
        accept={['image/png', 'image/jpeg', 'image/webp', 'image/x-icon', 'image/vnd.microsoft.icon']}
        formats="PNG, JPG, WEBP or ICO"
        badge={!url && <Typography variant="caption">Built-in</Typography>}
        progress={upload.isPending ? Math.min(progress, 99) : null}
        disabled={remove.isPending}
        onPick={(file) => upload.mutate(file)}
        onRemove={url ? () => setConfirming(true) : undefined}
        sx={{ height }}
      />
      <Typography variant="caption" color="text.secondary" component="p" sx={{ mt: 0.75, mb: 0 }}>{hint} Up to 2 MB.</Typography>
      <ConfirmDialog
        open={confirming}
        title={`Remove the ${title.toLowerCase()}?`}
        message="The built-in one will be used instead."
        confirmLabel="Remove"
        loading={remove.isPending}
        onConfirm={() => remove.mutate()}
        onClose={() => setConfirming(false)}
      />
    </div>
  );
}

/** Logo and favicon. Each is saved as soon as it is chosen. */
export function BrandingCard({ data }) {
  return (
    <Card sx={{ p: cardPadding, height: '100%' }}>
      <SectionHeader title="Branding" subtitle="Changes here are saved right away." sx={{ mb: 2 }} />
      <Box sx={{ display: 'grid', gap: 2.5 }}>
        <BrandImage field="logo" url={data.logo} />
        <BrandImage field="favicon" url={data.favicon} />
      </Box>
    </Card>
  );
}
