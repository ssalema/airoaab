import { Link as RouterLink } from 'react-router';
import { Box, Button, Card, Divider, Skeleton, Typography } from '@mui/material';
import { ChevronRight } from 'lucide-react';
import { cardPadding, radius } from '../../theme/theme';
import { SectionHeader } from './SectionHeader';

/** Compact list. rows = [{ key, to?, primary, secondary?, end? }]; `viewAll` = { to, label? } adds a link. */
export function ListCard({ title, subtitle, rows, loading, skeletonRows = 5, empty = 'Nothing to show yet', viewAll }) {
  return (
    <Card sx={{ p: cardPadding }}>
      <SectionHeader
        title={title}
        subtitle={subtitle}
        action={viewAll && (
          <Button component={RouterLink} to={viewAll.to} size="small" endIcon={<ChevronRight size={16} />}>{viewAll.label ?? 'View all'}</Button>
        )}
      />
      {loading && Array.from({ length: skeletonRows }, (_, i) => (
        <Box key={i} sx={{ display: 'flex', justifyContent: 'space-between', py: 1.25 }}>
          <Box><Skeleton width={150} /><Skeleton width={90} height={18} /></Box>
          <Skeleton width={70} />
        </Box>
      ))}
      {!loading && !rows.length && <Typography variant="body2" color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>{empty}</Typography>}
      {!loading && rows.map((row, i) => (
        <Box key={row.key}>
          {i > 0 && <Divider />}
          <Box
            component={row.to ? RouterLink : 'div'}
            to={row.to}
            sx={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5, py: 1.1, px: 1, mx: -1,
              borderRadius: radius.md, color: 'inherit', textDecoration: 'none', ...(row.to && { '&:hover': { bgcolor: 'action.hover' } }),
            }}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>{row.primary}</Typography>
              {row.secondary && <Typography variant="caption" color="text.secondary" component="div" noWrap>{row.secondary}</Typography>}
            </Box>
            <Box sx={{ flexShrink: 0, typography: 'body2', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{row.end}</Box>
          </Box>
        </Box>
      ))}
    </Card>
  );
}
