import { useQuery } from '@tanstack/react-query';
import { Box, Card, Chip, Typography } from '@mui/material';
import { Clock } from 'lucide-react';
import { dashboardApi } from '../../api/services';
import { queryKeys } from '../../api/queryKeys';
import { INBOX, ROUTES } from '../../config/constants';
import { INBOX_ICONS } from '../../config/inboxIcons';
import { appWall } from '../../utils/appTime';
import { getErrorMessage } from '../../utils/errors';
import { formatDateTime, formatNumber, formatRelativeTime } from '../../utils/format';
import { BarChart, ChartCard, ChartLegend } from '../../components/charts/Charts';
import { ListCard } from '../../components/common/ListCard';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard, StatGrid } from '../../components/common/StatCard';
import { ErrorState, RefreshWarning } from '../../components/common/TableStates';

const TYPES = Object.keys(INBOX);
const SERIES = TYPES.map((key) => ({ key, label: INBOX[key].tab, color: `chart.${key}` }));
const CHART_HEIGHT = 260;

/** Link to the item of an activity, if it still exists. */
function activityLink({ entity, entityId, action }) {
  if (!entityId || action.endsWith('.delete')) return undefined;
  if (INBOX[entity]) return ROUTES.inboxRecord(entity, entityId);
  if (entity === 'portfolio') return ROUTES.project(entityId);
  if (entity === 'blog') return ROUTES.post(entityId);
  if (entity === 'testimonial') return ROUTES.testimonial(entityId);
  return undefined;
}

export default function DashboardPage() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: queryKeys.dashboard,
    queryFn: () => dashboardApi.get().then((r) => r.data),
    refetchInterval: 60_000,
    staleTime: 30_000,
  });

  if (isError && !data) {
    return (
      <>
        <PageHeader title="Dashboard" />
        <Card><ErrorState message={getErrorMessage(error)} onRetry={refetch} /></Card>
      </>
    );
  }

  const points = (data?.monthly ?? []).map(({ month, ...counts }) => ({ label: appWall(`${month}-01`).format('MMM YY'), ...counts }));
  const activities = (data?.activities ?? []).map((a) => ({
    key: a._id,
    to: activityLink(a),
    primary: [a.label, a.summary].filter(Boolean).join(' · '),
    secondary: `${formatDateTime(a.createdAt)} · ${a.byName || 'Website'}`,
    end: <Typography variant="caption" color="text.secondary">{formatRelativeTime(a.createdAt)}</Typography>,
  }));

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Submissions from the website and what still needs attention." />

      {isError && <RefreshWarning error={error} onRetry={refetch} sx={{ mb: 2 }} />}
      <StatGrid columns={6}>
        {TYPES.map((type) => (
          <StatCard key={type} label={INBOX[type].short} value={formatNumber(data?.totals[type])} icon={INBOX_ICONS[type]} loading={isLoading} helper="Total received" />
        ))}
        <StatCard label="Pending" value={formatNumber(data?.pending.total)} icon={Clock} tone="warning" loading={isLoading} helper="Not finished yet" />
      </StatGrid>

      <Box sx={{ display: 'grid', gap: { xs: 1.5, sm: 2 }, gridTemplateColumns: { xs: 'minmax(0,1fr)', lg: 'minmax(0,1.7fr) minmax(0,1fr)' }, mb: 2 }}>
        <ChartCard
          title="Submissions by month"
          subtitle="Last 6 months"
          loading={isLoading}
          height={CHART_HEIGHT}
          rows={points}
          columns={[{ key: 'label', label: 'Month' }, ...SERIES.map((s) => ({ key: s.key, label: s.label, format: formatNumber }))]}
          chart={
            <>
              <BarChart title="Submissions by month" points={points} series={SERIES} height={CHART_HEIGHT} />
              <ChartLegend series={SERIES} />
            </>
          }
        />
        <ListCard
          title="Pending by type"
          subtitle="Waiting for action or not finished yet"
          loading={isLoading}
          skeletonRows={5}
          rows={TYPES.map((type) => {
            const count = data?.pending[type] ?? 0;
            return { key: type, to: ROUTES.inboxOpen(type), primary: INBOX[type].tab, end: <Chip size="small" label={formatNumber(count)} color={count ? 'warning' : 'default'} /> };
          })}
        />
      </Box>

      <ListCard title="Recent activity" subtitle="The last 10 submissions and changes" loading={isLoading} rows={activities} empty="Nothing has happened yet" viewAll={{ to: ROUTES.INBOX, label: 'Open inbox' }} />
    </>
  );
}
