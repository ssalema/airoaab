import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Alert, Box, Card, TextField } from '@mui/material';
import { ReceiptText, Trash2 } from 'lucide-react';
import { billingApi } from '../../api/services';
import { queryKeys } from '../../api/queryKeys';
import { useApiMutation } from '../../hooks/useApiMutation';
import { useClampPage, useListState } from '../../hooks/useUrlState';
import { cardPadding } from '../../theme/theme';
import { applyServerErrors } from '../../utils/errors';
import { EMPTY_VALUE, formatDateTime, formatPhone } from '../../utils/format';
import { ActionIconButton } from '../../components/common/ActionIconButton';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { DataTable, ListToolbar } from '../../components/common/DataTable';
import { PaginationBar } from '../../components/common/PaginationBar';
import { SaveButton } from '../../components/common/SaveButton';
import { SearchField } from '../../components/common/SearchField';
import { SectionHeader } from '../../components/common/SectionHeader';
import { EmptyState } from '../../components/common/TableStates';
import { UnsavedChangesDialog } from '../../components/common/UnsavedChangesDialog';

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

function resultText({ added, known, skipped }) {
  const shown = skipped.slice(0, 10).join(', ');
  return [
    `${plural(added, 'number')} added.`,
    known > 0 && `${plural(known, 'number')} already in the list.`,
    skipped.length > 0 && `${plural(skipped.length, 'line')} skipped without a valid contact number: line ${shown}${skipped.length > 10 ? ' and more' : ''}.`,
  ].filter(Boolean).join(' ');
}

/** Pastes contact numbers from the billing software. */
function ImportCard() {
  const { register, handleSubmit, reset, setError, formState: { errors, isDirty } } = useForm({ defaultValues: { text: '' } });
  const [result, setResult] = useState(null);
  const save = useApiMutation(billingApi.import, {
    onSuccess: ({ data }) => {
      setResult(data);
      reset();
    },
  });
  const submit = handleSubmit((values) => {
    setResult(null);
    return save.mutateAsync(values).catch((error) => applyServerErrors(error, setError));
  });
  return (
    <Card sx={{ p: cardPadding }}>
      <SectionHeader title="Add billing records" subtitle="One customer per line: contact number first, then the name or invoice number if you like. You can paste two columns from Excel." />
      <Box component="form" noValidate onSubmit={submit} sx={{ display: 'grid', gap: 2 }}>
        <TextField
          label="Contact numbers"
          multiline
          minRows={4}
          maxRows={12}
          placeholder={'9876543210, Asha Patil, INV-1024\n9812345678'}
          error={Boolean(errors.text)}
          helperText={errors.text?.message}
          slotProps={{ htmlInput: { maxLength: 200_000 }, inputLabel: { shrink: true } }}
          {...register('text', { validate: (v) => Boolean(v.trim()) || 'Enter at least one contact number' })}
        />
        {result && <Alert severity={result.skipped.length ? 'warning' : 'success'} variant="outlined">{resultText(result)}</Alert>}
        <SaveButton saving={save.isPending} disabled={!isDirty} />
      </Box>
      <UnsavedChangesDialog when={isDirty && !save.isPending} />
    </Card>
  );
}

/** Contact numbers that new product registrations are compared with. */
export function BillingSettings() {
  const list = useListState();
  const [deleting, setDeleting] = useState(null);
  const params = { search: list.search, page: list.page, limit: list.limit };
  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: queryKeys.billing(params),
    queryFn: () => billingApi.list(params),
    placeholderData: keepPreviousData,
  });
  const meta = data?.meta;
  useClampPage(meta, list.page, list.setPage);
  const remove = useApiMutation((id) => billingApi.remove(id));

  const columns = [
    { key: 'contactNumber', label: 'Contact number', sx: { whiteSpace: 'nowrap', fontWeight: 600 }, render: (r) => formatPhone(r.contactNumber) },
    { key: 'reference', label: 'Name or invoice number', render: (r) => r.reference || EMPTY_VALUE },
    { key: 'updatedAt', label: 'Saved', sx: { whiteSpace: 'nowrap', color: 'text.secondary' }, render: (r) => formatDateTime(r.updatedAt) },
    { key: 'actions', label: '', align: 'right', render: (r) => <ActionIconButton title="Delete" onClick={() => setDeleting(r)}><Trash2 size={16} /></ActionIconButton> },
  ];

  return (
    <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <Alert severity="info" variant="outlined">
        Each product registration shows whether its contact number is in this list. A number that is not listed is never rejected automatically: you decide.
      </Alert>
      <ImportCard />
      <DataTable
        ariaLabel="Billing records"
        columns={columns}
        rows={data?.data ?? []}
        loading={isLoading}
        fetching={isFetching}
        error={error}
        onRetry={refetch}
        minWidth={620}
        toolbar={<ListToolbar><SearchField value={list.search} onSearch={list.setSearch} placeholder="Search contact number, name or invoice" /></ListToolbar>}
        empty={<EmptyState icon={ReceiptText} title={list.search ? 'Nothing matches' : 'No billing records yet'} description={list.search ? 'Try another search.' : 'Add the contact numbers used for product billing above.'} />}
        footer={<PaginationBar page={list.page} limit={list.limit} total={meta?.total ?? 0} onPageChange={list.setPage} onLimitChange={list.setLimit} disabled={isLoading} />}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this billing record?"
        message={`${formatPhone(deleting?.contactNumber ?? '')} will no longer match product registrations.`}
        loading={remove.isPending}
        onConfirm={() => remove.mutate(deleting._id, { onSettled: () => setDeleting(null) })}
        onClose={() => setDeleting(null)}
      />
    </Box>
  );
}
