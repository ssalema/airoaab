import { Box, Card, Skeleton } from '@mui/material';
import { brand, cardPadding, control, fullViewportHeight, onBrand, radius } from '../../theme/theme';
import { SIDEBAR_WIDTH } from '../layout/Sidebar';
import { StatGrid } from './StatCard';

/** Loading placeholders shaped like the pages. */

function Status({ children, sx }) {
  return (
    <Box role="status" aria-live="polite" aria-busy="true" aria-label="Loading" sx={sx}>
      {children}
    </Box>
  );
}

function PageHeaderSkeleton({ breadcrumbs = false, actions = 1, subtitle = true }) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'row' },
        alignItems: { xs: 'stretch', sm: 'flex-end' },
        justifyContent: 'space-between',
        gap: 2,
        mb: { xs: 2, sm: 2.5 },
      }}
    >
      <Box sx={{ minWidth: 0, flex: 1 }}>
        {breadcrumbs && <Skeleton width={140} height={20} sx={{ mb: 0.75 }} />}
        <Skeleton width="min(260px, 70%)" height={40} />
        {subtitle && <Skeleton width="min(380px, 90%)" height={24} sx={{ mt: 0.5 }} />}
      </Box>
      {actions > 0 && (
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          {Array.from({ length: actions }, (_, i) => (
            <Skeleton key={i} variant="rounded" height={control.md} sx={{ width: { xs: '100%', sm: 150 }, borderRadius: radius.md }} />
          ))}
        </Box>
      )}
    </Box>
  );
}

function StatCardSkeleton() {
  return (
    <Card sx={{ p: cardPadding, height: '100%' }}>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 2 }}>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Skeleton width="60%" height={20} />
          <Skeleton width={120} height={40} />
          <Skeleton width={90} height={18} />
        </Box>
        <Skeleton variant="rounded" sx={{ width: { xs: 44, lg: 40, xl: 44 }, height: { xs: 44, lg: 40, xl: 44 }, borderRadius: radius.lg, flexShrink: 0 }} />
      </Box>
    </Card>
  );
}

function StatGridSkeleton({ count }) {
  return (
    <StatGrid columns={count}>
      {Array.from({ length: count }, (_, i) => (
        <StatCardSkeleton key={i} />
      ))}
    </StatGrid>
  );
}

function TableCardSkeleton({ rows = 8, columns }) {
  return (
    <Card>
      <Box sx={{ p: cardPadding, display: 'flex', gap: 1.5, flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center' }}>
        <Skeleton variant="rounded" height={40} sx={{ width: '100%', maxWidth: { sm: 420 }, borderRadius: radius.md }} />
        <Skeleton variant="rounded" width={220} height={40} sx={{ borderRadius: radius.md }} />
      </Box>
      <Box sx={{ borderTop: 1, borderColor: 'divider' }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: `repeat(${columns}, 1fr)`, gap: 3, px: 2, py: 1.5, bgcolor: 'surface.subtle' }}>
          {Array.from({ length: columns }, (_, c) => (
            <Skeleton key={c} width="55%" height={18} />
          ))}
        </Box>
        {Array.from({ length: rows }, (_, r) => (
          <Box
            key={r}
            sx={{ display: 'grid', gridTemplateColumns: `repeat(${columns}, 1fr)`, gap: 3, px: 2, py: 1.5, borderTop: 1, borderColor: 'divider' }}
          >
            {Array.from({ length: columns }, (__, c) => (
              <Skeleton key={c} width={c === 0 ? '60%' : '80%'} height={22} />
            ))}
          </Box>
        ))}
      </Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, flexWrap: 'wrap', px: cardPadding, py: 1.5, borderTop: 1, borderColor: 'divider' }}>
        <Skeleton width={220} height={38} />
        <Box sx={{ display: 'flex', gap: 1 }}>
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} variant="rounded" width={control.sm} height={control.sm} sx={{ borderRadius: radius.md }} />
          ))}
        </Box>
      </Box>
    </Card>
  );
}

function ChartCardSkeleton() {
  return (
    <Card sx={{ p: cardPadding, height: '100%' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1.5, mb: 1.5 }}>
        <Box sx={{ flex: 1 }}>
          <Skeleton width={160} height={26} />
          <Skeleton width={200} height={20} />
        </Box>
        <Skeleton variant="rounded" width={72} height={32} sx={{ borderRadius: radius.md }} />
      </Box>
      <Skeleton variant="rounded" height={300} />
    </Card>
  );
}

function TabsSkeleton({ count }) {
  return (
    <Box sx={{ display: 'flex', gap: 3, overflow: 'hidden', height: 49, alignItems: 'center', borderBottom: 1, borderColor: 'divider', mt: { xs: -1, sm: -1.5 }, mb: 2 }}>
      {Array.from({ length: count }, (_, i) => (
        <Skeleton key={i} width={150} height={22} sx={{ flexShrink: 0 }} />
      ))}
    </Box>
  );
}

