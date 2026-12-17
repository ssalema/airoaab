import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router';
import { Box, Card, Tab, Tabs } from '@mui/material';
import { Building2, Hash, ShieldCheck, UserRound } from 'lucide-react';
import { settingsApi } from '../../api/services';
import { queryKeys } from '../../api/queryKeys';
import { getErrorMessage } from '../../utils/errors';
import { PageHeader } from '../../components/common/PageHeader';
import { SettingsFormSkeleton } from '../../components/common/Skeletons';
import { ErrorState } from '../../components/common/TableStates';
import { BusinessSettings } from './BusinessSettings';
import { NumberingSettings } from './NumberingSettings';
import { ProfileSettings } from './ProfileSettings';
import { WarrantySettings } from './WarrantySettings';

/** Loads a tab's data, then shows `content`. */
function Loaded({ queryKey, load, content: Content }) {
  const { data, error, refetch } = useQuery({ queryKey, queryFn: () => load().then((r) => r.data) });
  if (data) return <Content data={data} />;
  if (error) return <Card><ErrorState message={getErrorMessage(error)} onRetry={refetch} /></Card>;
  return <SettingsFormSkeleton />;
}

const TABS = [
  { value: 'business', label: 'Business & branding', icon: Building2, element: <Loaded key="business" queryKey={queryKeys.settings} load={settingsApi.get} content={BusinessSettings} /> },
  { value: 'profile', label: 'Profile & security', icon: UserRound, element: <ProfileSettings /> },
  { value: 'numbers', label: 'Reference numbers', icon: Hash, element: <Loaded key="numbers" queryKey={queryKeys.numbering} load={settingsApi.numbering} content={NumberingSettings} /> },
  { value: 'warranty', label: 'Warranty', icon: ShieldCheck, element: <Loaded key="warranty" queryKey={queryKeys.warranty} load={settingsApi.warranty} content={WarrantySettings} /> },
];

export default function SettingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const current = TABS.find((t) => t.value === searchParams.get('tab')) ?? TABS[0];
  return (
    <>
      <PageHeader title="Settings" subtitle="Business details, your sign-in, reference numbers and warranty periods." />
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mt: { xs: -1, sm: -1.5 }, mb: { xs: 2, sm: 3 } }}>
        <Tabs value={current.value} onChange={(_, tab) => setSearchParams({ tab }, { replace: true })} variant="scrollable" scrollButtons="auto" allowScrollButtonsMobile aria-label="Settings sections">
          {TABS.map(({ value, label, icon: Icon }) => (
            <Tab key={value} value={value} label={label} icon={<Icon size={18} />} iconPosition="start" sx={{ minHeight: 48, fontWeight: 600 }} />
          ))}
        </Tabs>
      </Box>
      {current.element}
    </>
  );
}
