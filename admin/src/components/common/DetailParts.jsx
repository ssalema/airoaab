import { Box, Typography } from '@mui/material';
import { InfoTip } from './InfoTip';

/** Label / value pair on an info card. */
export function Field({ label, children, hint }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>{label}</Typography>
        {hint && <InfoTip title={hint} size={14} />}
      </Box>
      <Typography variant="body2" component="div" sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{children}</Typography>
    </Box>
  );
}
