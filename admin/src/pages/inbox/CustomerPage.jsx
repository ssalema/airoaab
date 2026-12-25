import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { Box, Button, Card, Typography } from '@mui/material';
import { Trash2 } from 'lucide-react';
import { customerApi } from '../../api/services';
import { queryKeys } from '../../api/queryKeys';
import { INBOX, REASON_LABELS, ROUTES } from '../../config/constants';
import { useApiMutation } from '../../hooks/useApiMutation';
import { cardPadding } from '../../theme/theme';
import { EMPTY_VALUE, formatDate, formatDateTime } from '../../utils/format';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { DataTable } from '../../components/common/DataTable';
import { PageError } from '../../components/common/PageError';
import { PageHeader } from '../../components/common/PageHeader';
import { SectionHeader } from '../../components/common/SectionHeader';
import { CustomerPageSkeleton } from '../../components/common/Skeletons';
import { StatusChip } from '../../components/common/StatusChip';
import { RefreshWarning } from '../../components/common/TableStates';
import { EmailsCard } from './RecordCards';
import { CustomerCard, InvoiceLink } from './Submission';
import { warrantyText } from './warranty';

const nowrap = { whiteSpace: 'nowrap' };
const status = {
  key: 'status',
  label: 'Status',
  render: (r) => (
    <>
      <StatusChip status={r.status} />
      {r.statusReason && <Typography variant="caption" color="text.secondary" component="div" sx={{ mt: 0.5, maxWidth: 260, overflowWrap: 'anywhere' }}>{REASON_LABELS[r.status]}: {r.statusReason}</Typography>}
    </>
  ),
};
const received = { key: 'createdAt', label: 'Received', sx: { ...nowrap, color: 'text.secondary' }, render: (r) => formatDateTime(r.createdAt) };
const number = { key: 'number', label: 'Number', sx: { ...nowrap, fontWeight: 600, color: 'primary.main' } };
const product = { key: 'product', label: 'Product', render: (r) => `${r.product.modelNumber} · ${r.product.serialNumber}` };
const visit = { key: 'scheduledDate', label: 'Visit date', sx: nowrap, render: (r) => formatDate(r.scheduledDate) };

const SECTIONS = [
  {
    type: 'registrations',
    none: 'No product is registered.',
    minWidth: 900,
    columns: [
      { key: 'modelNumber', label: 'Product model', sx: { fontWeight: 600, color: 'primary.main' } },
      { key: 'serialNumber', label: 'Serial number' },
      { key: 'purchaseDate', label: 'Purchased', sx: nowrap, render: (r) => formatDate(r.purchaseDate) },
      { key: 'dealerName', label: 'Dealer', render: (r) => r.dealerName || EMPTY_VALUE },
      { key: 'warranty', label: 'Warranty', sx: nowrap, render: (r) => warrantyText(r.warranty) },
      { key: 'invoice', label: 'Invoice', render: (r) => <Box component="span" onClick={(e) => e.stopPropagation()}><InvoiceLink file={r.invoice} label="Open" /></Box> },
      status,
    ],
  },
  { type: 'installations', none: 'No installation tickets.', columns: [number, product, { key: 'preferredDate', label: 'Preferred date', sx: nowrap, render: (r) => formatDate(r.preferredDate) }, visit, status, received] },
  { type: 'services', none: 'No service tickets.', columns: [number, product, { key: 'issueCategory', label: 'Issue' }, visit, status, received] },
  {
    type: 'updates',
    none: 'No update requests.',
    columns: [
      { key: 'requested', label: 'Requested change', render: (r) => [r.requested.email, r.requested.billingAddress, r.requested.address].filter(Boolean).join(' · ') },
      { key: 'decidedBy', label: 'Decided by', render: (r) => (r.decidedAt ? `${r.decidedBy}, ${formatDateTime(r.decidedAt)}` : EMPTY_VALUE) },
      status,
      received,
    ],
  },
];

export default function CustomerPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [deleting, setDeleting] = useState(false);
  const { data: customer, error, refetch } = useQuery({
    queryKey: queryKeys.customer(id),
    queryFn: () => customerApi.get(id).then((r) => r.data),
    staleTime: 15_000,
    // Invoice links expire after 10 minutes.
    refetchInterval: 8 * 60_000,
    refetchOnWindowFocus: true,
  });
  const remove = useApiMutation(() => customerApi.remove(id), {
    gone: queryKeys.customer(id),
    onSuccess: () => navigate(ROUTES.CUSTOMERS, { replace: true }),
  });

  const breadcrumbs = [{ label: 'Customers', to: ROUTES.CUSTOMERS }, { label: customer?.customerId || customer?.name || 'Customer' }];
  if (error && !customer) {
    return <PageError title="Customer" breadcrumbs={breadcrumbs} error={error} onRetry={refetch} backTo={ROUTES.CUSTOMERS} backLabel="Back to Customers" />;
  }
  if (!customer) return <CustomerPageSkeleton />;
  // Only a customer without records can be deleted.
  const empty = SECTIONS.every(({ type }) => !customer[type].length);

  return (
    <>
      <PageHeader
        title={customer.customerId || customer.name}
        subtitle={customer.customerId ? `${customer.name} · customer since ${formatDate(customer.createdAt)}` : 'Not a registered customer yet: the Customer ID is issued when a registration is approved.'}
        breadcrumbs={breadcrumbs}
        actions={empty && <Button color="error" variant="outlined" startIcon={<Trash2 size={18} />} onClick={() => setDeleting(true)}>Delete</Button>}
      />
      {error && <RefreshWarning error={error} onRetry={refetch} sx={{ mb: 2 }} />}
      {/* minmax(0,1fr) keeps wide tables inside their card. */}
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: 'minmax(0,1fr)' }}>
        <CustomerCard person={customer} wideAddress={false} />
        {SECTIONS.map(({ type, none, columns, minWidth = 760 }) => (
          <Box key={type}>
            {customer[type].length ? (
              <DataTable
                ariaLabel={INBOX[type].tab}
                columns={columns}
                rows={customer[type]}
                minWidth={minWidth}
                onRowClick={(r) => navigate(ROUTES.inboxRecord(type, r._id))}
                rowLabel={(r) => `Open ${r.number ?? r.modelNumber ?? 'update request'}`}
                toolbar={<SectionHeader title={`${INBOX[type].tab} (${customer[type].length})`} sx={{ p: cardPadding, mb: 0 }} />}
              />
            ) : (
              <Card sx={{ p: cardPadding }}>
                <SectionHeader title={INBOX[type].tab} />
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
        message={`${customer.customerId || customer.name} will be deleted for good.`}
        loading={remove.isPending}
        onConfirm={() => remove.mutate(undefined, { onError: () => setDeleting(false) })}
        onClose={() => setDeleting(false)}
      />
    </>
  );
}
