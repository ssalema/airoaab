import { z } from 'zod';
import { INBOX, MAX_ISSUE_CATEGORIES, NUMBERING, PRODUCT_CATEGORIES, SEO_LIMITS } from '../constants/index.js';
import {
  calendarDate, idParam, listQuery, contactNumber, objectId, optionalCalendarDate, optionalEmail, optionalFilter, optionalContactNumber, optionalObjectId,
  optionalString, queryDate, queryFlag, requestId, requiredEmail, requiredString,
} from './common.js';

const categorySlug = z.enum(PRODUCT_CATEGORIES.map((c) => c.slug), { error: 'Unknown product category' });

/** When the form loaded the item. The save is refused if it changed since. */
const updatedAt = z.coerce.date({ error: 'Invalid date' }).optional();

export { idParam };
export const slugParam = z.object({ slug: categorySlug });

const warrantyMonths = z.coerce.number({ error: 'Enter the number of months' }).int('Enter whole months').min(1, 'Between 1 and 240').max(240, 'Between 1 and 240');

/* products */
export const productListQuery = listQuery(['createdAt', 'name', 'modelNumber', 'updatedAt'], {
  filters: { category: categorySlug, subCategory: optionalFilter(objectId), active: queryFlag },
});
export const productSchema = z.object({
  subCategory: optionalObjectId,
  name: requiredString('Product name', 160),
  modelNumber: optionalString('Model number', 80),
  description: optionalString('Description', 2000),
  /** Used by BlueAab products, which have their own page. */
  seoTitle: optionalString('SEO title', SEO_LIMITS.title),
  seoDescription: optionalString('SEO description', SEO_LIMITS.description),
  icon: z.preprocess((v) => v ?? '', z.string().trim().regex(/^(fa-[a-z0-9-]+)?$/, 'Use a Font Awesome name such as fa-wind').max(60)),
  specifications: z
    .array(z.object({ label: requiredString('Specification', 80), value: requiredString('Value', 300) }))
    .max(40, 'Up to 40 specifications')
    .default([]),
  isActive: z.boolean().default(true),
  /** Own warranty period of a BlueAab product. Missing: keep the saved one. Empty: use the general period. */
  warrantyMonths: z.preprocess((v) => (v === '' ? null : v), z.union([z.null(), warrantyMonths]).optional()),
  /** Kept image ids and "new" for each upload, in order. */
  imageOrder: z.array(z.string().max(300)).max(12).default([]),
  updatedAt,
});
export const createProductSchema = productSchema.extend({ category: categorySlug, requestId });
export const activeSchema = z.object({ isActive: z.boolean() });
/** Search engine details of a category's page. */
export const categorySeoSchema = z.object({
  seoTitle: optionalString('SEO title', SEO_LIMITS.title),
  seoDescription: optionalString('SEO description', SEO_LIMITS.description),
  updatedAt,
});
export const subCategorySchema = z.object({
  name: requiredString('Category name', 80),
  description: optionalString('Description', 500),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  updatedAt,
});

/* portfolio, blog and testimonials */
const contentFilters = { published: queryFlag, category: optionalFilter(z.string().trim().max(60)) };
export const portfolioListQuery = listQuery(['createdAt', 'title', 'updatedAt'], { filters: contentFilters });
export const blogListQuery = listQuery(['createdAt', 'title', 'publishedAt', 'updatedAt'], { filters: contentFilters });
export const testimonialListQuery = listQuery(['sortOrder', 'createdAt', 'name', 'updatedAt'], { order: 'asc', filters: { published: queryFlag } });
export const publishedSchema = z.object({ isPublished: z.boolean() });

const names = (max, length) =>
  z.array(z.string().trim().max(length)).max(max).default([]).transform((list) => [...new Set(list.filter(Boolean))]);

export const portfolioSchema = z.object({
  title: requiredString('Title', 160),
  description: requiredString('Description', 500),
  imageAlt: optionalString('Image description', 200),
  categories: names(10, 60).refine((v) => v.length, 'Select at least one category'),
  isPublished: z.boolean().default(false),
  updatedAt,
});
export const blogSchema = z.object({
  title: requiredString('Title', 200),
  description: requiredString('Description', 600),
  content: z.string().max(100_000, 'Article is too long').default(''),
  imageAlt: optionalString('Image description', 200),
  category: requiredString('Category', 60),
  tags: names(15, 40),
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(false),
  publishedAt: optionalCalendarDate('Publish date'),
  updatedAt,
});

export const testimonialSchema = z.object({
  name: requiredString('Customer name', 100),
  role: optionalString('Role or company', 100),
  quote: requiredString('Testimonial', 500),
  sortOrder: z.coerce.number({ error: 'Enter a number' }).int('Enter a whole number').min(0, 'Between 0 and 9999').max(9999, 'Between 0 and 9999').default(0),
  isPublished: z.boolean().default(false),
  updatedAt,
});

export const createPortfolioSchema = portfolioSchema.extend({ requestId });
export const createBlogSchema = blogSchema.extend({ requestId });
export const createTestimonialSchema = testimonialSchema.extend({ requestId });

