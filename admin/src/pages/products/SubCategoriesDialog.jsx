import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Box, Button, Dialog, DialogContent, DialogTitle, Divider, TextField, Typography } from '@mui/material';
import { Pencil, Trash2 } from 'lucide-react';
import { subCategoryApi } from '../../api/services';
import { useApiMutation } from '../../hooks/useApiMutation';
import { radius } from '../../theme/theme';
import { applyServerErrors } from '../../utils/errors';
import { ActionIconButton, RowActions } from '../../components/common/ActionIconButton';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { DialogCloseButton } from '../../components/common/DialogCloseButton';
import { SaveButton } from '../../components/common/SaveButton';
import { VisibilityChip } from '../../components/common/StatusChip';
import { SwitchField } from '../../components/common/SwitchField';
import { UnsavedChangesDialog } from '../../components/common/UnsavedChangesDialog';

const schema = z.object({
  name: z.string().trim().min(1, 'Category name is required').max(80, 'Name is too long'),
  description: z.string().trim().max(500, 'Description is too long'),
  isActive: z.boolean(),
});
const EMPTY = { name: '', description: '', isActive: true };

/** Manages the categories inside BlueAab. */
export function SubCategoriesDialog({ open, slug, items, onClose }) {
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  // Action to run if the admin discards unsaved changes: { run }
  const [discarding, setDiscarding] = useState(null);
  const { register, control, handleSubmit, reset, setError, formState: { errors, isDirty } } = useForm({ resolver: zodResolver(schema), defaultValues: EMPTY });
  const edit = (item) => {
    setEditing(item);
    reset(item ? { name: item.name, description: item.description ?? '', isActive: item.isActive } : EMPTY);
  };
  useEffect(() => {
    if (open) edit(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const unlessDirty = (run) => (isDirty ? setDiscarding({ run }) : run());
  const close = () => unlessDirty(onClose);

  const save = useApiMutation(
    (values) => {
      const body = { ...values, sortOrder: editing?.sortOrder ?? Math.max(0, ...items.map((i) => i.sortOrder ?? 0)) + 1 };
      return editing ? subCategoryApi.update(editing._id, { ...body, updatedAt: editing.updatedAt }) : subCategoryApi.create(slug, body);
    },
    { onSuccess: () => edit(null) },
  );
  const remove = useApiMutation((id) => subCategoryApi.remove(id), {
    onSuccess: (_, id) => {
      setDeleting(null);
      // Keep text typed for another category.
      if (editing?._id === id) edit(null);
    },
  });
  const submit = handleSubmit((values) => save.mutateAsync(values).catch((error) => applyServerErrors(error, setError)));

  return (
    <>
      <Dialog open={open} onClose={save.isPending ? undefined : close} maxWidth="sm" fullWidth aria-labelledby="categories-title">
        <DialogTitle id="categories-title" sx={{ pr: 7 }}>Categories</DialogTitle>
        <DialogCloseButton onClose={close} disabled={save.isPending} />
        <DialogContent sx={{ pb: 3 }}>
          {!items.length && <Typography variant="body2" color="text.secondary" sx={{ py: 1 }}>No categories yet. Add the first one below.</Typography>}
          {items.map((item, i) => (
            <Box key={item._id}>
              {i > 0 && <Divider />}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 1 }}>
                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                  <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>{item.name}</Typography>
                  <Typography variant="caption" color="text.secondary">{item.productCount} product{item.productCount === 1 ? '' : 's'}</Typography>
                </Box>
                <VisibilityChip visible={item.isActive} />
                <RowActions>
                  <ActionIconButton title="Edit" ariaLabel={`Edit ${item.name}`} onClick={() => unlessDirty(() => edit(item))}><Pencil size={16} /></ActionIconButton>
                  <ActionIconButton
                    title="Delete"
                    ariaLabel={`Delete ${item.name}`}
                    color="error"
                    disabled={item.productCount > 0}
                    disabledReason="Move or delete its products first"
                    onClick={() => setDeleting(item)}
                  >
                    <Trash2 size={16} />
                  </ActionIconButton>
                </RowActions>
              </Box>
            </Box>
          ))}
          <Box component="form" noValidate onSubmit={submit} sx={{ mt: 2, p: 2, borderRadius: radius.md, bgcolor: 'surface.subtle', display: 'grid', gap: 2 }}>
            <Typography variant="subtitle2">{editing ? `Edit "${editing.name}"` : 'Add a category'}</Typography>
            <TextField label="Category name" required error={Boolean(errors.name)} helperText={errors.name?.message} {...register('name')} slotProps={{ inputLabel: { shrink: true } }} />
            <TextField label="Description" multiline rows={2} error={Boolean(errors.description)} helperText={errors.description?.message} {...register('description')} slotProps={{ inputLabel: { shrink: true } }} />
            <SwitchField control={control} name="isActive" label="Published" hint="Turning this off also hides its products." />
            <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'flex-end' }}>
              {editing && <Button color="inherit" onClick={() => unlessDirty(() => edit(null))} disabled={save.isPending}>Cancel</Button>}
              <SaveButton label={editing ? 'Save changes' : 'Add category'} saving={save.isPending} disabled={!isDirty} />
            </Box>
          </Box>
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this category?"
        message={`"${deleting?.name}" will be removed from the website for good.`}
        loading={remove.isPending}
        onConfirm={() => remove.mutate(deleting._id)}
        onClose={() => setDeleting(null)}
      />
      <ConfirmDialog
        open={Boolean(discarding)}
        title="Discard unsaved changes?"
        message="The category you are working on has unsaved changes. They will be lost."
        confirmLabel="Discard"
        tone="warning"
        onConfirm={() => {
          discarding.run();
          setDiscarding(null);
        }}
        onClose={() => setDiscarding(null)}
      />
      <UnsavedChangesDialog when={open && isDirty && !save.isPending} />
    </>
  );
}
