import { Box, Card, Skeleton, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { cardPadding, iconStroke, radius } from '../../theme/theme';

/** Figure with a label. `tone` sets the icon colour. */
export function StatCard({ label, value, helper, icon: Icon, tone = 'primary', loading = false }) {
  return (
    <Card sx={{ p: cardPadding, height: '100%' }}>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 2 }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }} noWrap>
            {label}
          </Typography>
          {loading ? (
            <Skeleton width={120} height={40} />
          ) : (
            <Typography variant="kpi" sx={{ mt: 0.5, overflowWrap: 'anywhere' }}>
              {value}
            </Typography>
          )}
        </Box>
        {Icon && (
          <Box
            sx={(t) => ({
              width: { xs: 44, lg: 40, xl: 44 },
              height: { xs: 44, lg: 40, xl: 44 },
              borderRadius: radius.lg,
              display: 'grid',
              placeItems: 'center',
              flexShrink: 0,
              color: t.palette[tone].main,
              bgcolor: alpha(t.palette[tone].main, 0.1),
            })}
          >
            <Icon size={22} strokeWidth={iconStroke.badge} />
          </Box>
        )}
      </Box>
      {/* Full card width, 2 lines at most. */}
      {helper && (
        <Typography
          variant="caption"
          color="text.secondary"
          title={typeof helper === 'string' ? helper : undefined}
          sx={{
            mt: 0.5,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            lineHeight: 1.4,
          }}
        >
          {loading ? <Skeleton width={90} /> : helper}
        </Typography>
      )}
    </Card>
  );
}

/** Responsive grid: 1 → 2 → 4 columns, or up to 6 with `columns={6}`. */
export function StatGrid({ children, columns = 4 }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gap: { xs: 1.5, sm: 2 },
        gridTemplateColumns: columns === 6
          ? { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)', xl: 'repeat(6, minmax(0, 1fr))' }
          : { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' },
        mb: 2,
      }}
    >
      {children}
    </Box>
  );
}
