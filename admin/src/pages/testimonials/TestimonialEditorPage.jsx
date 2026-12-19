import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { TextField } from '@mui/material';
import { ROUTES } from '../../config/constants';
import { useContentEditor } from '../../hooks/useContentEditor';
import { EditorCard, EditorFrame } from '../../components/common/EditorFrame';
import { SwitchField } from '../../components/common/SwitchField';
import { ContentLoader } from '../../components/content/ContentLoader';

const QUOTE_MAX = 500;

const schema = z.object({
  name: z.string().trim().min(1, 'Customer name is required').max(100, 'Name is too long'),
  role: z.string().trim().max(100, 'Role is too long'),
  quote: z.string().trim().min(1, 'Testimonial is required').max(QUOTE_MAX, `Up to ${QUOTE_MAX} characters`),
  sortOrder: z.coerce.number({ error: 'Enter a number' }).int('Enter a whole number').min(0, 'Between 0 and 9999').max(9999, 'Between 0 and 9999'),
  isPublished: z.boolean(),
});

function TestimonialForm({ item }) {
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: item?.name ?? '',
      role: item?.role ?? '',
      quote: item?.quote ?? '',
      sortOrder: item?.sortOrder ?? 0,
      isPublished: item?.isPublished ?? true,
    },
  });
  const { register, control, watch, formState: { errors } } = form;
  // An edit returns to the testimonial's page, a new one to the list.
  const backTo = item ? ROUTES.testimonial(item._id) : ROUTES.TESTIMONIALS;
  const editor = useContentEditor({ kind: 'testimonial', item, form, backTo, listTo: ROUTES.TESTIMONIALS, toBody: (v) => v, needsPicture: false });
  const field = (name, hint) => ({ ...register(name), error: Boolean(errors[name]), helperText: errors[name]?.message ?? hint });
  const quoteLength = watch('quote')?.length ?? 0;

  return (
    <EditorFrame
      title={item ? 'Edit testimonial' : 'Add testimonial'}
      breadcrumbs={item ? [{ label: 'Testimonials', to: ROUTES.TESTIMONIALS }, { label: item.name, to: backTo }, { label: 'Edit' }] : [{ label: 'Testimonials', to: ROUTES.TESTIMONIALS }, { label: 'New testimonial' }]}
      onSubmit={editor.submit}
      dirty={editor.dirty}
      saving={editor.saving}
      progress={editor.progress}
      saveLabel={item ? 'Save changes' : 'Add testimonial'}
      backTo={backTo}
      remove={item && { title: 'Delete this testimonial?', message: `The testimonial from "${item.name}" will be removed from the website for good.`, loading: editor.remove.isPending, onConfirm: () => editor.remove.mutate() }}
      main={
        <EditorCard title="Testimonial">
          <TextField label="Testimonial" required autoFocus={!item} multiline minRows={4} maxRows={10} {...field('quote', `${quoteLength}/${QUOTE_MAX} characters. Shown in quotes on the home page.`)} />
          <TextField label="Customer name" required {...field('name')} />
          <TextField label="Role or company" {...field('role', 'Optional, e.g. Restaurant Owner.')} />
        </EditorCard>
      }
      side={
        <>
          <EditorCard title="Display">
            <TextField label="Display order" slotProps={{ htmlInput: { inputMode: 'numeric', maxLength: 4 } }} {...field('sortOrder', 'Lower numbers are shown first.')} />
          </EditorCard>
          <EditorCard title="Status">
            <SwitchField control={control} name="isPublished" label="Active" hint="Turn off to make it inactive and hide it from the website." />
          </EditorCard>
        </>
      }
    />
  );
}

export default function TestimonialEditorPage() {
  return <ContentLoader kind="testimonial" title="Testimonial" backTo={ROUTES.TESTIMONIALS} listName="Testimonials" form={TestimonialForm} />;
}