/* inbox */
export const inboxParam = z.object({ type: z.enum(Object.keys(INBOX), { error: 'Unknown inbox section' }) });
export const inboxRecordParam = inboxParam.extend({ id: objectId });
export const remarkParam = inboxRecordParam.extend({ remarkId: objectId });
export const inboxListQuery = listQuery(['createdAt', 'number', 'name', 'status'], {
  filters: { status: optionalFilter(z.string().max(30)), from: queryDate, to: queryDate },
});
export const customerListQuery = listQuery(['createdAt', 'name', 'customerId'], { filters: { registered: queryFlag } });
export const statusSchema = z.object({
  status: z.string({ error: 'Select a status' }).min(1, 'Select a status').max(30),
  note: optionalString('Note', 500),
  // Missing: keep the date. Empty: clear it.
  scheduledDate: z.preprocess((v) => (v === '' ? null : v), calendarDate('Visit date').nullish()),
  notify: z.boolean().default(false),
  // Missing: keep the assigned employee.
  assignedTo: z.preprocess((v) => v || undefined, objectId.optional()),
});
export const remarkSchema = z.object({ text: requiredString('Remark', 1000), requestId });

/* employees */
export const employeeSchema = z.object({
  name: requiredString('Name', 100),
  contactNumber,
  email: requiredEmail,
  isActive: z.boolean().default(true),
  removePhoto: z.boolean().default(false),
  updatedAt,
});
export const createEmployeeSchema = employeeSchema.extend({ requestId });

/* settings */
const optionalMonths = z.preprocess((v) => (v === '' || v === undefined ? null : v), z.union([z.null(), warrantyMonths]));
export const warrantySchema = z.object({
  defaultMonths: optionalMonths,
  products: z.array(z.object({ product: objectId, months: optionalMonths })).max(500),
  updatedAt,
});
const issueName = z.preprocess(
  (v) => String(v ?? '').trim().replace(/\s+/g, ' '),
  z.string().min(2, 'Enter at least 2 characters').max(80, 'Use at most 80 characters'),
);
export const issueCategoriesSchema = z.object({
  categories: z
    .array(issueName)
    .min(1, 'Add at least one issue')
    .max(MAX_ISSUE_CATEGORIES, `Add at most ${MAX_ISSUE_CATEGORIES} issues`)
    .superRefine((list, ctx) => {
      const seen = new Set();
      list.forEach((name, i) => {
        if (seen.has(name.toLowerCase())) ctx.addIssue({ code: 'custom', path: [i], message: 'Already in the list' });
        seen.add(name.toLowerCase());
      });
    }),
  updatedAt,
});
const trimmed = (v) => String(v ?? '').trim();
const isLinkTo = (hosts) => (v) => {
  if (!v) return true;
  try {
    const { protocol, hostname } = new URL(v);
    return protocol === 'https:' && hosts.some((h) => hostname === h || hostname.endsWith(`.${h}`));
  } catch {
    return false;
  }
};
const socialLink = (label, ...hosts) =>
  z.preprocess(trimmed, z.string().max(300).refine(isLinkTo(hosts), `Enter the full ${label} link, starting with https://`));

const settingsFields = {
  businessName: requiredString('Business name', 120),
  tagline: optionalString('Tagline', 160),
  email: optionalEmail,
  contactNumber: optionalContactNumber,
  address: optionalString('Address', 500),
  mapEmbedUrl: z.preprocess(
    trimmed,
    z.string().max(2000).refine((v) => !v || /^https:\/\/www\.google\.com\/maps\/embed\?/.test(v), 'Paste the "Embed a map" link from Google Maps'),
  ),
  instagram: socialLink('Instagram', 'instagram.com'),
  twitter: socialLink('X (Twitter)', 'x.com', 'twitter.com'),
  whatsapp: optionalContactNumber,
  facebook: socialLink('Facebook', 'facebook.com', 'fb.com'),
  linkedin: socialLink('LinkedIn', 'linkedin.com'),
};
/** Fields that are not sent stay unchanged. */
export const settingsSchema = z.looseObject({}).transform((body, ctx) => {
  const result = {};
  for (const [field, schema] of Object.entries(settingsFields)) {
    if (!(field in body)) continue;
    const parsed = schema.safeParse(body[field]);
    if (parsed.success) result[field] = parsed.data;
    else ctx.addIssue({ code: 'custom', path: [field], message: parsed.error.issues[0].message });
  }
  return result;
});

export const brandingParam = z.object({ field: z.enum(['logo', 'favicon']) });
export const numberingParam = z.object({ module: z.enum(Object.keys(NUMBERING)) });
export const numberingSchema = z
  .object({
    prefix: z.string({ error: 'Prefix is required' }).trim().toUpperCase().regex(/^[A-Z0-9-]{1,8}$/, 'Use 1 to 8 letters, numbers or hyphens'),
    digits: z.coerce.number({ error: 'Select the number of digits' }).int().min(3, 'Between 3 and 8').max(8, 'Between 3 and 8'),
    nextSequence: z.coerce.number({ error: 'Enter a number' }).int('Enter a whole number').min(1, 'Must be 1 or more').optional(),
  })
  .refine((v) => v.nextSequence === undefined || String(v.nextSequence).length <= v.digits, {
    path: ['nextSequence'],
    message: 'Longer than the chosen number of digits',
  });
