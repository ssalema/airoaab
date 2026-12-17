import { z } from 'zod';

/** Must match server/src/validators. */
export const required = (label, max, min = 1) =>
  z.string().trim().min(1, `${label} is required`).min(min, `${label} must be at least ${min} characters`).max(max, `${label} is too long`);
export const optional = (label, max) => z.string().trim().max(max, `${label} is too long`);
export const choice = (message) => z.string().min(1, message);

/** "+91 98765 43210" or "098765 43210" becomes 10 digits. */
export const localPhone = (value) => {
  const digits = value.replace(/\D/g, '');
  if (digits.length >= 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length >= 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
};

export const contactNumber = z
  .string()
  .trim()
  .min(1, 'Contact number is required')
  .refine((v) => /^(91|0)?[6-9]\d{9}$/.test(v.replace(/\D/g, '')), 'Enter a valid 10-digit contact number');

const EMAIL = 'Enter a valid email address';
export const email = z.string().trim().min(1, 'Email address is required').max(254, EMAIL).pipe(z.email(EMAIL));
export const optionalEmail = z.string().trim().max(254, EMAIL).refine((v) => !v || z.email().safeParse(v).success, EMAIL);
