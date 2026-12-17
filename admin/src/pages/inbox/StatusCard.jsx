import { useState } from 'react';
import { useForm, useWatch, Controller } from 'react-hook-form';
import { Alert, Box, Card, Checkbox, FormControlLabel, MenuItem, TextField } from '@mui/material';
import { Mail } from 'lucide-react';
import { inboxApi } from '../../api/services';
import { INBOX, REASON_LABELS, STATUS_META } from '../../config/constants';
import { useApiMutation } from '../../hooks/useApiMutation';
import { useReportDirty } from '../../hooks/useDirtyForms';
import { cardPadding } from '../../theme/theme';
import { appTime } from '../../utils/appTime';
import { applyServerErrors } from '../../utils/errors';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { LocalizedDatePicker } from '../../components/common/LocalizedDatePicker';
import { SaveButton } from '../../components/common/SaveButton';
import { SectionHeader } from '../../components/common/SectionHeader';

/** Changes the status, with an optional email to the customer. */
export function StatusCard({ type, record, onDirty }) {
  const { statuses, scheduled } = INBOX[type];
  const email = type === 'enquiries' ? '' : record.customer.email;
  // Update waiting for confirmation, because it emails the customer.
  const [confirming, setConfirming] = useState(null);
  const { register, control, handleSubmit, reset, setError, formState: { errors, dirtyFields } } = useForm({
    defaultValues: { status: record.status, scheduledDate: record.scheduledDate ?? null, note: '', notify: Boolean(email) },
  });
  const notify = useWatch({ control, name: 'notify' });
  const status = useWatch({ control, name: 'status' });
  const reasonLabel = status === record.status ? undefined : REASON_LABELS[status];
  // Approving the first registration makes the customer a registered one.
  const issuesId = type === 'registrations' && status === 'approved' && !record.customerId;
  const noteError = errors.note?.type === 'reason' && !reasonLabel ? undefined : errors.note;

  const save = useApiMutation((body) => inboxApi.setStatus(type, record._id, body), {
    onSuccess: ({ data }) => reset({ status: data.status, scheduledDate: data.scheduledDate ?? null, note: '', notify: Boolean(email) }),
  });
  // The email checkbox alone is not a change.
  const dirty = Boolean(dirtyFields.status || dirtyFields.scheduledDate || dirtyFields.note);
  useReportDirty(onDirty, 'status', dirty && !save.isPending);

  const send = (body) => save.mutateAsync(body).catch((error) => applyServerErrors(error, setError)).finally(() => setConfirming(null));
  const submit = handleSubmit(({ scheduledDate, ...values }) => {
    const body = { ...values, notify: Boolean(email) && values.notify };
    if (scheduled) body.scheduledDate = scheduledDate ? appTime(scheduledDate).format('YYYY-MM-DD') : null;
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
        message={`The status will be "${STATUS_META[confirming?.status ?? record.status].label}", and the customer is told by email.`}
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
