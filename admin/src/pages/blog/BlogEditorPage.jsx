import { lazy, Suspense } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Skeleton, TextField } from '@mui/material';
import { ROUTES } from '../../config/constants';
import { useContentEditor } from '../../hooks/useContentEditor';
import { appTime } from '../../utils/appTime';
import { ChipsField } from '../../components/common/ChipsField';
import { EditorCard, EditorFrame } from '../../components/common/EditorFrame';
import { LocalizedDatePicker } from '../../components/common/LocalizedDatePicker';
import { PictureField } from '../../components/common/PictureField';
import { SwitchField } from '../../components/common/SwitchField';
import { ContentLoader } from '../../components/content/ContentLoader';

const ArticleEditor = lazy(() => import('./ArticleEditor'));

const schema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200, 'Title is too long'),
  excerpt: z.string().trim().min(1, 'Short description is required').max(600, 'Short description is too long'),
  content: z.string().max(100_000, 'Article is too long'),
  imageAlt: z.string().trim().max(200, 'Too long'),
  category: z.string().trim().min(1, 'Category is required').max(60, 'Category is too long'),
  tags: z.array(z.string()).max(15, 'Up to 15 tags'),
  isFeatured: z.boolean(),
  isPublished: z.boolean(),
  publishedAt: z.any(),
});

function ArticleForm({ item, options }) {
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      title: item?.title ?? '',
      excerpt: item?.excerpt ?? '',
      content: item?.content ?? '',
      imageAlt: item?.imageAlt ?? '',
      category: item?.category ?? '',
      tags: item?.tags ?? [],
      isFeatured: item?.isFeatured ?? false,
      isPublished: item?.isPublished ?? false,
      publishedAt: item?.publishedAt ?? null,
    },
  });
  const { register, control, formState: { errors } } = form;
  const editor = useContentEditor({
    kind: 'blog',
    item,
    form,
    backTo: ROUTES.BLOG,
    toBody: (v) => ({ ...v, publishedAt: v.publishedAt ? appTime(v.publishedAt).format('YYYY-MM-DD') : null }),
  });
  const field = (name, hint) => ({ ...register(name), error: Boolean(errors[name]), helperText: errors[name]?.message ?? hint });

  return (
    <EditorFrame
      title={item ? 'Edit article' : 'Add article'}
      breadcrumbs={[{ label: 'Blog', to: ROUTES.BLOG }, { label: item?.title ?? 'New article' }]}
      onSubmit={editor.submit}
      dirty={editor.dirty}
      saving={editor.saving}
      reading={editor.reading}
      progress={editor.progress}
      saveLabel={item ? 'Save changes' : 'Add article'}
      backTo={ROUTES.BLOG}
      remove={item && { title: 'Delete this article?', message: `"${item.title}" will be removed from the website for good.`, loading: editor.remove.isPending, onConfirm: () => editor.remove.mutate() }}
      main={
        <>
          <EditorCard title="Article">
            <TextField label="Title" required autoFocus={!item} {...field('title')} />
            <TextField label="Short description" required multiline minRows={3} maxRows={8} {...field('excerpt', 'Shown on the Blog page and in search results.')} />
          </EditorCard>
          <EditorCard title="Article text" subtitle="The full article, shown on its own page.">
            <Controller
              control={control}
              name="content"
              render={({ field: { value, onChange } }) => (
                <Suspense fallback={<Skeleton variant="rounded" height={380} />}>
                  <ArticleEditor value={value} onChange={onChange} disabled={editor.saving} error={errors.content} />
                </Suspense>
              )}
            />
          </EditorCard>
        </>
      }
      side={
        <>
          <EditorCard title="Publishing">
            <SwitchField control={control} name="isPublished" label="Published" hint="Turn off to keep it as a draft." />
            <SwitchField control={control} name="isFeatured" label="Featured" hint="The large article at the top of the Blog page. Replaces the current one." />
            <Controller
              control={control}
              name="publishedAt"
              render={({ field: { value, onChange } }) => (
                <LocalizedDatePicker label="Publish date" value={value} onChange={onChange} slotProps={{ field: { clearable: true }, textField: { helperText: errors.publishedAt?.message ?? 'Empty: the day it is first published. A future date hides it until then.', error: errors.publishedAt } }} />
              )}
            />
          </EditorCard>
          <EditorCard title="Picture">
            <PictureField preview={editor.picture} saved={item?.image?.url} onPick={editor.pickPicture} reading={editor.reading} onReading={editor.setReading} disabled={editor.saving} error={errors.image} />
            <TextField label="Picture description" {...field('imageAlt', 'For search engines and screen readers. Uses the title when empty.')} />
          </EditorCard>
          <EditorCard title="Category and tags">
            <ChipsField control={control} name="category" label="Category" required options={options.categories} error={errors.category} helperText="Choose one or type a new name." />
            <ChipsField control={control} name="tags" label="Tags" multiple options={options.tags} maxLength={40} error={errors.tags} helperText="Press Enter after each tag." />
          </EditorCard>
        </>
      }
    />
  );
}

export default function BlogEditorPage() {
  return <ContentLoader kind="blog" title="Article" backTo={ROUTES.BLOG} listName="Blog" form={ArticleForm} />;
}
