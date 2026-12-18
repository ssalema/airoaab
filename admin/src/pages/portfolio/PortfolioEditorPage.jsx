import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { TextField } from '@mui/material';
import { ROUTES } from '../../config/constants';
import { useContentEditor } from '../../hooks/useContentEditor';
import { ChipsField } from '../../components/common/ChipsField';
import { EditorCard, EditorFrame } from '../../components/common/EditorFrame';
import { PictureField } from '../../components/common/PictureField';
import { SwitchField } from '../../components/common/SwitchField';
import { ContentLoader } from '../../components/content/ContentLoader';

const schema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(160, 'Title is too long'),
  description: z.string().trim().min(1, 'Description is required').max(500, 'Description is too long'),
  categories: z.array(z.string()).min(1, 'Select at least one category').max(10, 'Up to 10 categories'),
  isPublished: z.boolean(),
});

function ProjectForm({ item, options }) {
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      title: item?.title ?? '',
      description: item?.description ?? '',
      categories: item?.categories ?? [],
      isPublished: item?.isPublished ?? true,
    },
  });
  const { register, control, formState: { errors } } = form;
  // An edit returns to the project's page, a new project to the list.
  const backTo = item ? ROUTES.project(item._id) : ROUTES.PORTFOLIO;
  const editor = useContentEditor({ kind: 'portfolio', item, form, backTo, listTo: ROUTES.PORTFOLIO, toBody: (v) => v });
  const field = (name, hint) => ({ ...register(name), error: Boolean(errors[name]), helperText: errors[name]?.message ?? hint });

  return (
    <EditorFrame
      title={item ? 'Edit project' : 'Add project'}
      breadcrumbs={item ? [{ label: 'Portfolio', to: ROUTES.PORTFOLIO }, { label: item.title, to: backTo }, { label: 'Edit' }] : [{ label: 'Portfolio', to: ROUTES.PORTFOLIO }, { label: 'New project' }]}
      onSubmit={editor.submit}
      dirty={editor.dirty}
      saving={editor.saving}
      reading={editor.reading}
      progress={editor.progress}
      saveLabel={item ? 'Save changes' : 'Add project'}
      backTo={backTo}
      remove={item && { title: 'Delete this project?', message: `"${item.title}" will be removed from the website for good.`, loading: editor.remove.isPending, onConfirm: () => editor.remove.mutate() }}
      main={
        <EditorCard title="Project details">
          <TextField label="Title" required autoFocus={!item} {...field('title')} />
          <TextField label="Description" required multiline minRows={4} maxRows={10} {...field('description')} />
          <ChipsField control={control} name="categories" label="Categories" multiple options={options.categories} error={errors.categories} helperText="Filter buttons on the Portfolio page. Type a new name and press Enter to add one." />
        </EditorCard>
      }
      side={
        <>
          <EditorCard title="Image">
            <PictureField preview={editor.picture} saved={item?.image?.url} onPick={editor.pickPicture} reading={editor.reading} onReading={editor.setReading} disabled={editor.saving} error={errors.image} />
          </EditorCard>
          <EditorCard title="Status">
            <SwitchField control={control} name="isPublished" label="Active" hint="Turn off to make it inactive and hide it from the website." />
          </EditorCard>
        </>
      }
    />
  );
}

export default function PortfolioEditorPage() {
  return <ContentLoader kind="portfolio" title="Project" backTo={ROUTES.PORTFOLIO} listName="Portfolio" form={ProjectForm} />;
}
