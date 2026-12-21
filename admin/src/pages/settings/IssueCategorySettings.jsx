import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Box, Button, Dialog, DialogContent, DialogTitle, TextField, Typography } from '@mui/material';
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2, Wrench } from 'lucide-react';
import { settingsApi } from '../../api/services';
import { useApiMutation } from '../../hooks/useApiMutation';
import { cardPadding } from '../../theme/theme';
import { applyServerErrors } from '../../utils/errors';
import { ActionIconButton, RowActions } from '../../components/common/ActionIconButton';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { DataTable } from '../../components/common/DataTable';
import { DialogCloseButton } from '../../components/common/DialogCloseButton';
import { DialogFooter } from '../../components/common/DialogFooter';
import { SectionHeader } from '../../components/common/SectionHeader';
import { EmptyState } from '../../components/common/TableStates';

/** Must match MAX_ISSUE_CATEGORIES and validators/admin.validator.js on the server. */
const MAX = 30;
const tidy = (v) => v.trim().replace(/\s+/g, ' ');

/** Saves the whole list. The server refuses it if someone else changed the list meanwhile. */
const useSaveList = (data, options) =>
  useApiMutation((names) => settingsApi.updateIssueCategories({ categories: names, updatedAt: data.updatedAt }), options);

/** Adds an issue, or renames `issue`. */
function IssueDialog({ open, issue, data, onClose }) {
  const names = data.categories.map((c) => c.name);
  const others = new Set(names.filter((n) => n !== issue?.name).map((n) => n.toLowerCase()));
  const schema = z.object({
    name: z
      .string()
      .transform(tidy)
      .pipe(z.string().min(2, 'Enter at least 2 characters').max(80, 'Use at most 80 characters'))
      .refine((v) => !others.has(v.toLowerCase()), 'This issue is already in the list'),
  });
  const { register, handleSubmit, reset, setError, formState: { errors } } = useForm({ resolver: zodResolver(schema), defaultValues: { name: issue?.name ?? '' } });
  // Not on a refresh of the list, which would undo the typing.
  const opened = open ? (issue?.name ?? 'new') : null;
  useEffect(() => {
    if (opened) reset({ name: issue?.name ?? '' });
  }, [opened, reset]);

  const save = useSaveList(data, { onSuccess: () => onClose(), successMessage: issue ? 'Issue saved' : 'Issue added' });
  const submit = handleSubmit(({ name }) => {
    if (name === issue?.name) return onClose();
    const next = issue ? names.map((n) => (n === issue.name ? name : n)) : [...names, name];
    return save.mutateAsync(next).catch((error) =>
      // The server names the row as categories.<i>.
      applyServerErrors(error, (field, e) => setError(/^categories\.\d+$/.test(field) ? 'name' : field, e)));
  });
  const close = save.isPending ? undefined : onClose;

  return (
    <Dialog open={open} onClose={close} maxWidth="sm" fullWidth aria-labelledby="issue-title">
      <DialogTitle id="issue-title" sx={{ pr: 7 }}>{issue ? 'Edit issue' : 'Add issue'}</DialogTitle>
      <DialogCloseButton onClose={onClose} disabled={save.isPending} />
      <DialogContent sx={{ pt: '8px !important', pb: 1 }}>
        <Box component="form" noValidate onSubmit={submit} sx={{ display: 'grid', gap: 2 }}>
          <TextField
            label="Issue"
            required
            autoComplete="off"
            placeholder="Water Leakage"
            error={Boolean(errors.name)}
            helperText={errors.name?.message ?? (issue?.tickets ? 'Tickets already sent keep the old name.' : 'Shown in "Issue Category" on the service ticket form.')}
            slotProps={{ htmlInput: { maxLength: 80 } }}
            {...register('name')}
          />
          {/* Lets Enter submit the form. */}
          <button type="submit" hidden aria-hidden="true" tabIndex={-1} />
        </Box>
      </DialogContent>
      <DialogFooter confirmLabel={issue ? 'Save changes' : 'Add issue'} onConfirm={submit} loading={save.isPending} />
    </Dialog>
  );
}

