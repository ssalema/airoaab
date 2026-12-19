import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { Alert, AlertTitle, Box, Button } from '@mui/material';
import { Trash2 } from 'lucide-react';
import { inboxApi } from '../../api/services';
import { queryKeys } from '../../api/queryKeys';
import { INBOX, REASON_LABELS, ROUTES } from '../../config/constants';
import { useApiMutation } from '../../hooks/useApiMutation';
import { useDirtyForms } from '../../hooks/useDirtyForms';
import { formatDateTime } from '../../utils/format';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { PageError } from '../../components/common/PageError';
import { PageHeader } from '../../components/common/PageHeader';
import { DetailPageSkeleton } from '../../components/common/Skeletons';
import { StatusChip } from '../../components/common/StatusChip';
import { RefreshWarning } from '../../components/common/TableStates';
import { UnsavedChangesDialog } from '../../components/common/UnsavedChangesDialog';
import { AssigneeCard } from './AssigneeCard';
import { DecisionCard } from './DecisionCard';
import { EmailsCard, HistoryCard, LinkedCard } from './RecordCards';
import { RemarksCard } from './RemarksCard';
import { StatusCard } from './StatusCard';
import { Submission } from './Submission';

const titleOf = (type, r) => r.number ?? (type === 'registrations' ? `${r.modelNumber} · ${r.serialNumber}` : (r.customerId || r.customer?.name || r.name));

export default function InboxRecordPage() {
  const { type, id } = useParams();
  const { tab, single } = INBOX[type];
  const navigate = useNavigate();
  const [deleting, setDeleting] = useState(false);
  const [dirty, onDirty] = useDirtyForms();
  const { data: record, error, refetch } = useQuery({
    queryKey: queryKeys.inboxRecord(type, id),
    queryFn: () => inboxApi.get(type, id).then((r) => r.data),
    staleTime: 15_000,
    // File links expire after 10 minutes. Refresh sooner while an email is being sent.
    refetchInterval: ({ state }) => ([...(state.data?.emails ?? []), ...(state.data?.staffEmails ?? [])].some((e) => ['queued', 'sending'].includes(e.status)) ? 5_000 : 8 * 60_000),
    refetchOnWindowFocus: true,
  });
  const remove = useApiMutation(() => inboxApi.remove(type, id), {
    gone: queryKeys.inboxRecord(type, id),
    onSuccess: () => navigate(ROUTES.inbox(type), { replace: true }),
  });

  const breadcrumbs = [{ label: tab, to: ROUTES.inbox(type) }, { label: record ? titleOf(type, record) : single }];
  if (error && !record) {
    return <PageError title={single} breadcrumbs={breadcrumbs} error={error} onRetry={refetch} backTo={ROUTES.inbox(type)} backLabel={`Back to ${tab.toLowerCase()}`} />;
  }
  if (!record) return <DetailPageSkeleton />;
  const toCustomer = type !== 'enquiries';
  const isUpdate = type === 'updates';

  return (
    <>
      <PageHeader
        title={
          <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
            {titleOf(type, record)} <StatusChip status={record.status} />
          </Box>
        }
        subtitle={`${single} received ${formatDateTime(record.createdAt)}`}
        breadcrumbs={breadcrumbs}
        // Update requests are kept as history.
        actions={!isUpdate && <Button color="error" variant="outlined" startIcon={<Trash2 size={18} />} onClick={() => setDeleting(true)}>Delete</Button>}
      />
      {error && <RefreshWarning error={error} onRetry={refetch} sx={{ mb: 2 }} />}
      {record.statusReason && (
        <Alert severity="error" variant="outlined" sx={{ mb: 2 }}>
          <AlertTitle>{REASON_LABELS[record.status]}</AlertTitle>
          <Box component="span" sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{record.statusReason}</Box>
        </Alert>
      )}
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: 'minmax(0,1fr)', lg: 'minmax(0,2fr) minmax(0,1fr)' }, alignItems: 'start' }}>
        <Box sx={{ display: 'grid', gap: 2 }}>
          <Submission type={type} r={record} />
          {toCustomer && <EmailsCard emails={record.emails} />}
          {record.staffEmails?.length > 0 && <EmailsCard emails={record.staffEmails} title="Emails to employees" recipient="the employee" />}
        </Box>
        <Box sx={{ display: 'grid', gap: 2 }}>
          {isUpdate ? <DecisionCard record={record} onDirty={onDirty} /> : <StatusCard type={type} record={record} onDirty={onDirty} />}
          {record.assignee && <AssigneeCard assignee={record.assignee} />}
          {toCustomer && !isUpdate && <LinkedCard linked={record.linked} />}
          <RemarksCard type={type} record={record} onDirty={onDirty} />
          <HistoryCard record={record} />
        </Box>
      </Box>
      <ConfirmDialog
        open={deleting}
        title={`Delete this ${single.toLowerCase()}?`}
        message={type === 'enquiries' ? 'This message will be deleted for good.' : record.number ? `${record.number} and its files will be deleted for good. The number is never used again.` : `${titleOf(type, record)} and its invoice will be deleted for good. The customer stays.`}
        loading={remove.isPending}
        onConfirm={() => remove.mutate(undefined, { onError: () => setDeleting(false) })}
        onClose={() => setDeleting(false)}
      />
      <UnsavedChangesDialog when={dirty && !remove.isPending && !remove.isSuccess} />
    </>
  );
}
