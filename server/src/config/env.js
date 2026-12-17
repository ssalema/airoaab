import 'dotenv/config';
import { z } from 'zod';

// Refuse the placeholder secrets from .env.example.
const secret = (name) =>
  z
    .string({ error: `${name} is required` })
    .min(32, `${name} must be at least 32 characters`)
    .refine((v) => !/change-me/i.test(v), `${name} still uses the placeholder from .env.example`);

/** "false" | "true" | number of proxies | IP list. Must match the real setup. */
const trustProxy = z
  .string()
  .trim()
  .optional()
  .transform((v) => {
    if (v === undefined || v === '') return undefined;
    if (v === 'true') return true;
    if (v === 'false') return false;
    if (/^\d+$/.test(v)) return Number(v);
    return v.split(',').map((s) => s.trim()).filter(Boolean);
  });

const DURATION_UNITS_MS = { s: 1000, m: 60 * 1000, h: 60 * 60 * 1000, d: 24 * 60 * 60 * 1000 };
const duration = z.string().trim().regex(/^[1-9]\d*[smhd]$/, 'must be a duration like 15m, 12h or 7d');
const durationToMs = (v) => Number(v.slice(0, -1)) * DURATION_UNITS_MS[v.slice(-1)];
const text = z.string().trim().optional().default('');

// Maximum length of a login session, even with refreshes.
const SESSION_MAX_AGE_MS = 30 * DURATION_UNITS_MS.d;
const BCRYPT_SALT_ROUNDS = 12;
const isProd = (e) => e.NODE_ENV === 'production';

const envSchema = z
  .object({
    // If NODE_ENV is missing, use the safer production mode.
    NODE_ENV: z.enum(['development', 'production']).default('production'),
    PORT: z.coerce.number().int().positive().default(5000),
    CLIENT_URL: z.string().default('http://localhost:5173'),
    ADMIN_URL: z.string().default('http://localhost:5174'),
    APP_TIMEZONE: z.string().default('Asia/Kolkata'),
    TRUST_PROXY: trustProxy,

    MONGODB_URI: z.string({ error: 'MONGODB_URI is required' }).trim().min(1, 'MONGODB_URI is required'),

    JWT_ACCESS_SECRET: secret('JWT_ACCESS_SECRET'),
    JWT_REFRESH_SECRET: secret('JWT_REFRESH_SECRET'),
    JWT_ACCESS_EXPIRES_IN: duration.default('15m'),
    JWT_REFRESH_EXPIRES_IN: duration.default('7d'),
    COOKIE_SAMESITE: z.preprocess((v) => v || undefined, z.enum(['lax', 'strict', 'none']).optional()),

    CLOUDINARY_CLOUD_NAME: text,
    CLOUDINARY_API_KEY: text,
    CLOUDINARY_API_SECRET: text,
    CLOUDINARY_FOLDER: z.string().default('airoaab'),

    MAIL_FROM: text,
    MAIL_REPLY_TO: text,
    SMTP_HOST: text,
    SMTP_PORT: z.preprocess((v) => v || undefined, z.coerce.number().int().positive().optional()),
    SMTP_USER: text,
    SMTP_PASS: text,

    TURNSTILE_SECRET_KEY: text,
  })
  .refine((e) => e.JWT_ACCESS_SECRET !== e.JWT_REFRESH_SECRET, {
    path: ['JWT_REFRESH_SECRET'],
    message: 'JWT_REFRESH_SECRET must differ from JWT_ACCESS_SECRET',
  })
  // A wrong value lets clients fake their IP and avoid the rate limits.
  .refine((e) => !isProd(e) || e.TRUST_PROXY !== undefined, {
    path: ['TRUST_PROXY'],
    message: 'TRUST_PROXY is required in production: the number of proxies in front of the API (e.g. 1), or false if none',
  })
  .refine((e) => !isProd(e) || (e.CLOUDINARY_CLOUD_NAME && e.CLOUDINARY_API_KEY && e.CLOUDINARY_API_SECRET), {
    path: ['CLOUDINARY_CLOUD_NAME'],
    message: 'Cloudinary credentials are required in production',
  })
  // Refuse Cloudflare's test keys.
  .refine((e) => !isProd(e) || (e.TURNSTILE_SECRET_KEY && !/^[123]x0{10}/.test(e.TURNSTILE_SECRET_KEY)), {
    path: ['TURNSTILE_SECRET_KEY'],
    message: 'A real Cloudflare Turnstile secret key is required in production',
  })
  .refine((e) => SESSION_MAX_AGE_MS >= durationToMs(e.JWT_REFRESH_EXPIRES_IN), {
    path: ['JWT_REFRESH_EXPIRES_IN'],
    message: 'JWT_REFRESH_EXPIRES_IN must not exceed the 30-day session cap',
  });

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  // The logger needs env, so use the console here.
  console.error('Invalid environment configuration:');
  for (const issue of parsed.error.issues) console.error(`  - ${issue.path.join('.')}: ${issue.message}`);
  process.exit(1);
}

const raw = parsed.data;
// Match the browser's format: lowercase, no trailing slash.
const origins = (list) => list.split(',').map((o) => o.trim().replace(/\/+$/, '').toLowerCase()).filter(Boolean);

const mailFrom = /your-domain\.com/i.test(raw.MAIL_FROM) ? '' : raw.MAIL_FROM;

export const env = Object.freeze({
  ...raw,
  isProduction: isProd(raw),
  isDevelopment: raw.NODE_ENV === 'development',
  refreshTokenMs: durationToMs(raw.JWT_REFRESH_EXPIRES_IN),
  sessionMaxAgeMs: SESSION_MAX_AGE_MS,
  bcryptSaltRounds: BCRYPT_SALT_ROUNDS,
  cookieSameSite: raw.COOKIE_SAMESITE ?? (isProd(raw) ? 'none' : 'strict'),
  trustProxy: raw.TRUST_PROXY ?? false,
  clientOrigins: origins(raw.CLIENT_URL),
  adminOrigins: origins(raw.ADMIN_URL),
  cloudinaryEnabled: Boolean(raw.CLOUDINARY_CLOUD_NAME && raw.CLOUDINARY_API_KEY && raw.CLOUDINARY_API_SECRET),
  mail: Object.freeze({
    enabled: Boolean(mailFrom && raw.SMTP_HOST),
    from: mailFrom,
    replyTo: raw.MAIL_REPLY_TO,
    host: raw.SMTP_HOST,
    port: raw.SMTP_PORT ?? 587,
    user: raw.SMTP_USER,
    pass: raw.SMTP_PASS,
  }),
});