/** Issues customers can choose on the service ticket form, in the order shown. */
export function IssueCategorySettings({ data }) {
  // issue: null to add one. Kept while the dialog closes.
  const [dialog, setDialog] = useState({ open: false, issue: null });
  const setEditing = (issue) => setDialog({ open: true, issue });
  const [deleting, setDeleting] = useState(null);
  const names = data.categories.map((c) => c.name);
  const move = useSaveList(data, { silent: true });
  const remove = useSaveList(data, { successMessage: 'Issue deleted' });
  const swap = (i, j) => {
    const next = [...names];
    [next[i], next[j]] = [next[j], next[i]];
    move.mutate(next);
  };
  const rows = data.categories.map((c, i) => ({ ...c, _id: c.name, index: i }));
  const last = rows.length - 1;
  const full = rows.length >= MAX;

  const addButton = (
    <Button variant="contained" startIcon={<Plus size={18} />} disabled={full} onClick={() => setEditing(null)}>
      Add issue
    </Button>
  );

  const columns = [
    {
      key: 'name',
      label: 'Issue',
      render: (c) => <Typography variant="body2" sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{c.name}</Typography>,
    },
    { key: 'tickets', label: 'Tickets', align: 'right' },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (c) => (
        <RowActions>
          <ActionIconButton title="Move up" ariaLabel={`Move ${c.name} up`} disabled={c.index === 0 || move.isPending} onClick={() => swap(c.index, c.index - 1)}>
            <ArrowUp size={16} />
          </ActionIconButton>
          <ActionIconButton title="Move down" ariaLabel={`Move ${c.name} down`} disabled={c.index === last || move.isPending} onClick={() => swap(c.index, c.index + 1)}>
            <ArrowDown size={16} />
          </ActionIconButton>
          <ActionIconButton title="Edit" ariaLabel={`Edit ${c.name}`} onClick={() => setEditing(c)}>
            <Pencil size={16} />
          </ActionIconButton>
          <ActionIconButton title="Delete" ariaLabel={`Delete ${c.name}`} color="error" disabled={rows.length === 1} disabledReason="Keep at least one issue" onClick={() => setDeleting(c)}>
            <Trash2 size={16} />
          </ActionIconButton>
        </RowActions>
      ),
    },
  ];

  return (
    <>
      <DataTable
        ariaLabel="Service issues"
        columns={columns}
        rows={rows}
        fetching={move.isPending}
        onRowClick={setEditing}
        rowLabel={(c) => `Edit ${c.name}`}
        minWidth={620}
        toolbar={
          <Box sx={{ p: cardPadding }}>
            <SectionHeader
              title="Service issues"
              subtitle={`Choices in "Issue Category" on the service ticket form, in this order (at most ${MAX}). Tickets already sent keep their issue when it is renamed or deleted.`}
              action={rows.length > 0 && addButton}
              sx={{ mb: 0 }}
            />
          </Box>
        }
        empty={<EmptyState icon={Wrench} title="No issues yet" description="Add the problems customers can choose when they send a service ticket." action={addButton} />}
      />
      <IssueDialog open={dialog.open} issue={dialog.issue} data={data} onClose={() => setDialog((d) => ({ ...d, open: false }))} />
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this issue?"
        message={`"${deleting?.name ?? ''}" will no longer be offered on the service ticket form.${deleting?.tickets ? ` The ${deleting.tickets} ticket${deleting.tickets === 1 ? '' : 's'} already sent with it keep it.` : ''}`}
        loading={remove.isPending}
        onConfirm={() => remove.mutate(names.filter((n) => n !== deleting.name), { onSettled: () => setDeleting(null) })}
        onClose={() => setDeleting(null)}
      />
    </>
  );
}
