import { Box, Button, Card, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router';
import { cardPadding, shadow } from '../../theme/theme';
import { SaveButton } from './SaveButton';

/** `onKeyDown` handler: stops Enter from submitting the form by accident. */
export function preventEnterSubmit(e) {
  // Ignore Enter from dialogs opened by this form.
  if (e.key === 'Enter' && e.target instanceof HTMLInputElement && e.currentTarget.contains(e.target)) e.preventDefault();
}

/** Sticky save bar. Must be inside the <form>. `cancelTo` adds a Cancel link, `onCancel` a Cancel button. */
export function FormActionBar({
  message,
  saveLabel = 'Save changes',
  saving = false,
  disabled = false,
  cancelTo,
  onCancel,
}) {
  return (
    <Card
      role="region"
      aria-label="Save"
      sx={{
        position: 'sticky',
        bottom: { xs: 'calc(12px + var(--safe-bottom))', sm: 16 },
        zIndex: (t) => t.zIndex.appBar - 1,
        mt: 2.5,
        px: cardPadding,
        py: 1.5,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 1.5,
        boxShadow: shadow.floating,
      }}
    >
      <Typography variant="body2" color="text.secondary" component="div" aria-live="polite" sx={{ minWidth: 0 }}>
        {message}
      </Typography>
      <Box sx={{ display: 'flex', gap: 1.5, ml: 'auto', flex: { xs: '1 1 100%', sm: '0 0 auto' }, '& > *': { flex: { xs: 1, sm: 'none' } } }}>
        {cancelTo && (
          <Button color="inherit" disabled={saving} component={RouterLink} to={cancelTo}>
            Cancel
          </Button>
        )}
        {!cancelTo && onCancel && (
          <Button color="inherit" disabled={saving} onClick={onCancel}>
            Cancel
          </Button>
        )}
        <SaveButton label={saveLabel} saving={saving} disabled={disabled} />
      </Box>
    </Card>
  );
}
