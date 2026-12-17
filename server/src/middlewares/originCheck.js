import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

/** CSRF guard: only the panel may call these. Requests without an Origin header are allowed. */
export function requireTrustedOrigin(req, _res, next) {
  const origin = req.get('origin');
  if (!origin || env.adminOrigins.includes(origin)) return next();
  if (env.clientOrigins.includes(origin)) return next(ApiError.forbidden('Request origin is not allowed'));

  try {
    if (new URL(origin).host === req.get('host')) return next();
  } catch {
    // Invalid origin: refused below.
  }
  return next(ApiError.forbidden('Request origin is not allowed'));
}