/** `fields` are the heights of the form fields. */
export function FormCardSkeleton({ fields, button = false }) {
  return (
    <Card sx={{ p: cardPadding }}>
      <Skeleton width={160} height={28} sx={{ mb: 2 }} />
      <Box sx={{ display: 'grid', gap: 2 }}>
        {fields.map((height, i) => (
          <Skeleton key={i} variant="rounded" height={height} sx={{ borderRadius: radius.md }} />
        ))}
        {button && <Skeleton variant="rounded" height={control.md} sx={{ width: { xs: '100%', sm: 150 }, borderRadius: radius.md }} />}
      </Box>
    </Card>
  );
}

function FactsCardSkeleton({ count }) {
  return (
    <Card sx={{ p: cardPadding }}>
      <Skeleton width={140} height={28} sx={{ mb: 2 }} />
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(3, 1fr)' } }}>
        {Array.from({ length: count }, (_, i) => (
          <Box key={i}>
            <Skeleton width={70} height={18} />
            <Skeleton width="75%" height={22} />
          </Box>
        ))}
      </Box>
    </Card>
  );
}

function RowsCardSkeleton({ rows }) {
  return (
    <Card sx={{ p: cardPadding }}>
      <Skeleton width={150} height={28} sx={{ mb: 2 }} />
      {Array.from({ length: rows }, (_, i) => (
        <Box key={i} sx={{ display: 'flex', justifyContent: 'space-between', py: 1.25 }}>
          <Skeleton width="45%" />
          <Skeleton width={70} />
        </Box>
      ))}
    </Card>
  );
}

const stack = { display: 'grid', gap: 2 };
const twoColumns = { ...stack, gridTemplateColumns: { xs: 'minmax(0,1fr)', lg: 'minmax(0,2fr) minmax(0,1fr)' }, alignItems: 'start' };

export function SettingsFormSkeleton() {
  return (
    <Status sx={{ ...stack, gridTemplateColumns: { xs: 'minmax(0,1fr)', lg: 'minmax(0,1fr) minmax(0,1fr)' }, alignItems: 'start' }}>
      <FormCardSkeleton fields={[40, 40, 40, 40, 96]} button />
      <FormCardSkeleton fields={[150, 130]} button />
    </Status>
  );
}

export function DashboardSkeleton() {
  return (
    <Status>
      <PageHeaderSkeleton actions={0} />
      <StatGridSkeleton count={6} />
      <Box sx={{ display: 'grid', gap: { xs: 1.5, sm: 2 }, gridTemplateColumns: { xs: 'minmax(0,1fr)', lg: 'minmax(0,1.7fr) minmax(0,1fr)' }, mb: 2 }}>
        <ChartCardSkeleton />
        <RowsCardSkeleton rows={5} />
      </Box>
      <RowsCardSkeleton rows={5} />
    </Status>
  );
}

export function ListPageSkeleton() {
  return (
    <Status>
      <PageHeaderSkeleton />
      <TableCardSkeleton columns={5} />
    </Status>
  );
}

export function InboxPageSkeleton() {
  return (
    <Status>
      <PageHeaderSkeleton actions={0} />
      <TabsSkeleton count={5} />
      <TableCardSkeleton columns={7} />
    </Status>
  );
}

export function DetailPageSkeleton() {
  return (
    <Status>
      <PageHeaderSkeleton breadcrumbs />
      <Box sx={twoColumns}>
        <Box sx={stack}>
          <FactsCardSkeleton count={6} />
          <FactsCardSkeleton count={6} />
          <RowsCardSkeleton rows={2} />
        </Box>
        <Box sx={stack}>
          <FormCardSkeleton fields={[40, 96]} button />
          <FormCardSkeleton fields={[64]} button />
          <RowsCardSkeleton rows={3} />
        </Box>
      </Box>
    </Status>
  );
}

/** Product, project or article page. */
export function ViewPageSkeleton() {
  return (
    <Status>
      <PageHeaderSkeleton breadcrumbs actions={2} />
      <Box sx={twoColumns}>
        <Box sx={stack}>
          <FactsCardSkeleton count={3} />
          <RowsCardSkeleton rows={3} />
        </Box>
        <Box sx={stack}>
          <Card sx={{ p: cardPadding }}>
            <Skeleton width={120} height={28} sx={{ mb: 2 }} />
            <Skeleton variant="rounded" sx={{ height: 'auto', aspectRatio: '16 / 10', borderRadius: radius.md }} />
          </Card>
          <FactsCardSkeleton count={2} />
        </Box>
      </Box>
    </Status>
  );
}

export function CustomerPageSkeleton() {
  return (
    <Status>
      <PageHeaderSkeleton breadcrumbs actions={0} />
      <Box sx={stack}>
        <FactsCardSkeleton count={5} />
        {[0, 1, 2].map((i) => (
          <RowsCardSkeleton key={i} rows={2} />
        ))}
      </Box>
    </Status>
  );
}

export function EditorPageSkeleton() {
  return (
    <Status>
      <PageHeaderSkeleton breadcrumbs subtitle={false} />
      <Box sx={twoColumns}>
        <Box sx={stack}>
          <FormCardSkeleton fields={[40, 40, 110]} />
          <FormCardSkeleton fields={[40, 40, 40]} />
        </Box>
        <Box sx={stack}>
          <FormCardSkeleton fields={[200, 40]} />
          <FormCardSkeleton fields={[40, 40]} />
        </Box>
      </Box>
    </Status>
  );
}

