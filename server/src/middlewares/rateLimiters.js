import crypto from 'node:crypto';
import { rateLimit } from 'express-rate-limit';
import { logger } from '../config/logger.js';
import { isTrustedDevice } from '../utils/deviceTrust.js';
import { MongoRateLimitStore } from './rateLimitStore.js';

const MIN = 60 * 1000;

const baseOptions = {
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (_req, res, _next, options) =>
    res.status(options.statusCode).json({ success: false, message: options.message, errors: [] }),
};

/** Limiter with counters in MongoDB, shared by all server instances. */
const limiter = (name, options) =>
  rateLimit({ ...baseOptions, ...options, store: new MongoRateLimitStore(`rl:${name}`) });

/** Limit on every request. In memory, to avoid a database write each time. */
export const apiLimiter = rateLimit({
  ...baseOptions,
  windowMs: 15 * MIN,
  limit: 1000,
  message: 'Too many requests, please slow down.',
});

export const loginLimiter = limiter('login', {
  windowMs: 15 * MIN,
  limit: 10,
  skipSuccessfulRequests: true,
  message: 'Too many login attempts. Please try again in 15 minutes.',
});

/**
 * Login limit per account, even if the attacker's IP changes.
 * Known browsers skip it, so the owner is not locked out.
 */
const accountKey = (username) =>
  `account:${crypto.createHash('sha256').update(String(username ?? '').trim().toLowerCase()).digest('hex')}`;

export const accountLoginLimiter = limiter('account', {
  windowMs: 60 * MIN,
  limit: 30,
  skipSuccessfulRequests: true,
  skip: (req) => isTrustedDevice(req, req.body?.username),
  keyGenerator: (req) => accountKey(req.body?.username),
  message: 'Too many failed sign-in attempts. Please try again later.',
});

/** Removes the login block of an account. */
export const clearAccountLoginLimit = (username) => accountLoginLimiter.resetKey(accountKey(username));

export const sensitiveLimiter = limiter('sensitive', {
  windowMs: 15 * MIN,
  limit: 20,
  message: 'Too many attempts. Please try again later.',
});

/** Refresh and logout. */
export const sessionLimiter = limiter('session', {
  windowMs: 15 * MIN,
  limit: 100,
  message: 'Too many requests, please slow down.',
});

/** Website forms, per IP address. */
export const submissionLimiter = limiter('submit', {
  windowMs: 15 * MIN,
  limit: 15,
  message: 'Too many submissions. Please wait a few minutes and try again.',
});

const HOUR = 60 * MIN;

/** Forms of one known customer, from any IP address. */
export const customerLimiter = limiter('customer', {
  windowMs: HOUR,
  limit: 20,
  skip: (req) => !req.customer,
  keyGenerator: (req) => String(req.customer._id),
  message: 'Too many submissions. Please wait a while and try again.',
});

/**
 * Limit for the whole website on submissions from unknown people.
 * Refused forms are not counted.
 */
const siteLimiter = (name, options) =>
  limiter(`site-${name}`, {
    windowMs: HOUR,
    limit: 100,
    skipFailedRequests: true,
    keyGenerator: () => 'all',
    message: 'We are receiving too many submissions right now. Please try again later, or contact us.',
    handler: (req, res, next, used) => {
      if (req.rateLimit.used === req.rateLimit.limit + 1) logger.error(`Hourly website limit reached: ${name}. Possible attack`);
      baseOptions.handler(req, res, next, used);
    },
    ...options,
  });
export const newCustomerLimiter = siteLimiter('new-customers', { skip: (req) => Boolean(req.customer) });
export const enquiryLimiter = siteLimiter('enquiries');

/** Slows down guessing of customer details. */
export const lookupLimiter = limiter('lookup', {
  windowMs: 15 * MIN,
  limit: 20,
  message: 'Too many attempts. Please wait a few minutes and try again.',
});

export const dailyLookupLimiter = limiter('lookup-day', {
  windowMs: 24 * HOUR,
  limit: 200,
  message: 'Too many attempts today. Please try again tomorrow, or contact us.',
});

/** OTP checks. Wrong OTPs are also limited per customer. */
export const codeLimiter = limiter('code', {
  windowMs: 15 * MIN,
  limit: 30,
  message: 'Too many attempts. Please wait a few minutes and try again.',
});

/** Admin changes. */
export const writeLimiter = limiter('write', {
  windowMs: 15 * MIN,
  limit: 600,
  skip: (req) => ['GET', 'HEAD', 'OPTIONS'].includes(req.method),
  keyGenerator: (req) => `write:${req.user.id}`,
  message: 'Too many changes in a short time. Please wait a few minutes and try again.',
});
