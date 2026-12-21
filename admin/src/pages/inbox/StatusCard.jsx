import { useState } from 'react';
import { Link as RouterLink } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { useForm, useWatch, Controller } from 'react-hook-form';
import { Alert, Box, Card, Checkbox, FormControlLabel, Link, ListItemText, MenuItem, TextField } from '@mui/material';
import { Mail } from 'lucide-react';
import { employeeApi, inboxApi } from '../../api/services';
import { queryKeys } from '../../api/queryKeys';
import { INBOX, REASON_LABELS, ROUTES, STATUS_META } from '../../config/constants';
import { useApiMutation } from '../../hooks/useApiMutation';
import { useReportDirty } from '../../hooks/useDirtyForms';
import { cardPadding } from '../../theme/theme';
import { appTime } from '../../utils/appTime';
import { applyServerErrors } from '../../utils/errors';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmployeeLabel } from '../../components/common/EmployeeAvatar';
import { LocalizedDatePicker } from '../../components/common/LocalizedDatePicker';
import { SaveButton } from '../../components/common/SaveButton';
import { SectionHeader } from '../../components/common/SectionHeader';

const ASSIGN_MESSAGE = 'Select the employee who visits the customer';

/**
 * Employee who visits the customer. Lists active employees, plus the current one
 * if they were made inactive or deleted since.
 */
function AssignEmployeeField({ control, error, current, chosen, required }) {
  const { data: employees, isPending, isError, refetch } = useQuery({
    queryKey: queryKeys.employees,
    queryFn: () => employeeApi.list().then((r) => r.data),
    staleTime: 60_000,
  });
  const options = (employees ?? []).filter((e) => e.isActive || e._id === current?.employee);
  if (current && !options.some((e) => e._id === current.employee)) options.push({ ...current, _id: current.employee });
  const byId = new Map(options.map((e) => [e._id, e]));
  const picked = byId.get(chosen);
  const note = (e) => (e.removed ? ' (deleted)' : e.isActive === false ? ' (inactive)' : '');

  const helper = error?.message
    ?? (isError ? 'Could not load the employees.' : null)
    ?? (picked && chosen !== current?.employee ? `${picked.name} gets the visit details by email when you save.` : null)
    ?? (!isPending && !options.length ? 'No active employees yet.' : required ? 'Required for a scheduled ticket.' : 'The employee who visits the customer.');

  return (
    <Controller
      control={control}
      name="assignedTo"
      rules={{ validate: (v, values) => values.status !== 'scheduled' || Boolean(v) || ASSIGN_MESSAGE }}
      render={({ field }) => (
        <TextField
          {...field}
          select
          required={required}
          label="Assign employee"
          error={Boolean(error) || isError}
          helperText={
            <>
              {helper}
              {isError && <> <Link component="button" type="button" onClick={() => refetch()} sx={{ font: 'inherit', verticalAlign: 'baseline' }}>Try again</Link></>}
              {!isPending && !isError && !options.length && <> <Link component={RouterLink} to={ROUTES.settingsTab('employees')}>Add employees in Settings</Link></>}
            </>
          }
          slotProps={{
            select: {
              renderValue: (id) => (byId.get(id) ? <EmployeeLabel employee={byId.get(id)} size={24} detail="" extra={note(byId.get(id))} /> : ''),
              MenuProps: { slotProps: { paper: { sx: { maxHeight: 360 } } } },
            },
          }}
        >
          {isPending && <MenuItem disabled value="">Loading employees…</MenuItem>}
          {!isPending && !options.length && <MenuItem disabled value="">No active employees</MenuItem>}
          {options.map((e) => (
            <MenuItem key={e._id} value={e._id} disabled={e.removed || e.isActive === false}>
              <ListItemText disableTypography primary={<EmployeeLabel employee={e} size={36} extra={note(e)} />} />
            </MenuItem>
          ))}
        </TextField>
      )}
    />
  );
}

