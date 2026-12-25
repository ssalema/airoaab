import { useState } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Box, Button, Link, Typography } from '@mui/material';
import { Inbox, RotateCcw, Wrench } from 'lucide-react';
import { inboxApi } from '../../api/services';
import { queryKeys } from '../../api/queryKeys';
import { INBOX, PERIODS, ROUTES, STATUS_META } from '../../config/constants';
import { INBOX_ICONS } from '../../config/inboxIcons';
import { useClampPage, useListState, usePeriodParams, useQueryParam, useResetParams } from '../../hooks/useUrlState';
import { periodDays } from '../../utils/dateRange';
import { EMPTY_VALUE, formatDate, formatDateTime, formatPhone } from '../../utils/format';
import { DataTable, ListToolbar, ResetFiltersButton } from '../../components/common/DataTable';
import { DateFilterBar } from '../../components/common/DateFilterBar';
import { FilterSelect } from '../../components/common/FilterSelect';
import { PageHeader } from '../../components/common/PageHeader';
import { PageTabs } from '../../components/common/PageTabs';
import { PaginationBar } from '../../components/common/PaginationBar';
import { SearchField } from '../../components/common/SearchField';
import { StatusChip } from '../../components/common/StatusChip';
import { EmptyState } from '../../components/common/TableStates';
import { ServiceIssuesDialog } from './ServiceIssuesDialog';

const TwoLines = ({ main, sub, strong }) => (
  <Box sx={{ minWidth: 0, maxWidth: 260 }}>
    <Typography variant="body2" noWrap sx={{ fontWeight: strong ? 600 : 500, color: strong ? 'primary.main' : undefined }}>{main || EMPTY_VALUE}</Typography>
    {sub && <Typography variant="caption" color="text.secondary" noWrap component="div">{sub}</Typography>}
  </Box>
);

const nowrap = { whiteSpace: 'nowrap' };
const customer = { key: 'customer', label: 'Customer', render: (r) => <TwoLines main={r.customer.name} sub={formatPhone(r.customer.contactNumber)} /> };
const product = { key: 'product', label: 'Product', render: (r) => <TwoLines main={r.product.modelNumber} sub={r.product.serialNumber} /> };
const number = { key: 'number', label: 'Number', sx: nowrap, render: (r) => <TwoLines strong main={r.number} sub={r.customerId} /> };

/** Registrations are grouped: only a customer's first row shows their details. */
const ofCustomer = (show) => (r) => (r.groupSize ? show(r) : null);
const customerId = {
  key: 'customerId',
  label: 'Customer ID',
  sx: nowrap,
  render: ofCustomer((r) => (
    <>
      <Link component={RouterLink} to={ROUTES.customer(r.customerRef)} variant="body2" sx={{ fontWeight: 600 }} onClick={(e) => e.stopPropagation()}>{r.customerId || 'Not issued yet'}</Link>
      {r.groupSize > 1 && <Typography variant="caption" color="text.secondary" component="div">{r.groupSize} products</Typography>}
    </>
  )),
};
const status = { key: 'status', label: 'Status', render: (r) => <StatusChip status={r.status} /> };
const received = { key: 'createdAt', label: 'Received', sx: { ...nowrap, color: 'text.secondary' }, render: (r) => formatDateTime(r.createdAt) };

const COLUMNS = {
  registrations: [
    customerId,
    { ...customer, render: ofCustomer(customer.render) },
    { key: 'product', label: 'Product', render: (r) => <TwoLines main={r.modelNumber} sub={r.productName} /> },
    { key: 'serialNumber', label: 'Serial number' },
    { key: 'purchaseDate', label: 'Purchased', sx: nowrap, render: (r) => <TwoLines main={formatDate(r.purchaseDate)} sub={r.dealerName} /> },
    status,
    received,
  ],
  installations: [
    number,
    customer,
    product,
    { key: 'preferredDate', label: 'Preferred date', sx: nowrap, render: (r) => <TwoLines main={formatDate(r.preferredDate)} sub={r.availability} /> },
    { key: 'scheduledDate', label: 'Visit date', sx: nowrap, render: (r) => formatDate(r.scheduledDate) },
    status,
    received,
  ],
  services: [
    number,
    customer,
    product,
    { key: 'issueCategory', label: 'Issue' },
    { key: 'scheduledDate', label: 'Visit date', sx: nowrap, render: (r) => formatDate(r.scheduledDate) },
    status,
    received,
  ],
  enquiries: [
    { key: 'name', label: 'Name', render: (r) => <TwoLines strong main={r.name} sub={formatPhone(r.contactNumber)} /> },
    { key: 'email', label: 'Email' },
    { key: 'message', label: 'Message', render: (r) => <TwoLines main={r.subject || 'No subject'} sub={r.message} /> },
    status,
    received,
  ],
  updates: [
    { key: 'customerId', label: 'Customer ID', sx: nowrap, render: (r) => <TwoLines strong main={r.customerId} /> },
    customer,
    { key: 'email', label: 'New email', render: (r) => r.requested.email || EMPTY_VALUE },
    { key: 'address', label: 'New address', render: (r) => <TwoLines main={r.requested.billingAddress || r.requested.address} sub={r.requested.billingAddress ? 'Billing' : r.requested.address && 'Installation'} /> },
    status,
    received,
  ],
};

