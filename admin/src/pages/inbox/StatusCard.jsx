import { useForm, useWatch, Controller } from 'react-hook-form';
import { Box, Button, Card, Checkbox, CircularProgress, FormControlLabel, MenuItem, TextField } from '@mui/material';
import { inboxApi } from '../../api/services';
import { INBOX, STATUS_META } from '../../config/constants';
import { useApiMutation } from '../../hooks/useApiMutation';
import { cardPadding } from '../../theme/theme';
import { appTime } from '../../utils/appTime';
import { applyServerErrors } from '../../utils/errors';
import { LocalizedDatePicker } from '../../components/common/LocalizedDatePicker';
import { SectionHeader } from '../../components/common/SectionHeader';

/** Changes a record's status, with an optional message emailed to the customer. */
export function StatusCard({ type, record }) {
  const { statuses, scheduled } = INBOX[type];
  const email = type === 'enquiries' ? '' : record.customer.email;
  const { register, control, handleSubmit, reset, setError, formState: { errors } } = useForm({
    defaultValues: { status: record.status, scheduledDate: record.scheduledDate ?? null, note: '', notify: Boolean(email) },
  });
  const notify = useWatch({ control, name: 'notify' });

  const save = useApiMutation((body) => inboxApi.setStatus(type, record._id, body), {
    onSuccess: ({ data }) => reset({ status: data.status, scheduledDate: data.scheduledDate ?? null, note: '', notify: Boolean(email) }),
  });
  const submit = handleSubmit(({ scheduledDate, ...values }) => {
    const body = { ...values, notify: Boolean(email) && values.notify };
    if (scheduled) body.scheduledDate = scheduledDate ? appTime(scheduledDate).format('YYYY-MM-DD') : null;
    return save.mutateAsync(body).catch((error) => applyServerErrors(error, setError));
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
        <TextField
          label={email && notify ? 'Message to the customer' : 'Note'}
          multiline
          rows={3}
          error={Boolean(errors.note)}
          helperText={errors.note?.message ?? (email && notify ? 'Optional. Included in the email.' : 'Optional. Kept in the status history.')}
          slotProps={{ htmlInput: { maxLength: 500 } }}
          {...register('note')}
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
        <Button type="submit" variant="contained" disabled={save.isPending} startIcon={save.isPending ? <CircularProgress size={16} color="inherit" /> : null}>Update</Button>
      </Box>
    </Card>
  );
}
