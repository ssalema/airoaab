import mongoose from 'mongoose';
import { z } from 'zod';
import { PAGINATION } from '../constants/index.js';
import { zonedMidnight } from '../utils/timezone.js';

const emptyToUndefined = (v) => (v === '' || v === null ? undefined : v);

export const objectId = z.string().refine((v) => mongoose.isValidObjectId(v) && /^[a-f\d]{24}$/i.test(v), 'Invalid id');
export const optionalObjectId = z.preprocess((v) => v || null, objectId.nullable());
export const idParam = z.object({ id: objectId });

export const requiredString = (label, max, min = 1) =>
  z
    .string({ error: `${label} is required` })
    .trim()
    .min(min, min === 1 ? `${label} is required` : `${label} must be at least ${min} characters`)
    .max(max, `${label} is too long`);

export const optionalString = (label, max) => z.preprocess((v) => v ?? '', z.string().trim().max(max, `${label} is too long`));

/** "+91 98765 43210" or "098765 43210" becomes the 10 local digits. */
const localPhone = (value) => {
  const digits = String(value ?? '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
};
export const mobile = z.preprocess(localPhone, z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number'));
export const optionalMobile = z.preprocess(localPhone, z.string().regex(/^([6-9]\d{9})?$/, 'Enter a valid 10-digit mobile number'));

const EMAIL_MESSAGE = 'Enter a valid email address';
const emailText = z.string({ error: 'Email address is required' }).trim().toLowerCase().max(254, EMAIL_MESSAGE);
export const requiredEmail = emailText.min(1, 'Email address is required').email(EMAIL_MESSAGE);
export const optionalEmail = z.preprocess((v) => v ?? '', z.union([z.literal(''), emailText.email(EMAIL_MESSAGE)], { error: EMAIL_MESSAGE }));

/** Calendar date "YYYY-MM-DD", read as midnight in the business timezone. */
export const calendarDate = (label) => {
  const invalid = `Enter a valid ${label.toLowerCase()}`;
  return z
    .string({ error: `${label} is required` })
    .regex(/^\d{4}-\d{2}-\d{2}$/, invalid)
    .refine((v) => {
      const [y, m, d] = v.split('-').map(Number);
      const date = new Date(Date.UTC(y, m - 1, d));
      return date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
    }, invalid)
    .transform((v) => zonedMidnight(...v.split('-').map(Number)));
};
export const optionalCalendarDate = (label) => z.preprocess((v) => v || null, calendarDate(label).nullable());

/** Same key on a retried submission returns the record already saved. */
export const requestId = z.preprocess(emptyToUndefined, z.uuid('Invalid request id').optional());

/** Standard list query: page, limit, search, sort, order, plus the list's own filters. */
export const listQuery = (sortFields, { sort = sortFields[0], order = 'desc', limit = PAGINATION.DEFAULT_LIMIT, filters = {} } = {}) =>
  z.object({
    page: z.coerce.number().int().min(1).max(100_000).default(PAGINATION.DEFAULT_PAGE),
    limit: z.coerce.number().int().min(1).max(PAGINATION.MAX_LIMIT).default(limit),
    search: z.preprocess(emptyToUndefined, z.string().trim().max(100).optional()),
    sort: z.enum(sortFields).default(sort),
    order: z.enum(['asc', 'desc']).default(order),
    ...filters,
  });

export const optionalFilter = (schema) => z.preprocess(emptyToUndefined, schema.optional());
export const queryDate = optionalFilter(calendarDate('Date'));
export const queryFlag = optionalFilter(z.enum(['true', 'false']).transform((v) => v === 'true'));
