import { useState } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Box, Button, Switch } from '@mui/material';
import { Package, Pencil, Plus, RotateCcw, Tags, Trash2 } from 'lucide-react';
import { productApi, subCategoryApi } from '../../api/services';
import { queryKeys } from '../../api/queryKeys';
import { CATEGORIES, ROUTES } from '../../config/constants';
import { useApiMutation } from '../../hooks/useApiMutation';
import { useClampPage, useListState, useQueryParam, useRawParam, useResetParams } from '../../hooks/useUrlState';
import { formatDate } from '../../utils/format';
import { ActionIconButton, RowActions } from '../../components/common/ActionIconButton';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { DataTable, ListToolbar, ResetFiltersButton } from '../../components/common/DataTable';
import { FilterSelect } from '../../components/common/FilterSelect';
import { PageHeader } from '../../components/common/PageHeader';
import { PaginationBar } from '../../components/common/PaginationBar';
import { SearchField } from '../../components/common/SearchField';
import { EmptyState } from '../../components/common/TableStates';
import { ThumbCell } from '../../components/common/Thumb';
import { SubCategoriesDialog } from './SubCategoriesDialog';

const ACTIVE = [{ value: 'all', label: 'All' }, { value: 'true', label: 'Active' }, { value: 'false', label: 'Inactive' }];
const SORTS = [
  { value: 'sortOrder', label: 'Website order' },
  { value: 'name', label: 'Name' },
  { value: 'modelNumber', label: 'Model number' },
  { value: 'createdAt', label: 'Newest first' },
  { value: 'updatedAt', label: 'Recently changed' },
];

export default function ProductsPage() {
  const { category } = useParams();
  const { name, subtitle, subCategories: hasSubCategories } = CATEGORIES[category];
  const navigate = useNavigate();
  const list = useListState();
  const [active, setActive] = useQueryParam('active', ACTIVE.map((a) => a.value), 'all');
  const [sort, setSort] = useQueryParam('sort', SORTS.map((s) => s.value), 'sortOrder');
  const [subCategory, setSubCategory] = useRawParam('subCategory');
  const reset = useResetParams(['active', 'sort', 'subCategory']);
  const [deleting, setDeleting] = useState(null);
  const [categoriesOpen, setCategoriesOpen] = useState(false);

  const params = {
    category, subCategory, active, search: list.search, sort, order: ['createdAt', 'updatedAt'].includes(sort) ? 'desc' : 'asc', page: list.page, limit: list.limit,
  };
  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: queryKeys.products(params),
    queryFn: () => productApi.list(params),
    placeholderData: keepPreviousData,
  });
  const { data: subCategories = [] } = useQuery({
    queryKey: queryKeys.subCategories(category),
    queryFn: () => subCategoryApi.list(category).then((r) => r.data),
    enabled: Boolean(hasSubCategories),
  });
  const meta = data?.meta;
  useClampPage(meta, list.page, list.setPage);

  const toggle = useApiMutation(({ id, isActive }) => productApi.setActive(id, isActive));
  const remove = useApiMutation((id) => productApi.remove(id), { onSuccess: () => setDeleting(null) });

  const filtered = Boolean(list.search || subCategory) || active !== 'all';
  const addButton = <Button component={RouterLink} to={ROUTES.productNew(category)} variant="contained" startIcon={<Plus size={18} />}>Add product</Button>;

  const columns = [
    { key: 'name', label: 'Product', render: (p) => <ThumbCell url={p.images[0]?.url} title={p.name} subtitle={p.description} /> },
    { key: 'modelNumber', label: 'Model number', render: (p) => p.modelNumber || '—' },
    hasSubCategories && { key: 'subCategory', label: 'Category', render: (p) => p.subCategory?.name ?? '—' },
    { key: 'updatedAt', label: 'Changed', render: (p) => formatDate(p.updatedAt), sx: { color: 'text.secondary', whiteSpace: 'nowrap' } },
    {
      key: 'isActive',
      label: 'On website',
      render: (p) => (
        <Switch
          size="small"
          checked={p.isActive}
          disabled={toggle.isPending && toggle.variables.id === p._id}
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
          onChange={(e) => toggle.mutate({ id: p._id, isActive: e.target.checked })}
          slotProps={{ input: { 'aria-label': `Show ${p.name} on the website` } }}
        />
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (p) => (
        <RowActions>
          <ActionIconButton title="Edit" ariaLabel={`Edit ${p.name}`} onClick={() => navigate(ROUTES.product(category, p._id))}><Pencil size={16} /></ActionIconButton>
          <ActionIconButton title="Delete" ariaLabel={`Delete ${p.name}`} color="error" onClick={() => setDeleting(p)}><Trash2 size={16} /></ActionIconButton>
        </RowActions>
      ),
    },
  ].filter(Boolean);

  return (
    <>
      <PageHeader
        title={name}
        subtitle={subtitle}
        actions={
          <>
            {hasSubCategories && <Button variant="outlined" startIcon={<Tags size={18} />} onClick={() => setCategoriesOpen(true)}>Categories</Button>}
            {addButton}
          </>
        }
      />
      <DataTable
        ariaLabel={`${name} products`}
        columns={columns}
        rows={data?.data ?? []}
        loading={isLoading}
        fetching={isFetching}
        error={error}
        onRetry={refetch}
        onRowClick={(p) => navigate(ROUTES.product(category, p._id))}
        rowLabel={(p) => `Edit ${p.name}`}
        toolbar={
          <ListToolbar>
            <SearchField value={list.search} onSearch={list.setSearch} placeholder="Search name or model number" />
            <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
              {hasSubCategories && (
                <FilterSelect label="Category" value={subCategories.some((c) => c._id === subCategory) ? subCategory : ''} onChange={setSubCategory} options={[{ value: '', label: 'All' }, ...subCategories.map((c) => ({ value: c._id, label: c.name }))]} />
              )}
              <FilterSelect label="Status" value={active} onChange={setActive} options={ACTIVE} minWidth={120} />
              <FilterSelect label="Sort by" value={sort} onChange={setSort} options={SORTS} />
              {(filtered || sort !== 'sortOrder') && <ResetFiltersButton onClick={reset} />}
            </Box>
          </ListToolbar>
        }
        empty={
          <EmptyState
            icon={Package}
            title={filtered ? 'No products match' : 'No products yet'}
            description={filtered ? 'Try another search or filter.' : `Products you add here appear on the ${name} page of the website.`}
            action={filtered ? <Button variant="outlined" startIcon={<RotateCcw size={18} />} onClick={reset}>Reset filters</Button> : addButton}
          />
        }
        footer={<PaginationBar page={list.page} limit={list.limit} total={meta?.total ?? 0} onPageChange={list.setPage} onLimitChange={list.setLimit} disabled={isLoading} />}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this product?"
        message={`"${deleting?.name}" and its pictures will be removed from the website for good. Product registrations keep their details.`}
        loading={remove.isPending}
        onConfirm={() => remove.mutate(deleting._id)}
        onClose={() => setDeleting(null)}
      />
      {hasSubCategories && <SubCategoriesDialog open={categoriesOpen} slug={category} items={subCategories} onClose={() => setCategoriesOpen(false)} />}
    </>
  );
}