const SORTS = [
  { value: 'createdAt', label: 'Newest first', order: 'desc' },
  { value: 'oldest', field: 'createdAt', label: 'Oldest first', order: 'asc' },
  { value: 'number', label: 'Number', order: 'desc' },
  { value: 'name', label: 'Customer name', order: 'asc' },
  { value: 'status', label: 'Status', order: 'asc' },
];

/** Sections that use the Customer ID instead of their own number. */
const BY_CUSTOMER = ['registrations', 'updates'];

export default function InboxPage() {
  const { type } = useParams();
  const config = INBOX[type];
  const navigate = useNavigate();
  const [issuesOpen, setIssuesOpen] = useState(false);
  const list = useListState();
  const [statusFilter, setStatus] = useQueryParam('status', ['all', 'open', ...config.statuses], 'all');
  const sorts = SORTS.filter((s) => s.value !== 'number' || type !== 'enquiries')
    .map((s) => (s.value === 'number' && BY_CUSTOMER.includes(type) ? { ...s, label: 'Customer ID' } : s));
  const [sort, setSort] = useQueryParam('sort', sorts.map((s) => s.value), 'createdAt');
  const [period, setPeriod] = usePeriodParams(PERIODS.ALL);
  const reset = useResetParams(['status', 'sort', 'period', 'month', 'year', 'from', 'to']);

  const { field, value, order } = sorts.find((s) => s.value === sort);
  const params = { status: statusFilter, ...periodDays(period), search: list.search, sort: field ?? value, order, page: list.page, limit: list.limit };
  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: queryKeys.inbox(type, params),
    queryFn: () => inboxApi.list(type, params),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
  });
  const { data: counts } = useQuery({ queryKey: queryKeys.inboxCounts, queryFn: () => inboxApi.counts().then((r) => r.data), staleTime: 30_000 });
  const meta = data?.meta;
  useClampPage(meta, list.page, list.setPage);

  const filtered = Boolean(list.search) || statusFilter !== 'all' || period.period !== PERIODS.ALL;

  return (
    <>
      <PageHeader
        title="Inbox"
        subtitle="Everything customers send from the website. The badges count what is still pending."
        actions={type === 'services' && (
          <Button variant="outlined" startIcon={<Wrench size={18} />} onClick={() => setIssuesOpen(true)}>
            Service issues
          </Button>
        )}
      />
      <PageTabs
        value={type}
        onChange={(next) => navigate(ROUTES.inbox(next))}
        ariaLabel="Inbox sections"
        tabs={Object.entries(INBOX).map(([key, { tab }]) => ({ value: key, label: tab, icon: INBOX_ICONS[key], count: counts?.[key] }))}
      />
      <DataTable
        ariaLabel={config.tab}
        columns={COLUMNS[type]}
        rows={data?.data ?? []}
        loading={isLoading}
        fetching={isFetching}
        error={error}
        onRetry={refetch}
        onRowClick={(r) => navigate(ROUTES.inboxRecord(type, r._id))}
        rowLabel={(r) => `Open ${r.number ?? r.modelNumber ?? (r.customerId || r.name)}`}
        minWidth={type === 'enquiries' ? 820 : 1060}
        toolbar={
          <ListToolbar>
            <SearchField value={list.search} onSearch={list.setSearch} placeholder={type === 'enquiries' ? 'Search name, contact no. or message' : 'Search Customer ID, name or contact no.'} />
            <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', alignItems: 'center', justifyContent: { md: 'flex-end' } }}>
              <FilterSelect label="Status" value={statusFilter} onChange={setStatus} minWidth={130} options={[{ value: 'all', label: 'All' }, { value: 'open', label: 'All pending (not finished)' }, ...config.statuses.map((s) => ({ value: s, label: STATUS_META[s].label }))]} />
              <FilterSelect label="Sort by" value={sort} onChange={setSort} minWidth={150} options={sorts} />
              <DateFilterBar value={period} onChange={setPeriod}>
                {(filtered || sort !== 'createdAt') && <ResetFiltersButton onClick={reset} />}
              </DateFilterBar>
            </Box>
          </ListToolbar>
        }
        empty={
          <EmptyState
            icon={Inbox}
            title={filtered ? 'Nothing matches' : 'Nothing here yet'}
            description={filtered ? 'Try another search, status or period.' : `${config.tab} sent from the website appear here.`}
            action={filtered && <Button variant="outlined" startIcon={<RotateCcw size={18} />} onClick={reset}>Reset filters</Button>}
          />
        }
        footer={<PaginationBar page={list.page} limit={list.limit} total={meta?.total ?? 0} onPageChange={list.setPage} onLimitChange={list.setLimit} disabled={isLoading} />}
      />
      {type === 'services' && <ServiceIssuesDialog open={issuesOpen} onClose={() => setIssuesOpen(false)} />}
    </>
  );
}
