import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Alert, Box, Card, Divider, TextField, Typography } from '@mui/material';
import { settingsApi } from '../../api/services';
import { useApiMutation } from '../../hooks/useApiMutation';
import { cardPadding } from '../../theme/theme';
import { applyServerErrors } from '../../utils/errors';
import { SaveButton } from '../../components/common/SaveButton';
import { SectionHeader } from '../../components/common/SectionHeader';
import { UnsavedChangesDialog } from '../../components/common/UnsavedChangesDialog';

const months = z.string().trim().refine((v) => v === '' || (/^\d{1,3}$/.test(v) && Number(v) >= 1 && Number(v) <= 240), 'Enter 1 to 240 months, or leave empty');
const schema = z.object({ defaultMonths: months, products: z.array(z.object({ product: z.string(), months })) });

const text = (n) => (n ? String(n) : '');
const toForm = (data) => ({ defaultMonths: text(data.defaultMonths), products: data.products.map((p) => ({ product: p._id, months: text(p.months) })) });
const field = { htmlInput: { inputMode: 'numeric', maxLength: 3 } };

/** Warranty period of each BlueAab product. */
export function WarrantySettings({ data }) {
  const { register, handleSubmit, reset, setError, watch, formState: { errors, isDirty } } = useForm({ resolver: zodResolver(schema), defaultValues: toForm(data) });
  const key = JSON.stringify(toForm(data));
  useEffect(() => reset(JSON.parse(key)), [key, reset]);

  const save = useApiMutation(settingsApi.updateWarranty);
  const submit = handleSubmit((values) => save.mutateAsync(values).catch((error) => applyServerErrors(error, setError)));
  const general = watch('defaultMonths');

  return (
    <Box component="form" noValidate onSubmit={submit} sx={{ display: 'grid', gap: 2 }}>
      <Alert severity="info" variant="outlined">
        The warranty starts on the day the product's installation is completed. Until then it has no end date, and customers see the period with "starts after installation". A new period applies to products registered from now on; registered products keep the period they were registered with. Without a period, customers see "As per warranty card".
      </Alert>
      <Card sx={{ p: cardPadding }}>
        <SectionHeader title="Warranty periods" subtitle="In months. A product without its own period uses the general one." />
        <Box sx={{ maxWidth: 320 }}>
          <TextField label="General period (months)" error={Boolean(errors.defaultMonths)} helperText={errors.defaultMonths?.message ?? 'For all BlueAab products'} slotProps={field} {...register('defaultMonths')} />
        </Box>
        {data.products.map((p, i) => (
          <Box key={p._id}>
            <Divider sx={{ my: 2 }} />
            <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: 'minmax(0,1fr) 260px' }, alignItems: 'center' }}>
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="body2" sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{p.name}</Typography>
                <Typography variant="caption" color="text.secondary">{[p.modelNumber, !p.isActive && 'Not published'].filter(Boolean).join(' · ')}</Typography>
              </Box>
              <TextField
                label="Own period (months)"
                error={Boolean(errors.products?.[i]?.months)}
                helperText={errors.products?.[i]?.months?.message}
                placeholder={general || 'None'}
                slotProps={{ ...field, inputLabel: { shrink: true } }}
                {...register(`products.${i}.months`)}
              />
            </Box>
          </Box>
        ))}
        {(isDirty || save.isPending) && (
          <Box sx={{ display: 'grid', mt: 2 }}>
            <SaveButton saving={save.isPending} />
          </Box>
        )}
      </Card>
      <UnsavedChangesDialog when={isDirty && !save.isPending} />
    </Box>
  );
}