export function WarrantyPageSkeleton() {
  return (
    <Status>
      <PageHeaderSkeleton breadcrumbs actions={0} />
      <FormCardSkeleton fields={[40, 40, 40, 40, 40]} />
    </Status>
  );
}

export function SettingsPageSkeleton() {
  return (
    <Status>
      <PageHeaderSkeleton actions={0} />
      <TabsSkeleton count={4} />
      <SettingsFormSkeleton />
    </Status>
  );
}

export function ProfilePageSkeleton() {
  return (
    <Status>
      <PageHeaderSkeleton actions={0} />
      <SettingsFormSkeleton />
    </Status>
  );
}

export function SimplePageSkeleton() {
  return (
    <Status sx={{ minHeight: '60vh', display: 'grid', placeItems: 'center' }}>
      <Box sx={{ display: 'grid', justifyItems: 'center', gap: 1 }}>
        <Skeleton width={140} height={80} />
        <Skeleton width={200} height={36} />
        <Skeleton width={320} height={22} sx={{ maxWidth: '80vw' }} />
        <Skeleton variant="rounded" width={170} height={control.md} sx={{ mt: 2, borderRadius: radius.md }} />
      </Box>
    </Status>
  );
}

const onDark = onBrand.placeholder;

/** Shown while the session is being restored. */
export function AppShellSkeleton() {
  return (
    <Status sx={{ display: 'flex', ...fullViewportHeight, bgcolor: 'background.default' }}>
      <Box sx={{ display: { xs: 'none', lg: 'flex' }, flexDirection: 'column', width: SIDEBAR_WIDTH, flexShrink: 0, bgcolor: brand.dark, px: 2.5, pt: 2.5 }}>
        <Skeleton variant="rounded" height={64} sx={{ bgcolor: onDark, borderRadius: radius.lg, mb: 2.5 }} />
        {Array.from({ length: 13 }, (_, i) => (
          <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 0.5, py: 1.25 }}>
            <Skeleton variant="rounded" width={20} height={20} sx={{ bgcolor: onDark }} />
            <Skeleton width={i % 2 ? 90 : 110} height={20} sx={{ bgcolor: onDark }} />
          </Box>
        ))}
      </Box>
      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <Box sx={{ height: { xs: 60, sm: 64 }, px: { xs: 2, sm: 3, lg: 4 }, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper' }}>
          <Skeleton width={180} height={22} />
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Skeleton variant="circular" width={34} height={34} />
            <Skeleton width={80} height={22} sx={{ display: { xs: 'none', sm: 'block' } }} />
          </Box>
        </Box>
        <Box sx={{ px: { xs: 2, sm: 3, lg: 4 }, py: { xs: 2, sm: 3 }, maxWidth: 1480, mx: 'auto' }}>
          <DashboardSkeleton />
        </Box>
      </Box>
    </Status>
  );
}

/** Shown while checking for an existing session. */
export function LoginSkeleton() {
  return (
    <Status sx={{ ...fullViewportHeight, display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.05fr 1fr' }, bgcolor: 'background.default' }}>
      <Box sx={{ display: { xs: 'none', md: 'flex' }, flexDirection: 'column', justifyContent: 'space-between', p: 6, bgcolor: brand.dark }}>
        <Skeleton variant="rounded" width={240} height={84} sx={{ bgcolor: onDark, borderRadius: radius.lg }} />
        <Box sx={{ maxWidth: 460 }}>
          <Skeleton height={56} sx={{ bgcolor: onDark }} />
          <Skeleton width="70%" height={56} sx={{ bgcolor: onDark, mb: 2 }} />
          <Skeleton width="90%" height={26} sx={{ bgcolor: onDark, mb: 4 }} />
          {[0, 1, 2].map((i) => (
            <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.75 }}>
              <Skeleton variant="rounded" width={36} height={36} sx={{ bgcolor: onDark, borderRadius: radius.md }} />
              <Skeleton width={240} height={24} sx={{ bgcolor: onDark }} />
            </Box>
          ))}
        </Box>
        <Skeleton width={120} height={20} sx={{ bgcolor: onDark }} />
      </Box>
      <Box sx={{ display: 'grid', placeItems: 'center', p: { xs: 2.5, sm: 4 } }}>
        <Box sx={{ width: '100%', maxWidth: 400 }}>
          <Skeleton width={220} height={48} sx={{ mb: 1 }} />
          <Skeleton width={260} height={24} sx={{ mb: 4 }} />
          <Box sx={{ display: 'grid', gap: 2.5 }}>
            <Skeleton variant="rounded" height={56} sx={{ borderRadius: radius.md }} />
            <Skeleton variant="rounded" height={56} sx={{ borderRadius: radius.md }} />
            <Skeleton variant="rounded" height={50} sx={{ borderRadius: radius.md, mt: 0.5 }} />
          </Box>
        </Box>
      </Box>
    </Status>
  );
}
