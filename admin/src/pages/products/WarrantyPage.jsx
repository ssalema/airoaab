import { useEffect } from 'react';
import { Link as RouterLink } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Alert, Box, Card, Divider, Link, TextField, Typography } from '@mui/material';
import { settingsApi } from '../../api/services';
import { CATEGORIES, ROUTES } from '../../config/constants';
import { useApiMutation } from '../../hooks/useApiMutation';
import { cardPadding } from '../../theme/theme';
import { applyServerErrors } from '../../utils/errors';
import { FormActionBar, preventEnterSubmit } from '../../components/common/FormActionBar';
import { PageError } from '../../components/common/PageError';
import { PageHeader } from '../../components/common/PageHeader';
import { SectionHeader } from '../../components/common/SectionHeader';
import { WarrantyPageSkeleton } from '../../components/common/Skeletons';
import { UnsavedChangesDialog } from '../../components/common/UnsavedChangesDialog';
import { WARRANTY_CATEGORY, monthsInput, monthsSchema, monthsText, warrantyQuery } from './warranty';

const schema = z.object({ defaultMonths: monthsSchema, products: z.array(z.object({ product: z.string(), months: monthsSchema })) });
const toForm = (data) => ({ defaultMonths: monthsText(data.defaultMonths), products: data.products.map((p) => ({ product: p._id, months: monthsText(p.months) })) });

const { name: categoryName } = CATEGORIES[WARRANTY_CATEGORY];
const listTo = ROUTES.products(WARRANTY_CATEGORY);
const breadcrumbs = [{ label: categoryName, to: listTo }, { label: 'Warranty' }];

function WarrantyForm({ data }) {
  const { register, handleSubmit, reset, setError, watch, formState: { errors, isDirty } } = useForm({ resolver: zodResolver(schema), defaultValues: toForm(data) });
  // Shows the saved values once they come back.
  const key = JSON.stringify(toForm(data));
  useEffect(() => reset(JSON.parse(key)), [key, reset]);

  const save = useApiMutation((values) => settingsApi.updateWarranty({ ...values, updatedAt: data.updatedAt }));
  const submit = handleSubmit((values) => save.mutateAsync(values).catch((error) => applyServerErrors(error, setError)));
  const general = watch('defaultMonths');

  return (
    <Box component="form" noValidate onSubmit={submit} onKeyDown={preventEnterSubmit}>
      <Box sx={{ display: 'grid', gap: 2 }}>
        <Alert severity="info" variant="outlined">
          The warranty starts on the day the product's installation is completed. Until then it has no end date, and customers see the period with "starts after installation". A new period applies to products registered from now on; registered products keep the period they were registered with. Without a period, customers see "As per warranty card".
        </Alert>
        <Card sx={{ p: cardPadding }}>
          <SectionHeader title="Warranty periods" subtitle="In months. A product without its own period uses the general one." />
          <Box sx={{ maxWidth: 320 }}>
            <TextField label="General period (months)" error={Boolean(errors.defaultMonths)} helperText={errors.defaultMonths?.message ?? 'For all BlueAab products'} slotProps={monthsInput} {...register('defaultMonths')} />
          </Box>
          {data.products.map((p, i) => (
            <Box key={p._id}>
              <Divider sx={{ my: 2 }} />
              <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: 'minmax(0,1fr) 260px' }, alignItems: 'center' }}>
                <Box sx={{ minWidth: 0 }}>
                  <Link component={RouterLink} to={ROUTES.product(WARRANTY_CATEGORY, p._id)} variant="body2" underline="hover" sx={{ display: 'block', fontWeight: 600, overflowWrap: 'anywhere' }}>{p.name}</Link>
                  <Typography variant="caption" color="text.secondary">{[p.modelNumber, !p.isActive && 'Not published'].filter(Boolean).join(' · ')}</Typography>
                </Box>
                <TextField
                  label="Own period (months)"
                  error={Boolean(errors.products?.[i]?.months)}
                  helperText={errors.products?.[i]?.months?.message}
                  placeholder={general || 'None'}
                  slotProps={{ ...monthsInput, inputLabel: { shrink: true } }}
                  {...register(`products.${i}.months`)}
                />
              </Box>
            </Box>
          ))}
        </Card>
      </Box>
      {/* Same save bar as the editors: appears once something has changed. */}
      {(isDirty || save.isPending) && (
        <FormActionBar message={save.isPending ? 'Saving…' : 'You have unsaved changes.'} saving={save.isPending} disabled={!isDirty} onCancel={() => reset()} />
      )}
      <UnsavedChangesDialog when={isDirty && !save.isPending} />
    </Box>
  );
}

/** Warranty period of each BlueAab product. The product form edits the same periods. */
export default function WarrantyPage() {
  // Always fetch the latest version: a product form may have changed a period.
  const { data, error, refetch, isFetchedAfterMount } = useQuery({ ...warrantyQuery, refetchOnMount: 'always' });
  if (!isFetchedAfterMount) return <WarrantyPageSkeleton />;
  if (data) {
    return (
      <>
        <PageHeader title="Warranty" subtitle={`Warranty periods of the ${categoryName} products.`} breadcrumbs={breadcrumbs} />
        <WarrantyForm data={data} />
      </>
    );
  }
  if (error) return <PageError title="Warranty" breadcrumbs={breadcrumbs} error={error} onRetry={refetch} backTo={listTo} backLabel={`Back to ${categoryName}`} />;
  return <WarrantyPageSkeleton />;
}
