import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Alert, Box, Button, Card } from '@mui/material';
import { productApi } from '../../api/services';
import { queryKeys } from '../../api/queryKeys';
import { useApiMutation } from '../../hooks/useApiMutation';
import { cardPadding } from '../../theme/theme';
import { applyServerErrors, getErrorMessage } from '../../utils/errors';
import { FormActionBar, preventEnterSubmit } from '../../components/common/FormActionBar';
import { SectionHeader } from '../../components/common/SectionHeader';
import { SeoFields, seoSchema, seoValues as toForm } from '../../components/common/SeoFields';
import { FormCardSkeleton } from '../../components/common/Skeletons';
import { UnsavedChangesDialog } from '../../components/common/UnsavedChangesDialog';

const schema = z.object(seoSchema);

function SeoForm({ category, data }) {
  const form = useForm({ resolver: zodResolver(schema), defaultValues: toForm(data) });
  const { handleSubmit, reset, setError, formState: { isDirty } } = form;
  // Shows the saved values once they come back.
  const key = JSON.stringify(toForm(data));
  useEffect(() => reset(JSON.parse(key)), [key, reset]);

  const save = useApiMutation((values) => productApi.updateSeo(category, { ...values, updatedAt: data.updatedAt }));
  const submit = handleSubmit((values) => save.mutateAsync(values).catch((error) => applyServerErrors(error, setError)));

  return (
    <Box component="form" noValidate onSubmit={submit} onKeyDown={preventEnterSubmit}>
      <SeoCardFrame>
        <Box sx={{ display: 'grid', gap: 2 }}>
          <SeoFields form={form} />
        </Box>
      </SeoCardFrame>
      {/* Same save bar as the editors: appears once something has changed. */}
      {(isDirty || save.isPending) && (
        <FormActionBar message={save.isPending ? 'Saving…' : 'You have unsaved changes.'} saving={save.isPending} disabled={!isDirty} onCancel={() => reset()} />
      )}
      <UnsavedChangesDialog when={isDirty && !save.isPending} keepOnSearch />
    </Box>
  );
}

function SeoCardFrame({ children }) {
  return (
    <Card sx={{ p: cardPadding }}>
      <SectionHeader title="Search engine" subtitle="Optional. Left blank, the page uses the heading and text of its top banner." />
      {children}
    </Card>
  );
}

/** Title and description of the category's website page in search results. */
export function CategorySeoCard({ category }) {
  const seo = useQuery({ queryKey: queryKeys.categorySeo(category), queryFn: () => productApi.getSeo(category).then((r) => r.data) });

  if (seo.isPending) return <FormCardSkeleton fields={[40, 96]} />;
  if (seo.data) return <SeoForm key={category} category={category} data={seo.data} />;
  return (
    <SeoCardFrame>
      <Alert severity="error" variant="outlined" action={<Button color="inherit" size="small" onClick={() => seo.refetch()}>Retry</Button>}>
        Couldn't load the search engine details. {getErrorMessage(seo.error)}
      </Alert>
    </SeoCardFrame>
  );
}
