import 'dotenv/config';
import { z } from 'zod';

// Refuse to boot with the placeholder secrets from .env.example.
const secret = (name) =>
  z
    .string({ error: `${name} is required` })
    .min(32, `${name} must be at least 32 characters`)
    .refine((v) => !/change-me/i.test(v), `${name} still uses the placeholder from .env.example`);

/** Express trust proxy: "false" | "true" | hop count | IP list. Must match the real proxy chain. */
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

// Absolute cap on a login session: refreshing never keeps it alive past this.
const SESSION_MAX_AGE_MS = 30 * DURATION_UNITS_MS.d;
const BCRYPT_SALT_ROUNDS = 12;
const isProd = (e) => e.NODE_ENV === 'production';

const envSchema = z
  .object({
    // Fail closed: a host that forgets NODE_ENV gets production behaviour, not debug output.
    NODE_ENV: z.enum(['development', 'production', 'test']).default('production'),
    PORT: z.coerce.number().int().positive().default(5000),
    CLIENT_URL: z.string().default('http://localhost:5173'),
    ADMIN_URL: z.string().default('http://localhost:5174'),
    APP_TIMEZONE: z.string().default('Asia/Kolkata'),
    TRUST_PROXY: trustProxy,

    MONGODB_URI: text,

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
  })
  .refine((e) => e.JWT_ACCESS_SECRET !== e.JWT_REFRESH_SECRET, {
    path: ['JWT_REFRESH_SECRET'],
    message: 'JWT_REFRESH_SECRET must differ from JWT_ACCESS_SECRET',
  })
  // A guessed hop count lets clients forge X-Forwarded-For and dodge the per-IP limits.
  .refine((e) => !isProd(e) || e.TRUST_PROXY !== undefined, {
    path: ['TRUST_PROXY'],
    message: 'TRUST_PROXY is required in production: the number of proxies in front of the API (e.g. 1), or false if none',
  })
  .refine((e) => !isProd(e) || e.MONGODB_URI, { path: ['MONGODB_URI'], message: 'MONGODB_URI is required in production' })
  .refine((e) => !isProd(e) || (e.CLOUDINARY_CLOUD_NAME && e.CLOUDINARY_API_KEY && e.CLOUDINARY_API_SECRET), {
    path: ['CLOUDINARY_CLOUD_NAME'],
    message: 'Cloudinary credentials are required in production',
  })
  .refine((e) => SESSION_MAX_AGE_MS >= durationToMs(e.JWT_REFRESH_EXPIRES_IN), {
    path: ['JWT_REFRESH_EXPIRES_IN'],
    message: 'JWT_REFRESH_EXPIRES_IN must not exceed the 30-day session cap',
  });

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  // Logger depends on env, so fall back to console for boot-time failures.
  console.error('Invalid environment configuration:');
  for (const issue of parsed.error.issues) console.error(`  - ${issue.path.join('.')}: ${issue.message}`);
  process.exit(1);
}

const raw = parsed.data;
// Browsers send Origin lowercase with no trailing slash, so normalise to match.
const origins = (list) => list.split(',').map((o) => o.trim().replace(/\/+$/, '').toLowerCase()).filter(Boolean);

const mailFrom = /your-domain\.com/i.test(raw.MAIL_FROM) ? '' : raw.MAIL_FROM;

export const env = Object.freeze({
  ...raw,
  isProduction: isProd(raw),
  isDevelopment: raw.NODE_ENV === 'development',
  isTest: raw.NODE_ENV === 'test',
  refreshTokenMs: durationToMs(raw.JWT_REFRESH_EXPIRES_IN),
  sessionMaxAgeMs: SESSION_MAX_AGE_MS,
  // Hashing cost is lowered only for the automated tests.
  bcryptSaltRounds: raw.NODE_ENV === 'test' ? 4 : BCRYPT_SALT_ROUNDS,
  cookieSameSite: raw.COOKIE_SAMESITE ?? (isProd(raw) ? 'none' : 'strict'),
  trustProxy: raw.TRUST_PROXY ?? false,
  clientOrigins: [...origins(raw.CLIENT_URL), ...origins(raw.ADMIN_URL)],
  clientUrl: origins(raw.CLIENT_URL)[0] ?? '',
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
