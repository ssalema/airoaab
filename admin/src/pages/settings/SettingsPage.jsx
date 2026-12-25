import { useQuery } from '@tanstack/react-query';
import { Navigate, useSearchParams } from 'react-router';
import { Card } from '@mui/material';
import { Building2, ListOrdered, Share2, UsersRound } from 'lucide-react';
import { employeeApi, settingsApi } from '../../api/services';
import { queryKeys } from '../../api/queryKeys';
import { ROUTES } from '../../config/constants';
import { getErrorMessage } from '../../utils/errors';
import { PageHeader } from '../../components/common/PageHeader';
import { PageTabs } from '../../components/common/PageTabs';
import { SettingsFormSkeleton } from '../../components/common/Skeletons';
import { ErrorState } from '../../components/common/TableStates';
import { BusinessSettings, SocialSettings } from './BusinessSettings';
import { EmployeeSettings } from './EmployeeSettings';
import { NumberingSettings } from './NumberingSettings';

function Loaded({ queryKey, load, content: Content }) {
  const { data, error, refetch } = useQuery({ queryKey, queryFn: () => load().then((r) => r.data) });
  if (data) return <Content data={data} />;
  if (error) return <Card><ErrorState message={getErrorMessage(error)} onRetry={refetch} /></Card>;
  return <SettingsFormSkeleton />;
}

const TABS = [
  { value: 'business', label: 'Business & branding', icon: Building2, element: <Loaded key="business" queryKey={queryKeys.settings} load={settingsApi.get} content={BusinessSettings} /> },
  { value: 'social', label: 'Social profiles', icon: Share2, element: <Loaded key="social" queryKey={queryKeys.settings} load={settingsApi.get} content={SocialSettings} /> },
  { value: 'numbers', label: 'Reference numbers', icon: ListOrdered, element: <Loaded key="numbers" queryKey={queryKeys.numbering} load={settingsApi.numbering} content={NumberingSettings} /> },
  { value: 'employees', label: 'Employees', icon: UsersRound, element: <Loaded key="employees" queryKey={queryKeys.employees} load={employeeApi.list} content={EmployeeSettings} /> },
];

export default function SettingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  // The warranty periods used to be a tab here.
  if (searchParams.get('tab') === 'warranty') return <Navigate to={ROUTES.WARRANTY} replace />;
  const current = TABS.find((t) => t.value === searchParams.get('tab')) ?? TABS[0];
  return (
    <>
      <PageHeader title="Settings" subtitle="Business details, social profiles, reference numbers and employees." />
      <PageTabs value={current.value} onChange={(tab) => setSearchParams({ tab })} ariaLabel="Settings sections" tabs={TABS} />
      {current.element}
    </>
  );
}