/** Changes the status, with an optional email to the customer. */
export function StatusCard({ type, record, onDirty }) {
  const { statuses, scheduled } = INBOX[type];
  const email = type === 'enquiries' ? '' : record.customer.email;
  // Update waiting for confirmation, because it emails the customer.
  const [confirming, setConfirming] = useState(null);
  const { register, control, handleSubmit, reset, setError, formState: { errors, dirtyFields } } = useForm({
    defaultValues: { status: record.status, scheduledDate: record.scheduledDate ?? null, note: '', notify: Boolean(email), assignedTo: record.assignee?.employee ?? '' },
  });
  const notify = useWatch({ control, name: 'notify' });
  const status = useWatch({ control, name: 'status' });
  const assignedTo = useWatch({ control, name: 'assignedTo' });
  // Installation and service tickets: the employee can be viewed and changed from scheduled
  // onwards, and is required once scheduled. Changing the status keeps the selected employee.
  const assigning = Boolean(scheduled) && status !== 'pending' && status !== 'cancelled';
  const reasonLabel = status === record.status ? undefined : REASON_LABELS[status];
  // Approving the first registration makes the customer a registered one.
  const issuesId = type === 'registrations' && status === 'approved' && !record.customerId;
  const noteError = errors.note?.type === 'reason' && !reasonLabel ? undefined : errors.note;

  const save = useApiMutation((body) => inboxApi.setStatus(type, record._id, body), {
    onSuccess: ({ data }) => reset({ status: data.status, scheduledDate: data.scheduledDate ?? null, note: '', notify: Boolean(email), assignedTo: data.assignee?.employee ?? '' }),
  });
  // The email checkbox alone is not a change.
  const dirty = Boolean(dirtyFields.status || dirtyFields.scheduledDate || dirtyFields.note || (assigning && dirtyFields.assignedTo));
  useReportDirty(onDirty, 'status', dirty && !save.isPending);

  const send = (body) => save.mutateAsync(body).catch((error) => applyServerErrors(error, setError)).finally(() => setConfirming(null));
  const submit = handleSubmit(({ scheduledDate, assignedTo: employee, ...values }) => {
    const body = { ...values, notify: Boolean(email) && values.notify };
    if (scheduled) body.scheduledDate = scheduledDate ? appTime(scheduledDate).format('YYYY-MM-DD') : null;
    if (assigning) body.assignedTo = employee;
    if (!body.notify) return send(body);
    setConfirming(body);
    return undefined;
  });

  return (
    <Card sx={{ p: cardPadding }}>
      <SectionHeader title="Update status" />
      <Box component="form" noValidate onSubmit={submit} sx={{ display: 'grid', gap: 2 }}>
        <Controller
          control={control}
          name="status"
          render={({ field }) => (
            <TextField {...field} select label="Status" error={Boolean(errors.status)} helperText={errors.status?.message}>
              {statuses.map((s) => <MenuItem key={s} value={s}>{STATUS_META[s].label}</MenuItem>)}
            </TextField>
          )}
        />
        {scheduled && (
          <Controller
            control={control}
            name="scheduledDate"
            render={({ field: { value, onChange } }) => (
              <LocalizedDatePicker label="Visit date" value={value} onChange={onChange} slotProps={{ field: { clearable: true }, textField: { error: errors.scheduledDate, helperText: errors.scheduledDate?.message } }} />
            )}
          />
        )}
        {assigning && <AssignEmployeeField control={control} error={errors.assignedTo} current={record.assignee} chosen={assignedTo} required={status === 'scheduled'} />}
        {issuesId && <Alert severity="info" variant="outlined">A Customer ID is created when you save.</Alert>}
        <TextField
          label={reasonLabel ?? (email && notify ? 'Message to the customer' : 'Note')}
          required={Boolean(reasonLabel)}
          multiline
          rows={3}
          error={Boolean(noteError)}
          helperText={noteError?.message ?? (reasonLabel ? 'Required. The customer can see it in their request history.' : email && notify ? 'Optional. Included in the email.' : 'Optional. Kept in the status history.')}
          slotProps={{ htmlInput: { maxLength: 500 } }}
          {...register('note', {
            validate: { reason: (v, values) => values.status === record.status || !REASON_LABELS[values.status] || Boolean(v.trim()) || `Enter the ${REASON_LABELS[values.status].toLowerCase()}` },
          })}
        />
        {email && (
          <Controller
            control={control}
            name="notify"
            render={({ field: { value, onChange } }) => (
              <FormControlLabel sx={{ mr: 0 }} control={<Checkbox checked={value} onChange={(e) => onChange(e.target.checked)} />} label="Email this update to the customer" />
            )}
          />
        )}
        <SaveButton saving={save.isPending} disabled={!dirty} />
      </Box>
      <ConfirmDialog
        open={Boolean(confirming)}
        title="Save and email the customer?"
        message={`The status will be "${STATUS_META[confirming?.status ?? record.status].label}", and the customer is told by email.${confirming?.assignedTo && confirming.assignedTo !== record.assignee?.employee ? ' The assigned employee also gets the visit details.' : ''}`}
        confirmLabel="Save and send"
        tone="primary"
        icon={Mail}
        loading={save.isPending}
        onConfirm={() => send(confirming)}
        onClose={() => setConfirming(null)}
      />
    </Card>
  );
}
