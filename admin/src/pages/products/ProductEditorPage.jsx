import { useState } from 'react';
import { useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Box, Button, IconButton, MenuItem, TextField, Tooltip, Typography } from '@mui/material';
import { Plus, X } from 'lucide-react';
import { productApi, subCategoryApi } from '../../api/services';
import { queryKeys } from '../../api/queryKeys';
import { CATEGORIES, ROUTES } from '../../config/constants';
import { useApiMutation } from '../../hooks/useApiMutation';
import { useSavedRedirect } from '../../hooks/useSavedRedirect';
import { applyServerErrors } from '../../utils/errors';
import { newRequestId } from '../../utils/requestId';
import { EditorCard, EditorFrame } from '../../components/common/EditorFrame';
import { PageError } from '../../components/common/PageError';
import { EditorPageSkeleton } from '../../components/common/Skeletons';
import { SwitchField } from '../../components/common/SwitchField';
import { ProductImages } from './ProductImages';

const MAX_SPECS = 40;
const schema = z.object({
  name: z.string().trim().min(1, 'Product name is required').max(160, 'Name is too long'),
  modelNumber: z.string().trim().max(80, 'Model number is too long'),
  subCategory: z.string(),
  description: z.string().trim().max(2000, 'Description is too long'),
  imageAlt: z.string().trim().max(200, 'Too long'),
  icon: z.string().trim().regex(/^(fa-[a-z0-9-]+)?$/, 'Use a Font Awesome name such as fa-wind'),
  specifications: z.array(
    z.object({
      label: z.string().trim().min(1, 'Required').max(80, 'Too long'),
      value: z.string().trim().min(1, 'Required').max(300, 'Too long'),
    }),
  ).max(MAX_SPECS),
  isActive: z.boolean(),
  sortOrder: z.string().trim().regex(/^\d{0,4}$/, 'Enter a number from 0 to 9999'),
});

const toForm = (p = {}) => ({
  name: p.name ?? '',
  modelNumber: p.modelNumber ?? '',
  subCategory: p.subCategory ?? '',
  description: p.description ?? '',
  imageAlt: p.imageAlt ?? '',
  icon: p.icon ?? '',
  specifications: (p.specifications ?? []).map(({ label, value }) => ({ label, value })),
  isActive: p.isActive ?? true,
  sortOrder: p.sortOrder === undefined ? '' : String(p.sortOrder),
});
const toImages = (p) => (p?.images ?? []).map(({ url, publicId }) => ({ key: publicId, url, publicId }));

function ProductForm({ category, product, subCategories }) {
  const { name: categoryName, subCategories: hasSubCategories } = CATEGORIES[category];
  const backTo = ROUTES.products(category);
  const { register, control, handleSubmit, setError, formState: { errors, isDirty } } = useForm({ resolver: zodResolver(schema), defaultValues: toForm(product) });
  const specs = useFieldArray({ control, name: 'specifications' });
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
    (values) => {
      const files = images.filter((i) => i.file).map((i) => i.file);
      const body = { ...values, subCategory: values.subCategory || null, imageOrder: images.map((i) => (i.file ? 'new' : i.publicId)), updatedAt };
      setProgress(files.length ? 0 : null);
      return product ? productApi.update(product._id, body, files, setProgress) : productApi.create({ ...body, category, requestId }, files, setProgress);
    },
    { onSuccess: () => leaveTo(backTo) },
  );
  const remove = useApiMutation(() => productApi.remove(product._id), { gone: queryKeys.product(product?._id), onSuccess: () => leaveTo(backTo) });
  const submit = handleSubmit((values) => save.mutateAsync(values).catch((error) => applyServerErrors(error, setError)));

  const field = (name) => ({ ...register(name), error: Boolean(errors[name]), helperText: errors[name]?.message });

  return (
    <EditorFrame
      title={product ? 'Edit product' : 'Add product'}
      breadcrumbs={[{ label: categoryName, to: backTo }, { label: product?.name ?? 'New product' }]}
      onSubmit={submit}
      dirty={!saved && (isDirty || images !== savedImages)}
      saving={save.isPending}
      reading={reading}
      progress={progress}
      saveLabel={product ? 'Save changes' : 'Add product'}
      backTo={backTo}
      remove={product && { title: 'Delete this product?', message: `"${product.name}" and its pictures will be removed from the website for good.`, loading: remove.isPending, onConfirm: () => remove.mutate() }}
      main={
        <>
          <EditorCard title="Product details">
            <TextField label="Product name" required autoFocus={!product} {...field('name')} />
            <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: hasSubCategories ? '1fr 1fr' : '1fr' } }}>
              <TextField label="Model number" {...field('modelNumber')} helperText={errors.modelNumber?.message ?? 'Links customers\' registrations to this product.'} />
              {hasSubCategories && (
                <TextField select label="Category" defaultValue={product?.subCategory ?? ''} {...field('subCategory')} helperText={errors.subCategory?.message ?? (subCategories.length ? undefined : 'Add categories from the BlueAab list page.')}>
                  <MenuItem value="">No category</MenuItem>
                  {subCategories.map((c) => <MenuItem key={c._id} value={c._id}>{c.name}</MenuItem>)}
                </TextField>
              )}
            </Box>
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
        </>
      }
      side={
        <>
          <EditorCard title="Pictures">
            <ProductImages value={images} onChange={setImages} reading={reading} onReading={setReading} disabled={save.isPending} error={errors.images} />
            <TextField label="Picture description" {...field('imageAlt')} helperText={errors.imageAlt?.message ?? 'For search engines and screen readers. Uses the product name when empty.'} />
            {category === 'purifier' && <TextField label="Website icon" placeholder="fa-wind" {...field('icon')} helperText={errors.icon?.message ?? 'Font Awesome name, shown when there is no picture.'} />}
          </EditorCard>
          <EditorCard title="Publishing">
            <SwitchField control={control} name="isActive" label="Published" hint="Turn off to hide this product without deleting it." />
            <TextField label="Position in the list" {...field('sortOrder')} helperText={errors.sortOrder?.message ?? 'Lower numbers come first. Leave empty to add it at the end.'} slotProps={{ htmlInput: { inputMode: 'numeric' } }} />
          </EditorCard>
        </>
      }
    />
  );
}

export default function ProductEditorPage() {
  const { category, id } = useParams();
  const { name, subCategories: hasSubCategories } = CATEGORIES[category];
  const product = useQuery({ queryKey: queryKeys.product(id), queryFn: () => productApi.get(id).then((r) => r.data), enabled: Boolean(id), refetchOnMount: 'always', gcTime: 0 });
  const subCategories = useQuery({
    queryKey: queryKeys.subCategories(category),
    queryFn: () => subCategoryApi.list(category).then((r) => r.data),
    enabled: Boolean(hasSubCategories),
  });

  const error = product.error ?? subCategories.error;
  if (error) {
    const retry = () => Promise.all([id && product.refetch(), hasSubCategories && subCategories.refetch()]);
    return <PageError title="Product" breadcrumbs={[{ label: name, to: ROUTES.products(category) }, { label: 'Product' }]} error={error} onRetry={retry} backTo={ROUTES.products(category)} backLabel={`Back to ${name}`} />;
  }
  if ((id && !product.data) || (hasSubCategories && !subCategories.data)) return <EditorPageSkeleton />;
  return <ProductForm category={category} product={product.data} subCategories={subCategories.data ?? []} />;
}
