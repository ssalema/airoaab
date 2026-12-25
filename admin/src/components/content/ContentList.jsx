import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Box, Button } from '@mui/material';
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
import { STATUS_FILTER, StatusButton, useStatusToggle } from '../common/StatusButton';
import { EmptyState } from '../common/TableStates';

/**
 * List page for products, portfolio and blog.
 * source = { queryKey(params), list(params), setPublished(id, on), remove(id) }
 * A row opens the item (`itemTo`); the pencil opens its editor (`editTo`).
 * `actions` are shown after the add button, `children` below the list.
 */
export function ItemList({
  source, fields, params: names, title, subtitle, noun, icon, columns, sorts, searchPlaceholder, newTo, itemTo, editTo, categories, actions, deleteMessage, children,
}) {
  const navigate = useNavigate();
  const list = useListState();
  const [published, setPublished] = useQueryParam(names.published, STATUS_FILTER.map((p) => p.value), 'all');
  const [sort, setSort] = useQueryParam('sort', sorts.map((s) => s.value), sorts[0].value);
  const [category, setCategory] = useRawParam(names.category);
  const reset = useResetParams([names.published, 'sort', names.category].filter(Boolean));
  const [deleting, setDeleting] = useState(null);

  const params = {
    [names.published]: published, ...(names.category && { [names.category]: category }), search: list.search, sort, order: sorts.find((s) => s.value === sort).order, page: list.page, limit: list.limit,
  };
  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: source.queryKey(params),
    queryFn: () => source.list(params),
    placeholderData: keepPreviousData,
  });
  const meta = data?.meta;
  useClampPage(meta, list.page, list.setPage);

  const toggle = useStatusToggle(source.setPublished);
  const remove = useApiMutation((id) => source.remove(id), { onSuccess: () => setDeleting(null) });

  const filtered = Boolean(list.search || category) || published !== 'all';
  const addButton = <Button component={RouterLink} to={newTo} variant="contained" startIcon={<Plus size={18} />}>Add {noun}</Button>;
  const nameOf = (item) => item?.[fields.name];

  const allColumns = [
    ...columns,
    {
      key: 'status',
      label: 'Status',
      render: (item) => (
        <StatusButton
          active={item[fields.published]}
          name={nameOf(item)}
          loading={toggle.isPending && toggle.variables.id === item._id}
          onToggle={(on) => toggle.mutate({ id: item._id, on, name: nameOf(item) })}
        />
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (item) => (
        <RowActions>
          <ActionIconButton title="Edit" ariaLabel={`Edit ${nameOf(item)}`} onClick={() => navigate(editTo(item._id))}><Pencil size={16} /></ActionIconButton>
          <ActionIconButton title="Delete" ariaLabel={`Delete ${nameOf(item)}`} color="error" onClick={() => setDeleting(item)}><Trash2 size={16} /></ActionIconButton>
        </RowActions>
      ),
    },
  ];

  return (
    <>
      <PageHeader title={title} subtitle={subtitle} actions={<>{addButton}{actions}</>} />
      <DataTable
        ariaLabel={title}
        columns={allColumns}
        rows={data?.data ?? []}
        loading={isLoading}
        fetching={isFetching}
        error={error}
        onRetry={refetch}
        onRowClick={(item) => navigate(itemTo(item._id))}
        rowLabel={(item) => `View ${nameOf(item)}`}
        minWidth={820}
        toolbar={
          <ListToolbar>
            <SearchField value={list.search} onSearch={list.setSearch} placeholder={searchPlaceholder} />
            <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
              {categories && (
                <FilterSelect label="Category" value={categories.some((c) => c.value === category) ? category : ''} onChange={setCategory} options={[{ value: '', label: 'All' }, ...categories]} />
              )}
              <FilterSelect label="Status" value={published} onChange={setPublished} options={STATUS_FILTER} minWidth={140} />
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
      {children && <Box sx={{ display: 'grid', gap: 2, mt: 2 }}>{children}</Box>}
      <ConfirmDialog
        open={Boolean(deleting)}
        title={`Delete this ${noun}?`}
        message={deleteMessage?.(nameOf(deleting)) ?? `"${nameOf(deleting)}" will be removed from the website for good.`}
        loading={remove.isPending}
        onConfirm={() => remove.mutate(deleting._id)}
        onClose={() => setDeleting(null)}
      />
    </>
  );
}

const CONTENT_FIELDS = { name: 'title', published: 'isPublished' };
const CONTENT_PARAMS = { published: 'published', category: 'category' };

/**
 * `kind`: portfolio | blog | testimonial. `fields` overrides the name and status fields.
 * `withCategories`: false hides the category filter.
 */
export function ContentList({ kind, fields = CONTENT_FIELDS, withCategories = true, ...rest }) {
  const { data: options } = useQuery({ queryKey: queryKeys.contentOptions(kind), queryFn: () => contentApi.options(kind).then((r) => r.data) });
  const source = {
    queryKey: (params) => queryKeys.content(kind, params),
    list: (params) => contentApi.list(kind, params),
    setPublished: (id, on) => contentApi.setPublished(kind, id, on),
    remove: (id) => contentApi.remove(kind, id),
  };
  const categories = withCategories ? (options?.categories ?? []).map((c) => ({ value: c, label: c })) : undefined;
  return <ItemList {...rest} source={source} fields={{ ...CONTENT_FIELDS, ...fields }} params={CONTENT_PARAMS} categories={categories} />;
}
