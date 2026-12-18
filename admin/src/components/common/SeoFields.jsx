import { TextField } from '@mui/material';
import { z } from 'zod';

/** Must match SEO_LIMITS of the API. */
export const SEO_LIMITS = Object.freeze({ seoTitle: 70, seoDescription: 200 });

/** Zod rules of the two fields, to spread into a form schema. */
export const seoSchema = {
  seoTitle: z.string().trim().max(SEO_LIMITS.seoTitle, `Up to ${SEO_LIMITS.seoTitle} characters`),
  seoDescription: z.string().trim().max(SEO_LIMITS.seoDescription, `Up to ${SEO_LIMITS.seoDescription} characters`),
};

export const seoValues = (item = {}) => ({ seoTitle: item.seoTitle ?? '', seoDescription: item.seoDescription ?? '' });

/** Search engine title and description, with a character count. `form` is a react-hook-form `useForm()` result. */
export function SeoFields({ form }) {
  const { register, watch, formState: { errors } } = form;
  const field = (name, hint) => ({
    ...register(name),
    error: Boolean(errors[name]),
    helperText: errors[name]?.message ?? `${hint} ${(watch(name) ?? '').length} / ${SEO_LIMITS[name]}`,
    slotProps: { htmlInput: { maxLength: SEO_LIMITS[name] } },
  });
  return (
    <>
      <TextField label="SEO title" {...field('seoTitle', 'The browser tab and search result title.')} />
      <TextField label="SEO description" multiline minRows={3} maxRows={6} {...field('seoDescription', 'The snippet under the title in search results.')} />
    </>
  );
}
