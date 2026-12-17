import { z } from 'zod';

/** Same rules and messages as the server (server/src/validators). */
export const required = (label, max, min = 1) =>
  z.string().trim().min(1, `${label} is required`).min(min, `${label} must be at least ${min} characters`).max(max, `${label} is too long`);
export const optional = (label, max) => z.string().trim().max(max, `${label} is too long`);
export const choice = (message) => z.string().min(1, message);

export const mobile = z
  .string()
  .trim()
  .min(1, 'Mobile number is required')
  .refine((v) => /^(91|0)?[6-9]\d{9}$/.test(v.replace(/\D/g, '')), 'Enter a valid 10-digit mobile number');

const EMAIL = 'Enter a valid email address';
export const email = z.string().trim().min(1, 'Email address is required').max(254, EMAIL).pipe(z.email(EMAIL));
export const optionalEmail = z.string().trim().max(254, EMAIL).refine((v) => !v || z.email().safeParse(v).success, EMAIL);
