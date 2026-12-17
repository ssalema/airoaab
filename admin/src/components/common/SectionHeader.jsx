import { Box, Typography } from '@mui/material';

export function SectionHeader({ title, subtitle, action, sx }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1.5, flexWrap: 'wrap', mb: 2, ...sx }}>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="subtitle1" component="h2">
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="body2" color="text.secondary">
            {subtitle}
          </Typography>
        )}
      </Box>
      {action && <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexShrink: 0 }}>{action}</Box>}
    </Box>
  );
}
