import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { Box, Button, Card, Typography } from '@mui/material';
import { Trash2 } from 'lucide-react';
import { customerApi } from '../../api/services';
import { queryKeys } from '../../api/queryKeys';
import { INBOX, ROUTES } from '../../config/constants';
import { useApiMutation } from '../../hooks/useApiMutation';
import { cardPadding } from '../../theme/theme';
import { formatDate, formatDateTime } from '../../utils/format';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { DataTable } from '../../components/common/DataTable';
import { PageError } from '../../components/common/PageError';
import { PageHeader } from '../../components/common/PageHeader';
import { SectionHeader } from '../../components/common/SectionHeader';
import { DetailPageSkeleton } from '../../components/common/Skeletons';
import { StatusChip } from '../../components/common/StatusChip';
import { EmailsCard } from './RecordCards';
import { CustomerCard, InvoiceLink } from './Submission';
import { warrantyText } from './warranty';

const nowrap = { whiteSpace: 'nowrap' };
const status = { key: 'status', label: 'Status', render: (r) => <StatusChip status={r.status} /> };
const received = { key: 'createdAt', label: 'Received', sx: { ...nowrap, color: 'text.secondary' }, render: (r) => formatDateTime(r.createdAt) };
const number = { key: 'number', label: 'Number', sx: { ...nowrap, fontWeight: 600, color: 'primary.main' } };
const product = { key: 'product', label: 'Product', render: (r) => `${r.product.modelNumber} · ${r.product.serialNumber}` };
const visit = { key: 'scheduledDate', label: 'Scheduled', sx: nowrap, render: (r) => formatDate(r.scheduledDate) };

const SECTIONS = [
  {
    type: 'registrations',
    title: 'Registered products',
    none: 'No product is registered.',
    minWidth: 900,
    columns: [
      { key: 'modelNumber', label: 'Product model', sx: { fontWeight: 600, color: 'primary.main' } },
      { key: 'serialNumber', label: 'Serial number' },
      { key: 'purchaseDate', label: 'Purchased', sx: nowrap, render: (r) => formatDate(r.purchaseDate) },
      { key: 'dealerName', label: 'Dealer', render: (r) => r.dealerName || '—' },
      { key: 'warranty', label: 'Warranty', sx: nowrap, render: (r) => warrantyText(r.warranty) },
      { key: 'invoice', label: 'Invoice', render: (r) => <Box component="span" onClick={(e) => e.stopPropagation()}><InvoiceLink file={r.invoice} label="Open" /></Box> },
      status,
    ],
  },
  { type: 'installations', title: 'Installation history', none: 'No installation requests.', columns: [number, product, { key: 'preferredDate', label: 'Preferred date', sx: nowrap, render: (r) => formatDate(r.preferredDate) }, visit, status, received] },
  { type: 'services', title: 'Service history', none: 'No service requests.', columns: [number, product, { key: 'issueCategory', label: 'Issue' }, visit, status, received] },
  {
    type: 'updates',
    title: 'Details update history',
    none: 'No update requests.',
    columns: [
      { key: 'requested', label: 'Requested change', render: (r) => [r.requested.email, r.requested.address].filter(Boolean).join(' · ') },
      { key: 'decidedBy', label: 'Decided by', render: (r) => (r.decidedAt ? `${r.decidedBy}, ${formatDateTime(r.decidedAt)}` : '—') },
      status,
      received,
    ],
  },
];

/** One customer: details, every registered product and the full history of requests and changes. */
export default function CustomerPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [deleting, setDeleting] = useState(false);
  const { data: customer, error, refetch } = useQuery({
    queryKey: queryKeys.customer(id),
    queryFn: () => customerApi.get(id).then((r) => r.data),
    staleTime: 15_000,
    // Links to the invoices work for 10 minutes.
    refetchInterval: 8 * 60_000,
    refetchOnWindowFocus: true,
  });
  const remove = useApiMutation(() => customerApi.remove(id), {
    gone: queryKeys.customer(id),
    onSuccess: () => navigate(ROUTES.inbox('registrations'), { replace: true }),
  });

  const breadcrumbs = [{ label: 'Inbox', to: ROUTES.inbox('registrations') }, { label: INBOX.registrations.tab, to: ROUTES.inbox('registrations') }];
  if (error && !customer) {
    return <PageError title="Customer" breadcrumbs={breadcrumbs} error={error} onRetry={refetch} backTo={ROUTES.inbox('registrations')} backLabel="Back to Inbox" />;
  }
  if (!customer) return <DetailPageSkeleton />;
  // Only a customer without records can be deleted.
  const empty = SECTIONS.every(({ type }) => !customer[type].length);

  return (
    <>
      <PageHeader
        title={customer.customerId}
        subtitle={`${customer.name} · customer since ${formatDate(customer.createdAt)}`}
        breadcrumbs={breadcrumbs}
        actions={empty && <Button color="error" variant="outlined" startIcon={<Trash2 size={18} />} onClick={() => setDeleting(true)}>Delete</Button>}
      />
      <Box sx={{ display: 'grid', gap: 2 }}>
        <CustomerCard person={customer} />
        {SECTIONS.map(({ type, title, none, columns, minWidth = 760 }) => (
          <Box key={type}>
            {customer[type].length ? (
              <DataTable
                ariaLabel={title}
                columns={columns}
                rows={customer[type]}
                minWidth={minWidth}
                onRowClick={(r) => navigate(ROUTES.inboxRecord(type, r._id))}
                rowLabel={(r) => `Open ${r.number ?? r.modelNumber ?? 'update request'}`}
                toolbar={<SectionHeader title={`${title} (${customer[type].length})`} sx={{ p: cardPadding, mb: 0 }} />}
              />
            ) : (
              <Card sx={{ p: cardPadding }}>
                <SectionHeader title={title} />
                <Typography variant="body2" color="text.secondary">{none}</Typography>
              </Card>
            )}
          </Box>
        ))}
        <EmailsCard emails={customer.emails} />
      </Box>
      <ConfirmDialog
        open={deleting}
        title="Delete this customer?"
        message={`${customer.customerId} will be deleted for good. The Customer ID is never used again.`}
        loading={remove.isPending}
        onConfirm={() => remove.mutate(undefined, { onError: () => setDeleting(false) })}
        onClose={() => setDeleting(false)}
      />
    </>
  );
}
