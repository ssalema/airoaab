import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Box, Button, Chip, Dialog, DialogContent, DialogTitle, TextField, Typography } from '@mui/material';
import { Pencil, Plus, Trash2, UsersRound } from 'lucide-react';
import { employeeApi } from '../../api/services';
import { useApiMutation } from '../../hooks/useApiMutation';
import { cardPadding } from '../../theme/theme';
import { applyServerErrors } from '../../utils/errors';
import { formatPhone } from '../../utils/format';
import { imageUrl } from '../../utils/media';
import { newRequestId } from '../../utils/requestId';
import { ActionIconButton, RowActions } from '../../components/common/ActionIconButton';
import { AvatarField, revokeAvatarPreview } from '../../components/common/AvatarField';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { DataTable } from '../../components/common/DataTable';
import { DialogCloseButton } from '../../components/common/DialogCloseButton';
import { DialogFooter } from '../../components/common/DialogFooter';
import { EmployeeAvatar } from '../../components/common/EmployeeAvatar';
import { CONTACT_PATTERN, PhoneField } from '../../components/common/PhoneField';
import { SectionHeader } from '../../components/common/SectionHeader';
import { SwitchField } from '../../components/common/SwitchField';
import { EmptyState } from '../../components/common/TableStates';

/** Must match validators/admin.validator.js on the server. */
const schema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100, 'Name is too long'),
  contactNumber: z.string().regex(CONTACT_PATTERN, 'Enter a valid 10-digit contact number'),
  email: z.string().trim().min(1, 'Email address is required').max(254, 'Enter a valid email address').email('Enter a valid email address'),
  isActive: z.boolean(),
});
const toForm = (e) => ({ name: e?.name ?? '', contactNumber: e?.contactNumber ?? '', email: e?.email ?? '', isActive: e?.isActive ?? true });

/** Adds an employee, or edits `employee`. */
function EmployeeDialog({ open, employee, onClose }) {
  // null | { file, preview } | 'remove'
  const [photo, setPhoto] = useState(null);
  const [progress, setProgress] = useState(null);
  const requestId = useRef(newRequestId());
  const latest = useRef(null);
  latest.current = photo;
  const { register, control, handleSubmit, reset, setError, formState: { errors } } = useForm({ resolver: zodResolver(schema), defaultValues: toForm(employee) });
  const stage = (next) => {
    revokeAvatarPreview(latest.current);
    setPhoto(next);
  };
  // Not on a refresh of the list, which would undo the typing.
  const opened = open ? (employee?._id ?? 'new') : null;
  useEffect(() => {
    if (!opened) return;
    reset(toForm(employee));
    stage(null);
    requestId.current = newRequestId();
  }, [opened, reset]);
  useEffect(() => () => revokeAvatarPreview(latest.current), []);

  const save = useApiMutation(
    (values) => {
      setProgress(photo?.file ? 0 : null);
      const body = { ...values, removePhoto: photo === 'remove' };
      return employee
        ? employeeApi.update(employee._id, { ...body, updatedAt: employee.updatedAt }, photo?.file, setProgress)
        : employeeApi.create({ ...body, requestId: requestId.current }, photo?.file, setProgress);
    },
    { onSuccess: () => onClose() },
  );
  const submit = handleSubmit((values) => save.mutateAsync(values).catch((error) => applyServerErrors(error, setError)));
  const close = save.isPending ? undefined : onClose;

  return (
    <Dialog open={open} onClose={close} maxWidth="sm" fullWidth aria-labelledby="employee-title">
      <DialogTitle id="employee-title" sx={{ pr: 7 }}>{employee ? 'Edit employee' : 'Add employee'}</DialogTitle>
      <DialogCloseButton onClose={onClose} disabled={save.isPending} />
      <DialogContent sx={{ pt: '8px !important', pb: 1 }}>
        <Box component="form" noValidate onSubmit={submit} sx={{ display: 'grid', gap: 2 }}>
          <AvatarField
            photo={imageUrl(employee?.photo, 96)}
            username={employee?.name}
            pending={photo}
            busy={save.isPending && Boolean(photo?.file)}
            progress={progress}
            onPick={(file) => stage({ file, preview: URL.createObjectURL(file) })}
            onRemove={() => stage(photo?.file ? null : 'remove')}
          />
          <TextField label="Name" required autoComplete="off" error={Boolean(errors.name)} helperText={errors.name?.message} slotProps={{ htmlInput: { maxLength: 100 } }} {...register('name')} />
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
            <PhoneField required registration={register('contactNumber')} error={errors.contactNumber} />
            <TextField
              label="Email address"
              type="email"
              required
              autoComplete="off"
              error={Boolean(errors.email)}
              helperText={errors.email?.message ?? 'Assignments are sent here.'}
              slotProps={{ htmlInput: { maxLength: 254, autoCapitalize: 'none', spellCheck: false } }}
              {...register('email')}
            />
          </Box>
          <SwitchField control={control} name="isActive" label="Active" hint="Only active employees can be assigned to tickets." />
          {/* Lets Enter submit the form. */}
          <button type="submit" hidden aria-hidden="true" tabIndex={-1} />
        </Box>
      </DialogContent>
      <DialogFooter confirmLabel={employee ? 'Save changes' : 'Add employee'} onConfirm={submit} loading={save.isPending} />
    </Dialog>
  );
}

