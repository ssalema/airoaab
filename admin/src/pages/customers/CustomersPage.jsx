import { useNavigate } from 'react-router';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Box, Button, Chip, Typography } from '@mui/material';
import { RotateCcw, UsersRound } from 'lucide-react';
import { customerApi } from '../../api/services';
import { queryKeys } from '../../api/queryKeys';
import { ROUTES } from '../../config/constants';
import { useClampPage, useListState, useQueryParam, useResetParams } from '../../hooks/useUrlState';
import { EMPTY_VALUE, formatDate, formatPhone } from '../../utils/format';
import { DataTable, ListToolbar, ResetFiltersButton } from '../../components/common/DataTable';
import { FilterSelect } from '../../components/common/FilterSelect';
import { PageHeader } from '../../components/common/PageHeader';
import { PaginationBar } from '../../components/common/PaginationBar';
import { SearchField } from '../../components/common/SearchField';
import { EmptyState } from '../../components/common/TableStates';

const STATUSES = [
  { value: 'all', label: 'All' },
  { value: 'registered', label: 'Registered' },
  { value: 'waiting', label: 'Waiting for ID' },
];
const REGISTERED = { registered: 'true', waiting: 'false' };

const SORTS = [
  { value: 'createdAt', label: 'Newest first', order: 'desc' },
  { value: 'name', label: 'Name', order: 'asc' },
  { value: 'customerId', label: 'Customer ID', order: 'asc' },
];

const nowrap = { whiteSpace: 'nowrap' };
const COLUMNS = [
  {
    key: 'customerId',
    label: 'Customer ID',
    sx: { ...nowrap, fontWeight: 600, color: 'primary.main' },
    render: (c) => c.customerId || <Chip size="small" color="warning" variant="outlined" label="Waiting for ID" />,
  },
  {
    key: 'name',
    label: 'Name',
    render: (c) => (
      <>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>{c.name}</Typography>
        {c.address && <Typography variant="caption" color="text.secondary" component="div" noWrap sx={{ maxWidth: 280 }}>{c.address}</Typography>}
      </>
    ),
  },
  { key: 'contactNumber', label: 'Contact number', sx: nowrap, render: (c) => formatPhone(c.contactNumber) },
  { key: 'email', label: 'Email', render: (c) => c.email || EMPTY_VALUE },
  {
    key: 'products',
    label: 'Products',
    align: 'right',
    sx: { fontVariantNumeric: 'tabular-nums' },
    render: (c) => (c.products === c.approvedProducts ? c.products : `${c.approvedProducts} of ${c.products} approved`),
  },
  { key: 'createdAt', label: 'Since', sx: { ...nowrap, color: 'text.secondary' }, render: (c) => formatDate(c.createdAt) },
];

export default function CustomersPage() {
  const navigate = useNavigate();
  const list = useListState();
  const [status, setStatus] = useQueryParam('status', STATUSES.map((s) => s.value), 'all');
  const [sort, setSort] = useQueryParam('sort', SORTS.map((s) => s.value), SORTS[0].value);
  const reset = useResetParams(['status', 'sort']);

  const params = {
    search: list.search, registered: REGISTERED[status], sort, order: SORTS.find((s) => s.value === sort).order, page: list.page, limit: list.limit,
  };
  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: queryKeys.customers(params),
    queryFn: () => customerApi.list(params),
    placeholderData: keepPreviousData,
  });
  const meta = data?.meta;
  useClampPage(meta, list.page, list.setPage);

  const filtered = Boolean(list.search) || status !== 'all';

  return (
    <>
      <PageHeader title="Customers" subtitle="BlueAab customers. Open one to see their products and requests." />
      <DataTable
        ariaLabel="Customers"
        columns={COLUMNS}
        rows={data?.data ?? []}
        loading={isLoading}
        fetching={isFetching}
        error={error}
        onRetry={refetch}
        onRowClick={(c) => navigate(ROUTES.customer(c._id))}
        rowLabel={(c) => `Open ${c.customerId || c.name}`}
        minWidth={900}
        toolbar={
          <ListToolbar>
            <SearchField value={list.search} onSearch={list.setSearch} placeholder="Search ID, name, phone or email" />
            <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
              <FilterSelect label="Status" value={status} onChange={setStatus} options={STATUSES} />
              <FilterSelect label="Sort by" value={sort} onChange={setSort} options={SORTS} />
              {(filtered || sort !== SORTS[0].value) && <ResetFiltersButton onClick={reset} />}
            </Box>
          </ListToolbar>
        }
        empty={
          <EmptyState
            icon={UsersRound}
            title={filtered ? 'Nothing matches' : 'No customers yet'}
            description={filtered ? 'Try another search or filter.' : 'Customers appear here after their first product registration.'}
            action={filtered && <Button variant="outlined" startIcon={<RotateCcw size={18} />} onClick={reset}>Reset filters</Button>}
          />
        }
        footer={<PaginationBar page={list.page} limit={list.limit} total={meta?.total ?? 0} onPageChange={list.setPage} onLimitChange={list.setLimit} disabled={isLoading} />}
      />
    </>
  );
}
