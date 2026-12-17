import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { ApiError } from '../utils/ApiError.js';

const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const TIMEOUT_MS = 10_000;
/** Errors caused by the visitor's token. Other failures are on our side or Cloudflare's. */
const BAD_TOKEN = ['missing-input-response', 'invalid-input-response', 'timeout-or-duplicate'];

const refused = () => ApiError.forbidden('The security check was not completed. Please try again.');
const unavailable = () => ApiError.unavailable('The security check is not available right now. Please try again in a minute, or contact us.');

async function siteverify(token) {
  try {
    const res = await fetch(VERIFY_URL, {
      method: 'POST',
      body: new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY, response: token }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    return await res.json();
  } catch (err) {
    logger.error('Cloudflare Turnstile could not be reached', { error: err.message });
    throw unavailable();
  }
}

/** Checks the Turnstile token. It is sent in a header, so a bad request is refused before its file is read. */
export async function requireCaptcha(req, _res, next) {
  try {
    if (!env.TURNSTILE_SECRET_KEY) return next();
    const token = req.get('x-captcha-token') ?? '';
    if (!token || token.length > 2048) throw refused();
    const { success, 'error-codes': codes = [] } = await siteverify(token);
    if (success) return next();
    if (codes.some((code) => BAD_TOKEN.includes(code))) throw refused();
    logger.error('Cloudflare Turnstile refused the check: is TURNSTILE_SECRET_KEY right?', { codes });
    throw unavailable();
  } catch (err) {
    return next(err);
  }
}

/** Known customers already passed the check. */
export const requireCaptchaFromStrangers = (req, res, next) => (req.customer ? next() : requireCaptcha(req, res, next));
