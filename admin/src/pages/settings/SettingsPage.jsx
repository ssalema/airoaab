import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router';
import { Card } from '@mui/material';
import { Building2, Hash, Share2, ShieldCheck } from 'lucide-react';
import { settingsApi } from '../../api/services';
import { queryKeys } from '../../api/queryKeys';
import { getErrorMessage } from '../../utils/errors';
import { PageHeader } from '../../components/common/PageHeader';
import { PageTabs } from '../../components/common/PageTabs';
import { SettingsFormSkeleton } from '../../components/common/Skeletons';
import { ErrorState } from '../../components/common/TableStates';
import { BusinessSettings, SocialSettings } from './BusinessSettings';
import { NumberingSettings } from './NumberingSettings';
import { WarrantySettings } from './WarrantySettings';

function Loaded({ queryKey, load, content: Content }) {
  const { data, error, refetch } = useQuery({ queryKey, queryFn: () => load().then((r) => r.data) });
  if (data) return <Content data={data} />;
  if (error) return <Card><ErrorState message={getErrorMessage(error)} onRetry={refetch} /></Card>;
  return <SettingsFormSkeleton />;
}

const TABS = [
  { value: 'business', label: 'Business & branding', icon: Building2, element: <Loaded key="business" queryKey={queryKeys.settings} load={settingsApi.get} content={BusinessSettings} /> },
  { value: 'social', label: 'Social profiles', icon: Share2, element: <Loaded key="social" queryKey={queryKeys.settings} load={settingsApi.get} content={SocialSettings} /> },
  { value: 'numbers', label: 'Reference numbers', icon: Hash, element: <Loaded key="numbers" queryKey={queryKeys.numbering} load={settingsApi.numbering} content={NumberingSettings} /> },
  { value: 'warranty', label: 'Warranty', icon: ShieldCheck, element: <Loaded key="warranty" queryKey={queryKeys.warranty} load={settingsApi.warranty} content={WarrantySettings} /> },
];

export default function SettingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const current = TABS.find((t) => t.value === searchParams.get('tab')) ?? TABS[0];
  return (
    <>
      <PageHeader title="Settings" subtitle="Business details, social profiles, reference numbers and warranty periods." />
      <PageTabs value={current.value} onChange={(tab) => setSearchParams({ tab })} ariaLabel="Settings sections" tabs={TABS} />
      {current.element}
    </>
  );
}
