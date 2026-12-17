import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Box, Button, Switch } from '@mui/material';
import { Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { contentApi } from '../../api/services';
import { queryKeys } from '../../api/queryKeys';
import { useApiMutation } from '../../hooks/useApiMutation';
import { useClampPage, useListState, useQueryParam, useRawParam, useResetParams } from '../../hooks/useUrlState';
import { ActionIconButton, RowActions } from '../common/ActionIconButton';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { DataTable, ListToolbar, ResetFiltersButton } from '../common/DataTable';
import { FilterSelect } from '../common/FilterSelect';
import { PageHeader } from '../common/PageHeader';
import { PaginationBar } from '../common/PaginationBar';
import { SearchField } from '../common/SearchField';
import { EmptyState } from '../common/TableStates';

const PUBLISHED = [{ value: 'all', label: 'All' }, { value: 'true', label: 'Published' }, { value: 'false', label: 'Not published' }];

/** List page of the portfolio or the blog. `columns` are those before "Published" and "Actions". */
export function ContentList({ kind, title, subtitle, noun, icon, columns, sorts, searchPlaceholder, newTo, itemTo }) {
  const navigate = useNavigate();
  const list = useListState();
  const [published, setPublished] = useQueryParam('published', PUBLISHED.map((p) => p.value), 'all');
  const [sort, setSort] = useQueryParam('sort', sorts.map((s) => s.value), sorts[0].value);
  const [category, setCategory] = useRawParam('category');
  const reset = useResetParams(['published', 'sort', 'category']);
  const [deleting, setDeleting] = useState(null);

  const params = { published, category, search: list.search, sort, order: sorts.find((s) => s.value === sort).order, page: list.page, limit: list.limit };
  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: queryKeys.content(kind, params),
    queryFn: () => contentApi.list(kind, params),
    placeholderData: keepPreviousData,
  });
  const { data: options } = useQuery({ queryKey: queryKeys.contentOptions(kind), queryFn: () => contentApi.options(kind).then((r) => r.data) });
  const meta = data?.meta;
  useClampPage(meta, list.page, list.setPage);

  const toggle = useApiMutation(({ id, on }) => contentApi.setPublished(kind, id, on));
  const remove = useApiMutation((id) => contentApi.remove(kind, id), { onSuccess: () => setDeleting(null) });

  const filtered = Boolean(list.search || category) || published !== 'all';
  const addButton = <Button component={RouterLink} to={newTo} variant="contained" startIcon={<Plus size={18} />}>Add {noun}</Button>;
  const categories = options?.categories ?? [];

  const allColumns = [
    ...columns,
    {
      key: 'isPublished',
      label: 'Published',
      render: (item) => (
        <Switch
          size="small"
          checked={item.isPublished}
          disabled={toggle.isPending && toggle.variables.id === item._id}
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
          onChange={(e) => toggle.mutate({ id: item._id, on: e.target.checked })}
          slotProps={{ input: { 'aria-label': `Publish ${item.title}` } }}
        />
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (item) => (
        <RowActions>
          <ActionIconButton title="Edit" ariaLabel={`Edit ${item.title}`} onClick={() => navigate(itemTo(item._id))}><Pencil size={16} /></ActionIconButton>
          <ActionIconButton title="Delete" ariaLabel={`Delete ${item.title}`} color="error" onClick={() => setDeleting(item)}><Trash2 size={16} /></ActionIconButton>
        </RowActions>
      ),
    },
  ];

  return (
    <>
      <PageHeader title={title} subtitle={subtitle} actions={addButton} />
      <DataTable
        ariaLabel={title}
        columns={allColumns}
        rows={data?.data ?? []}
        loading={isLoading}
        fetching={isFetching}
        error={error}
        onRetry={refetch}
        onRowClick={(item) => navigate(itemTo(item._id))}
        rowLabel={(item) => `Edit ${item.title}`}
        minWidth={820}
        toolbar={
          <ListToolbar>
            <SearchField value={list.search} onSearch={list.setSearch} placeholder={searchPlaceholder} />
            <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
              <FilterSelect label="Category" value={categories.includes(category) ? category : ''} onChange={setCategory} options={[{ value: '', label: 'All' }, ...categories.map((c) => ({ value: c, label: c }))]} />
              <FilterSelect label="Status" value={published} onChange={setPublished} options={PUBLISHED} minWidth={140} />
              <FilterSelect label="Sort by" value={sort} onChange={setSort} options={sorts} />
              {(filtered || sort !== sorts[0].value) && <ResetFiltersButton onClick={reset} />}
            </Box>
          </ListToolbar>
        }
        empty={
          <EmptyState
            icon={icon}
            title={filtered ? 'Nothing matches' : `No ${noun}s yet`}
            description={filtered ? 'Try another search or filter.' : `Add the first ${noun} to show it on the website.`}
            action={filtered ? <Button variant="outlined" startIcon={<RotateCcw size={18} />} onClick={reset}>Reset filters</Button> : addButton}
          />
        }
        footer={<PaginationBar page={list.page} limit={list.limit} total={meta?.total ?? 0} onPageChange={list.setPage} onLimitChange={list.setLimit} disabled={isLoading} />}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        title={`Delete this ${noun}?`}
        message={`"${deleting?.title}" will be removed from the website for good.`}
        loading={remove.isPending}
        onConfirm={() => remove.mutate(deleting._id)}
        onClose={() => setDeleting(null)}
      />
    </>
  );
}