const nowrap = { whiteSpace: 'nowrap' };

/** Team members who are assigned to installation and service tickets. */
export function EmployeeSettings({ data: employees }) {
  // employee: null to add one. Kept while the dialog closes.
  const [dialog, setDialog] = useState({ open: false, employee: null });
  const setEditing = (employee) => setDialog({ open: true, employee });
  const [deleting, setDeleting] = useState(null);
  const remove = useApiMutation((id) => employeeApi.remove(id));
  const addButton = (
    <Button variant="contained" startIcon={<Plus size={18} />} onClick={() => setEditing(null)}>
      Add employee
    </Button>
  );

  const columns = [
    {
      key: 'name',
      label: 'Employee',
      render: (e) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
          <EmployeeAvatar employee={e} size={36} />
          <Typography variant="body2" sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{e.name}</Typography>
        </Box>
      ),
    },
    { key: 'contactNumber', label: 'Contact number', sx: nowrap, render: (e) => formatPhone(e.contactNumber) },
    { key: 'email', label: 'Email', sx: { overflowWrap: 'anywhere' } },
    { key: 'openTickets', label: 'Open tickets', align: 'right' },
    {
      key: 'status',
      label: 'Status',
      render: (e) => <Chip size="small" label={e.isActive ? 'Active' : 'Inactive'} color={e.isActive ? 'success' : 'default'} sx={{ minWidth: 80 }} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (e) => (
        <RowActions>
          <ActionIconButton title="Edit" ariaLabel={`Edit ${e.name}`} onClick={() => setEditing(e)}>
            <Pencil size={16} />
          </ActionIconButton>
          <ActionIconButton title="Delete" ariaLabel={`Delete ${e.name}`} color="error" onClick={() => setDeleting(e)}>
            <Trash2 size={16} />
          </ActionIconButton>
        </RowActions>
      ),
    },
  ];

  return (
    <>
      <DataTable
        ariaLabel="Employees"
        columns={columns}
        rows={employees}
        onRowClick={setEditing}
        rowLabel={(e) => `Edit ${e.name}`}
        minWidth={860}
        toolbar={
          <Box sx={{ p: cardPadding }}>
            <SectionHeader
              title="Employees"
              subtitle="Team members you can assign to installation and service tickets. They get the visit details by email."
              action={employees.length > 0 && addButton}
              sx={{ mb: 0 }}
            />
          </Box>
        }
        empty={<EmptyState icon={UsersRound} title="No employees yet" description="Add the team members who visit customers, so you can assign them to scheduled tickets." action={addButton} />}
      />
      <EmployeeDialog open={dialog.open} employee={dialog.employee} onClose={() => setDialog((d) => ({ ...d, open: false }))} />
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this employee?"
        message={`${deleting?.name ?? ''} will be removed from the list. Tickets already assigned to them keep their name and contact details. To keep them but stop new assignments, mark them inactive instead.`}
        loading={remove.isPending}
        onConfirm={() => remove.mutate(deleting._id, { onSettled: () => setDeleting(null) })}
        onClose={() => setDeleting(null)}
      />
    </>
  );
}
