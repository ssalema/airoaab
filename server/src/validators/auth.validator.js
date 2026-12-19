import { z } from 'zod';
import { weaknessOf } from '../utils/weakPassword.js';

export const username = z
  .string({ error: 'Username is required' })
  .trim()
  .toLowerCase()
  .min(3, 'Username must be at least 3 characters')
  .max(50, 'Username is too long')
  .regex(/^[a-z0-9._@-]+$/, 'Use letters, numbers, dots, hyphens or underscores only');

/**
 * Same rules as the Settings page. bcrypt reads only the first 72 bytes.
 * The last check refuses common, repeated and sequential passwords; the "contains the username"
 * check needs the account, so the places that know it run `weaknessOf` again with it.
 */
export const password = z
  .string({ error: 'Password is required' })
  .min(8, 'Password must be at least 8 characters')
  .refine((v) => Buffer.byteLength(v) <= 72, 'Password is too long')
  .regex(/[a-z]/, 'Password must contain a lowercase letter')
  .regex(/[A-Z]/, 'Password must contain an uppercase letter')
  .regex(/\d/, 'Password must contain a number')
  .superRefine((v, ctx) => {
    const reason = weaknessOf(v);
    if (reason) ctx.addIssue({ code: 'custom', message: reason });
  });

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
