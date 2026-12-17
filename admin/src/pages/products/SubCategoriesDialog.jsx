import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Box, Button, CircularProgress, Dialog, DialogContent, DialogTitle, Divider, TextField, Typography } from '@mui/material';
import { Pencil, Trash2 } from 'lucide-react';
import { subCategoryApi } from '../../api/services';
import { useApiMutation } from '../../hooks/useApiMutation';
import { applyServerErrors } from '../../utils/errors';
import { ActionIconButton, RowActions } from '../../components/common/ActionIconButton';
import { DialogCloseButton } from '../../components/common/DialogCloseButton';
import { VisibilityChip } from '../../components/common/StatusChip';
import { SwitchField } from '../../components/common/SwitchField';

const schema = z.object({
  name: z.string().trim().min(1, 'Category name is required').max(80, 'Name is too long'),
  description: z.string().trim().max(500, 'Description is too long'),
  isActive: z.boolean(),
});
const EMPTY = { name: '', description: '', isActive: true };

/** Categories inside BlueAab: list, add, edit and delete. */
export function SubCategoriesDialog({ open, slug, items, onClose }) {
  const [editing, setEditing] = useState(null);
  const { register, control, handleSubmit, reset, setError, formState: { errors } } = useForm({ resolver: zodResolver(schema), defaultValues: EMPTY });
  const edit = (item) => {
    setEditing(item);
    reset(item ? { name: item.name, description: item.description ?? '', isActive: item.isActive } : EMPTY);
  };
  useEffect(() => {
    if (open) edit(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const save = useApiMutation(
    (values) => {
      const body = { ...values, sortOrder: editing?.sortOrder ?? Math.max(0, ...items.map((i) => i.sortOrder ?? 0)) + 1 };
      return editing ? subCategoryApi.update(editing._id, body) : subCategoryApi.create(slug, body);
    },
    { onSuccess: () => edit(null) },
  );
  const remove = useApiMutation((id) => subCategoryApi.remove(id), { onSuccess: () => edit(null) });
  const submit = handleSubmit((values) => save.mutateAsync(values).catch((error) => applyServerErrors(error, setError)));

  return (
    <Dialog open={open} onClose={save.isPending ? undefined : onClose} maxWidth="sm" fullWidth aria-labelledby="categories-title">
      <DialogTitle id="categories-title" sx={{ pr: 7 }}>Categories</DialogTitle>
      <DialogCloseButton onClose={onClose} disabled={save.isPending} />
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
                <ActionIconButton title="Edit" ariaLabel={`Edit ${item.name}`} onClick={() => edit(item)}><Pencil size={16} /></ActionIconButton>
                <ActionIconButton
                  title="Delete"
                  ariaLabel={`Delete ${item.name}`}
                  color="error"
                  disabled={item.productCount > 0}
                  disabledReason="Move or delete its products first"
                  loading={remove.isPending && remove.variables === item._id}
                  onClick={() => remove.mutate(item._id)}
                >
                  <Trash2 size={16} />
                </ActionIconButton>
              </RowActions>
            </Box>
          </Box>
        ))}
        <Box component="form" noValidate onSubmit={submit} sx={{ mt: 2, p: 2, borderRadius: 1, bgcolor: 'surface.subtle', display: 'grid', gap: 2 }}>
          <Typography variant="subtitle2">{editing ? `Edit "${editing.name}"` : 'Add a category'}</Typography>
          <TextField label="Category name" required error={Boolean(errors.name)} helperText={errors.name?.message} {...register('name')} slotProps={{ inputLabel: { shrink: true } }} />
          <TextField label="Description" multiline rows={2} error={Boolean(errors.description)} helperText={errors.description?.message} {...register('description')} slotProps={{ inputLabel: { shrink: true } }} />
          <SwitchField control={control} name="isActive" label="Show on the website" hint="Turning this off also hides its products." />
          <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'flex-end' }}>
            {editing && <Button color="inherit" onClick={() => edit(null)} disabled={save.isPending}>Cancel</Button>}
            <Button type="submit" variant="contained" disabled={save.isPending} startIcon={save.isPending ? <CircularProgress size={16} color="inherit" /> : null}>{editing ? 'Save changes' : 'Add category'}</Button>
          </Box>
        </Box>
      </DialogContent>
    </Dialog>
  );
}
