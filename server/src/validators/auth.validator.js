import { z } from 'zod';

export const username = z
  .string({ error: 'Username is required' })
  .trim()
  .toLowerCase()
  .min(3, 'Username must be at least 3 characters')
  .max(50, 'Username is too long')
  .regex(/^[a-z0-9._@-]+$/, 'Use letters, numbers, dots, hyphens or underscores only');

/** The same three rules the Settings page shows. bcrypt reads only the first 72 bytes. */
export const password = z
  .string({ error: 'Password is required' })
  .min(8, 'At least 8 characters')
  .refine((v) => Buffer.byteLength(v) <= 72, 'Password is too long')
  .refine((v) => /[A-Za-z]/.test(v), 'Must contain a letter')
  .refine((v) => /\d/.test(v), 'Must contain a number');

export const loginSchema = z.object({
  username: z.string({ error: 'Username is required' }).trim().toLowerCase().min(1, 'Username is required').max(50),
  password: z.string({ error: 'Password is required' }).min(1, 'Password is required').max(200),
});

export const profileSchema = z.object({ username, removeAvatar: z.boolean().default(false) });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string({ error: 'Current password is required' }).min(1, 'Current password is required').max(200),
    newPassword: password,
    confirmPassword: z.string({ error: 'Confirm the new password' }),
  })
  .refine((v) => v.newPassword === v.confirmPassword, { path: ['confirmPassword'], message: 'Passwords do not match' });
