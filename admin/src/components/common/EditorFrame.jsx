import { useState } from 'react';
import { Box, Button, Card, LinearProgress } from '@mui/material';
import { Trash2 } from 'lucide-react';
import { cardPadding } from '../../theme/theme';
import { ConfirmDialog } from './ConfirmDialog';
import { FormActionBar, preventEnterSubmit } from './FormActionBar';
import { PageHeader } from './PageHeader';
import { SectionHeader } from './SectionHeader';
import { UnsavedChangesDialog } from './UnsavedChangesDialog';

export function EditorCard({ title, subtitle, action, children }) {
  return (
    <Card sx={{ p: cardPadding, overflow: 'visible' }}>
      {title && <SectionHeader title={title} subtitle={subtitle} action={action} />}
      <Box sx={{ display: 'grid', gap: 2 }}>{children}</Box>
    </Card>
  );
}

/**
 * Layout of every add / edit page. `progress`: upload progress (0 to 100) or null.
 * `reading`: a picture is being resized, so saving waits.
 */
export function EditorFrame({ title, breadcrumbs, main, side, onSubmit, dirty, saving, reading = false, progress, saveLabel, backTo, remove }) {
  const [confirming, setConfirming] = useState(false);
  const message = saving ? (progress !== null && progress < 100 ? `Uploading ${progress}%` : 'Saving…') : reading ? 'Preparing image…' : 'You have unsaved changes.';
  // The save bar appears only once something has changed.
  const showBar = dirty || saving || reading;
  return (
    <Box component="form" noValidate onSubmit={onSubmit} onKeyDown={preventEnterSubmit}>
      <PageHeader
        title={title}
        breadcrumbs={breadcrumbs}
        actions={remove && <Button color="error" variant="outlined" startIcon={<Trash2 size={18} />} onClick={() => setConfirming(true)}>Delete</Button>}
      />
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: 'minmax(0,1fr)', lg: 'minmax(0,2fr) minmax(0,1fr)' }, alignItems: 'start' }}>
        <Box sx={{ display: 'grid', gap: 2 }}>{main}</Box>
        <Box sx={{ display: 'grid', gap: 2 }}>{side}</Box>
      </Box>
      {showBar && <FormActionBar message={message} saving={saving} disabled={!dirty || reading} saveLabel={saveLabel} cancelTo={backTo} />}
      {saving && progress !== null && <LinearProgress variant={progress < 100 ? 'determinate' : 'indeterminate'} value={progress} sx={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 'tooltip' }} />}
      <UnsavedChangesDialog when={dirty && !saving} />
      {remove && (
        <ConfirmDialog
          open={confirming}
          title={remove.title}
          message={remove.message}
          loading={remove.loading}
          onConfirm={remove.onConfirm}
          onClose={() => setConfirming(false)}
        />
      )}
    </Box>
  );
}
