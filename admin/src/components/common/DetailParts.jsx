import { Box, Card, Typography } from '@mui/material';
import { cardPadding } from '../../theme/theme';
import { EMPTY_VALUE } from '../../utils/format';
import { SectionHeader } from './SectionHeader';

/** Label / value pair. */
export function Field({ label, children }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography variant="caption" color="text.secondary" component="div" sx={{ fontWeight: 500 }}>{label}</Typography>
      <Typography variant="body2" component="div" sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{children}</Typography>
    </Box>
  );
}

/** Text with line breaks, in regular weight. */
export const LongText = ({ children }) => <Box component="span" sx={{ whiteSpace: 'pre-wrap', fontWeight: 400 }}>{children || EMPTY_VALUE}</Box>;

const GRID = {
  3: { xs: '1fr 1fr', md: 'repeat(3, 1fr)' },
  2: { xs: '1fr 1fr' },
  1: { xs: '1fr' },
};

/** Card of facts. fields = [[label, value, wide?]]; empty ones are skipped. */
export function Facts({ title, subtitle, action, fields, columns = 3, children }) {
  return (
    <Card sx={{ p: cardPadding }}>
      <SectionHeader title={title} subtitle={subtitle} action={action} />
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: GRID[columns] }}>
        {fields.filter(Boolean).map(([label, value, wide]) => (
          <Box key={label} sx={{ gridColumn: wide ? '1 / -1' : undefined, minWidth: 0 }}>
            <Field label={label}>{value || EMPTY_VALUE}</Field>
          </Box>
        ))}
      </Box>
      {children}
    </Card>
  );
}
