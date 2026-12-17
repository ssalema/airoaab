import crypto from 'node:crypto';
import { rateLimit } from 'express-rate-limit';
import { env } from '../config/env.js';
import { isTrustedDevice } from '../utils/deviceTrust.js';
import { MongoRateLimitStore } from './rateLimitStore.js';

const MIN = 60 * 1000;

const baseOptions = {
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (_req, res, _next, options) =>
    res.status(options.statusCode).json({ success: false, message: options.message, errors: [] }),
};

/** Automated tests send hundreds of requests from one address; they opt back in to check the limits. */
const skipInTests = (skip) => (req, res) =>
  (env.isTest && req.get('x-test-rate-limit') !== 'on') || Boolean(skip?.(req, res));

/** Shared MongoDB counters, so every instance enforces the same limits. */
const limiter = (name, { skip, ...options }) =>
  rateLimit({ ...baseOptions, ...options, skip: skipInTests(skip), store: new MongoRateLimitStore(`rl:${name}`) });

/** Flood guard on every request. In memory, since a MongoDB store would add a write per request. */
export const apiLimiter = rateLimit({
  ...baseOptions,
  windowMs: 15 * MIN,
  limit: 1000,
  skip: skipInTests(),
  message: 'Too many requests, please slow down.',
});

export const loginLimiter = limiter('login', {
  windowMs: 15 * MIN,
  limit: 10,
  skipSuccessfulRequests: true,
  message: 'Too many login attempts. Please try again in 15 minutes.',
});

/**
 * Login throttle for the account itself, which holds even when the attacker's address changes.
 * Browsers that signed in before skip it, so an attacker cannot lock the owner out.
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

/** Lifts the account login block, e.g. after `npm run admin:reset-password`. */
export const clearAccountLoginLimit = (username) => accountLoginLimiter.resetKey(accountKey(username));

export const sensitiveLimiter = limiter('sensitive', {
  windowMs: 15 * MIN,
  limit: 20,
  message: 'Too many attempts. Please try again later.',
});

/** Cookie-based session endpoints (refresh / logout). */
export const sessionLimiter = limiter('session', {
  windowMs: 15 * MIN,
  limit: 100,
  message: 'Too many requests, please slow down.',
});

/** Website forms, per visitor address. */
export const submissionLimiter = limiter('submit', {
  windowMs: 15 * MIN,
  limit: 15,
  message: 'Too many submissions. Please wait a few minutes and try again.',
});

/** Customer IDs run in sequence, so looking them up is throttled against guessing. */
export const lookupLimiter = limiter('lookup', {
  windowMs: 15 * MIN,
  limit: 20,
  message: 'Too many attempts. Please wait a few minutes and try again.',
});

/** Admin changes: generous for real work, a wall for a runaway script. */
export const writeLimiter = limiter('write', {
  windowMs: 15 * MIN,
  limit: 600,
  skip: (req) => ['GET', 'HEAD', 'OPTIONS'].includes(req.method),
  keyGenerator: (req) => `write:${req.user.id}`,
  message: 'Too many changes in a short time. Please wait a few minutes and try again.',
});
