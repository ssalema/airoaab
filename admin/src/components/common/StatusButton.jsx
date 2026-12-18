import { Box, Button, Tooltip } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { useApiMutation } from '../../hooks/useApiMutation';
import { control } from '../../theme/theme';

/** Options of the Status filter. */
export const STATUS_FILTER = [{ value: 'all', label: 'All' }, { value: 'true', label: 'Active' }, { value: 'false', label: 'Inactive' }];

export const statusLabel = (active) => (active ? 'Active' : 'Inactive');

/** Switches an item between active and inactive. `setActive(id, on)` is the API call. */
export function useStatusToggle(setActive) {
  return useApiMutation(({ id, on }) => setActive(id, on), {
    successMessage: ({ name, on }) => `"${name}" is now ${statusLabel(on).toLowerCase()}`,
  });
}

/** Active / Inactive button: a click switches it. Clicks do not reach the row. */
export function StatusButton({ active, name, loading = false, disabled = false, onToggle }) {
  const label = statusLabel(active);
  const next = statusLabel(!active).toLowerCase();
  return (
    <Tooltip title={`Click to make it ${next}`}>
      <Box component="span" sx={{ display: 'inline-flex', flexShrink: 0 }}>
        <Button
          variant="outlined"
          size="small"
          color={active ? 'success' : 'inherit'}
          disabled={disabled}
          loading={loading}
          aria-label={`${label}. Make ${name ? `"${name}"` : 'it'} ${next}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggle(!active);
          }}
          onKeyDown={(e) => e.stopPropagation()}
          sx={{
            minWidth: 96,
            height: control.sm,
            fontWeight: 600,
            ...(active
              ? { bgcolor: (t) => alpha(t.palette.success.main, 0.08), '&:hover': { bgcolor: (t) => alpha(t.palette.success.main, 0.16) } }
              : { color: 'text.secondary', borderColor: 'outline.main', bgcolor: 'surface.subtle', '&:hover': { bgcolor: 'surface.muted', borderColor: 'text.secondary' } }),
          }}
        >
          {label}
        </Button>
      </Box>
    </Tooltip>
  );
}
