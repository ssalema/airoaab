import { useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Box, Button, IconButton, TextField, Tooltip, Typography } from '@mui/material';
import { Plus, X } from 'lucide-react';
import { productApi } from '../../api/services';
import { queryKeys } from '../../api/queryKeys';
import { CATEGORIES, ROUTES } from '../../config/constants';
import { useApiMutation } from '../../hooks/useApiMutation';
import { useSavedRedirect } from '../../hooks/useSavedRedirect';
import { applyServerErrors } from '../../utils/errors';
import { newRequestId } from '../../utils/requestId';
import { EditorCard, EditorFrame } from '../../components/common/EditorFrame';
import { PageError } from '../../components/common/PageError';
import { SeoFields, seoSchema, seoValues } from '../../components/common/SeoFields';
import { EditorPageSkeleton } from '../../components/common/Skeletons';
import { SwitchField } from '../../components/common/SwitchField';
import { ProductImages } from './ProductImages';
import { WARRANTY_CATEGORY, monthsInput, monthsSchema, monthsText, periodText, useGeneralMonths } from './warranty';

const MAX_SPECS = 40;
const schema = z.object({
  name: z.string().trim().min(1, 'Product name is required').max(160, 'Name is too long'),
  modelNumber: z.string().trim().max(80, 'Model number is too long'),
  description: z.string().trim().max(2000, 'Description is too long'),
  specifications: z.array(
    z.object({
      label: z.string().trim().min(1, 'Required').max(80, 'Too long'),
      value: z.string().trim().min(1, 'Required').max(300, 'Too long'),
    }),
  ).max(MAX_SPECS),
  isActive: z.boolean(),
  warrantyMonths: monthsSchema,
  ...seoSchema,
});

/** Only these products have their own page on the website. */
const PAGE_CATEGORY = 'blueaab';

const toForm = (p = {}) => ({
  name: p.name ?? '',
  modelNumber: p.modelNumber ?? '',
  description: p.description ?? '',
  specifications: (p.specifications ?? []).map(({ label, value }) => ({ label, value })),
  isActive: p.isActive ?? true,
  warrantyMonths: monthsText(p.warrantyMonths),
  ...seoValues(p),
});
const toImages = (p) => (p?.images ?? []).map(({ url, publicId }) => ({ key: publicId, url, publicId }));

