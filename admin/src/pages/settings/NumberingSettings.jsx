import { useEffect } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Alert, Box, Card, MenuItem, TextField, Typography } from '@mui/material';
import { settingsApi } from '../../api/services';
import { useApiMutation } from '../../hooks/useApiMutation';
import { useSaveBar, useSaveBarForm } from '../../hooks/useSaveBar';
import { cardPadding, radius } from '../../theme/theme';
import { applyServerErrors } from '../../utils/errors';
import { preventEnterSubmit } from '../../components/common/FormActionBar';
import { SaveBar } from '../../components/common/SaveBar';
import { SectionHeader } from '../../components/common/SectionHeader';

const DIGITS = [3, 4, 5, 6, 7, 8];

const schema = z
  .object({
    prefix: z.string().trim().toUpperCase().regex(/^[A-Z0-9-]{1,8}$/, 'Use 1 to 8 letters, numbers or hyphens'),
    digits: z.number(),
    nextSequence: z.string().trim().regex(/^[1-9]\d*$/, 'Enter a whole number, 1 or more'),
  })
  .refine((v) => v.nextSequence.length <= v.digits, { path: ['nextSequence'], message: 'Longer than the chosen number of digits' });

const toForm = (n) => ({ prefix: n.prefix, digits: n.digits, nextSequence: String(n.nextSequence) });

/** Must match services/numbering.service.js on the server: Customer ID = prefix + random digits, ticket = prefix + YYMMDD + running number. */
const formatPreview = (item, { prefix = '', digits, nextSequence = '' }) => {
  const head = prefix.trim().toUpperCase();
  return item.random ? `${head}${'X'.repeat(item.digits)}` : `${head}${item.dateStamp}${String(nextSequence).trim().padStart(digits, '0')}`;
};

function ModuleCard({ item, bar }) {
  const { register, control, handleSubmit, reset, setError, formState: { errors, isDirty, dirtyFields } } = useForm({ resolver: zodResolver(schema), defaultValues: toForm(item) });
  const key = JSON.stringify(toForm(item));
  useEffect(() => reset(JSON.parse(key)), [key, reset]);

  const typed = useWatch({ control });
  const preview = formatPreview(item, typed);

  const save = useApiMutation(({ nextSequence, ...body }) =>
    // Send only if changed: new requests may have moved the number.
    settingsApi.updateNumbering(item.module, dirtyFields.nextSequence ? { ...body, nextSequence: Number(nextSequence) } : body));
  const submit = handleSubmit((values) => save.mutateAsync(values).catch((error) => applyServerErrors(error, setError)));
  useSaveBarForm(bar, item.module, { dirty: isDirty, saving: save.isPending, save: submit, cancel: () => reset() });

  const select = (name, label, options) => (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <TextField {...field} select label={label} error={Boolean(errors[name])} helperText={errors[name]?.message}>
          {options.map((o) => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
        </TextField>
      )}
    />
  );

  return (
    <Card sx={{ p: cardPadding }}>
      <SectionHeader title={item.label} />
      <Box component="form" noValidate onSubmit={submit} onKeyDown={preventEnterSubmit} sx={{ display: 'grid', gap: 2 }}>
        <Box sx={{ p: 1.5, borderRadius: radius.md, bgcolor: 'surface.muted', textAlign: 'center' }}>
          <Typography variant="caption" color="text.secondary">{item.random ? 'Format' : 'Next number'}</Typography>
          <Typography sx={{ fontWeight: 700, fontSize: '1.125rem', overflowWrap: 'anywhere', fontVariantNumeric: 'tabular-nums' }}>{preview}</Typography>
        </Box>
        <TextField label="Prefix" error={Boolean(errors.prefix)} helperText={errors.prefix?.message} {...register('prefix')} slotProps={{ htmlInput: { maxLength: 8, style: { textTransform: 'uppercase' } } }} />
        {item.random ? (
          <Typography variant="body2" color="text.secondary">Each Customer ID ends in a random {item.digits}-digit number that no other customer has. It is issued when the first registration is approved.</Typography>
        ) : select('digits', 'Digits', DIGITS.map((n) => ({ value: n, label: `${n} (${'1'.padStart(n, '0')})` })))}
        {!item.random && <TextField
          label="Next running number"
          error={Boolean(errors.nextSequence)}
          helperText={errors.nextSequence?.message ?? "For today. Starts again at 1 each day and can only be raised."}
          {...register('nextSequence')}
          slotProps={{ htmlInput: { inputMode: 'numeric' } }}
        />}
      </Box>
    </Card>
  );
}

export function NumberingSettings({ data }) {
  const bar = useSaveBar();
  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      <Alert severity="info" variant="outlined">
        Changes apply to new customers and tickets; existing numbers stay as they are. Ticket numbers are the prefix, the date (YYMMDD) and a running number that starts again at 1 each day.
      </Alert>
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: 'minmax(0,1fr)', md: 'repeat(3, minmax(0,1fr))' }, alignItems: 'start' }}>
        {data.map((item) => <ModuleCard key={item.module} item={item} bar={bar} />)}
      </Box>
      <SaveBar bar={bar} />
    </Box>
  );
}