function ProductForm({ category, product }) {
  const { name: categoryName } = CATEGORIES[category];
  const listTo = ROUTES.products(category);
  // An edit returns to the product's page, a new product to the list.
  const backTo = product ? ROUTES.product(category, product._id) : listTo;
  const form = useForm({ resolver: zodResolver(schema), defaultValues: toForm(product) });
  const { register, control, handleSubmit, setError, formState: { errors, isDirty, dirtyFields } } = form;
  const specs = useFieldArray({ control, name: 'specifications' });
  const hasWarranty = category === WARRANTY_CATEGORY;
  const generalMonths = useGeneralMonths(hasWarranty);
  const [savedImages] = useState(() => toImages(product));
  const [images, setImages] = useState(savedImages);
  const [reading, setReading] = useState(false);
  // Lets the server refuse the save if the product changed meanwhile.
  const [updatedAt] = useState(product?.updatedAt);
  // Same id on every attempt, so a retry does not add it twice.
  const [requestId] = useState(newRequestId);
  const [progress, setProgress] = useState(null);
  const { saved, leaveTo } = useSavedRedirect();

  const save = useApiMutation(
    ({ warrantyMonths, ...values }) => {
      const files = images.filter((i) => i.file).map((i) => i.file);
      const body = {
        ...values,
        // Send only if changed: the Warranty page may have changed it meanwhile.
        ...(hasWarranty && (!product || dirtyFields.warrantyMonths) && { warrantyMonths }),
        imageOrder: images.map((i) => (i.file ? 'new' : i.publicId)),
        updatedAt,
      };
      setProgress(files.length ? 0 : null);
      return product ? productApi.update(product._id, body, files, setProgress) : productApi.create({ ...body, category, requestId }, files, setProgress);
    },
    { onSuccess: () => leaveTo(backTo) },
  );
  const remove = useApiMutation(() => productApi.remove(product._id), { gone: queryKeys.product(product?._id), onSuccess: () => leaveTo(listTo) });
  const submit = handleSubmit((values) => save.mutateAsync(values).catch((error) => applyServerErrors(error, setError)));

  const field = (name) => ({ ...register(name), error: Boolean(errors[name]), helperText: errors[name]?.message });

  return (
    <EditorFrame
      title={product ? 'Edit product' : 'Add product'}
      breadcrumbs={product ? [{ label: categoryName, to: listTo }, { label: product.name, to: backTo }, { label: 'Edit' }] : [{ label: categoryName, to: listTo }, { label: 'New product' }]}
      onSubmit={submit}
      dirty={!saved && (isDirty || images !== savedImages)}
      saving={save.isPending}
      reading={reading}
      progress={progress}
      saveLabel={product ? 'Save changes' : 'Add product'}
      backTo={backTo}
      remove={product && { title: 'Delete this product?', message: `"${product.name}" and its images will be removed from the website for good.`, loading: remove.isPending, onConfirm: () => remove.mutate() }}
      main={
        <>
          <EditorCard title="Product details">
            <TextField label="Product name" required autoFocus={!product} {...field('name')} />
            <TextField label="Model number" {...field('modelNumber')} helperText={errors.modelNumber?.message ?? 'Links customers\' registrations to this product.'} />
            <TextField label="Description" multiline minRows={4} maxRows={14} {...field('description')} />
          </EditorCard>
          <EditorCard
            title="Specifications"
            subtitle="Shown as a table in the product details on the website."
            action={specs.fields.length < MAX_SPECS && <Button size="small" startIcon={<Plus size={16} />} onClick={() => specs.append({ label: '', value: '' })}>Add row</Button>}
          >
            {!specs.fields.length && <Typography variant="body2" color="text.secondary">No specifications added.</Typography>}
            {specs.fields.map((row, i) => (
              <Box key={row.id} sx={{ display: 'grid', gap: 1, gridTemplateColumns: { xs: '1fr auto', sm: '2fr 3fr auto' }, alignItems: 'start' }}>
                <TextField label="Name" placeholder="Capacity" {...register(`specifications.${i}.label`)} error={Boolean(errors.specifications?.[i]?.label)} helperText={errors.specifications?.[i]?.label?.message} />
                <TextField label="Value" placeholder="1.5 ton" sx={{ gridRow: { xs: 2, sm: 'auto' } }} {...register(`specifications.${i}.value`)} error={Boolean(errors.specifications?.[i]?.value)} helperText={errors.specifications?.[i]?.value?.message} />
                <Tooltip title="Remove row">
                  <IconButton aria-label={`Remove specification ${i + 1}`} onClick={() => specs.remove(i)}><X size={18} /></IconButton>
                </Tooltip>
              </Box>
            ))}
          </EditorCard>
          {category === PAGE_CATEGORY && (
            <EditorCard title="Search engine" subtitle="Optional. Left blank, the product's page uses its name and description.">
              <SeoFields form={form} />
            </EditorCard>
          )}
        </>
      }
      side={
        <>
          <EditorCard title="Images">
            <ProductImages value={images} onChange={setImages} reading={reading} onReading={setReading} disabled={save.isPending} error={errors.images} />
          </EditorCard>
          {hasWarranty && (
            <EditorCard title="Warranty" action={<Button size="small" component={RouterLink} to={ROUTES.WARRANTY}>All periods</Button>}>
              <TextField
                label="Own period (months)"
                placeholder={monthsText(generalMonths) || 'None'}
                {...field('warrantyMonths')}
                helperText={errors.warrantyMonths?.message ?? `Left blank: ${periodText(null, generalMonths)}. Applies to products registered from now on.`}
                slotProps={{ ...monthsInput, inputLabel: { shrink: true } }}
              />
            </EditorCard>
          )}
          <EditorCard title="Status">
            <SwitchField control={control} name="isActive" label="Active" hint="Turn off to make it inactive and hide it from the website without deleting it." />
          </EditorCard>
        </>
      }
    />
  );
}

export default function ProductEditorPage() {
  const { category, id } = useParams();
  const { name } = CATEGORIES[category];
  // Always fetch the latest version, so newer changes are not overwritten.
  const product = useQuery({ queryKey: queryKeys.product(id), queryFn: () => productApi.get(id).then((r) => r.data), enabled: Boolean(id), refetchOnMount: 'always' });

  if (product.error) {
    return <PageError title="Product" breadcrumbs={[{ label: name, to: ROUTES.products(category) }, { label: 'Product' }]} error={product.error} onRetry={product.refetch} backTo={ROUTES.products(category)} backLabel={`Back to ${name}`} />;
  }
  // The view page may have cached it: wait for the fresh copy.
  if (id && (!product.data || !product.isFetchedAfterMount)) return <EditorPageSkeleton />;
  return <ProductForm category={category} product={product.data} />;
}
