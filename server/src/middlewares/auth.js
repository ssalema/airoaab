import { AdminUser } from '../models/AdminUser.js';
import { Customer } from '../models/Customer.js';
import { RefreshToken } from '../models/RefreshToken.js';
import { ApiError } from '../utils/ApiError.js';
import { verifyAccessToken, verifyCustomerToken } from '../utils/tokens.js';

/** User and session cache. Other server instances see a sign-out after this time. */
const AUTH_CACHE_TTL_MS = 15 * 1000;
const AUTH_CACHE_MAX_ENTRIES = 1000;
const authCache = new Map();
// Increased on every invalidation, so outdated lookups are not cached.
let generation = 0;

async function cachedLookup(key, load) {
  const hit = authCache.get(key);
  if (hit && hit.expiresAt > Date.now()) return hit.value;

  const startedIn = generation;
  const value = await load();
  // Signed out or changed while loading: do not cache.
  if (startedIn !== generation) return value;
  if (authCache.size >= AUTH_CACHE_MAX_ENTRIES) authCache.clear();
  if (value) authCache.set(key, { value, expiresAt: Date.now() + AUTH_CACHE_TTL_MS });
  else authCache.delete(key);
  return value;
}

/** Call after ending sessions or changing the username or password. */
export function invalidateAuthCache() {
  generation += 1;
  authCache.clear();
}

const loadAuthUser = (id) =>
  cachedLookup(`user:${id}`, () => AdminUser.findById(id).select('username passwordChangedAt').lean());

/** A session is active while it has an unrevoked refresh token. */
const isSessionActive = (sessionId) =>
  cachedLookup(`session:${sessionId}`, async () =>
    Boolean(await RefreshToken.exists({ family: sessionId, revokedAt: null, expiresAt: { $gt: new Date() } })),
  );

/** Write lastSeenAt at most once a minute. */
const LAST_SEEN_INTERVAL_MS = 60 * 1000;
const lastSeenWrites = new Map();

function touchLastSeen(userId) {
  const nowMs = Date.now();
  if (nowMs - (lastSeenWrites.get(userId) ?? 0) < LAST_SEEN_INTERVAL_MS) return;
  if (lastSeenWrites.size >= AUTH_CACHE_MAX_ENTRIES) lastSeenWrites.clear();
  lastSeenWrites.set(userId, nowMs);
  // A failed write must not fail the request.
  AdminUser.updateOne({ _id: userId }, { $set: { lastSeenAt: new Date(nowMs) } }).catch(() => {});
}

/** Requires a valid admin token, issued after the last password change. */
export async function authenticate(req, _res, next) {
  try {
    const header = req.get('authorization') ?? '';
    const [scheme, token] = header.split(' ');
    if (scheme !== 'Bearer' || !token) throw ApiError.unauthorized();

    const payload = verifyAccessToken(token);
    if (!payload.sid) throw ApiError.unauthorized('Session is no longer valid. Please sign in again');

    const [user, sessionActive] = await Promise.all([loadAuthUser(payload.sub), isSessionActive(payload.sid)]);
    if (!user) throw ApiError.unauthorized('Account no longer exists');
    if (!sessionActive) throw ApiError.unauthorized('Session is no longer valid. Please sign in again');

    if (user.passwordChangedAt && payload.iat * 1000 < user.passwordChangedAt.getTime() - 1000) {
      throw ApiError.unauthorized('Password was changed. Please sign in again');
    }

    req.user = {
      id: String(user._id),
      username: user.username,
      name: user.username,
      sessionId: payload.sid,
      ip: req.ip,
    };
    touchLastSeen(req.user.id);
    next();
  } catch (err) {
    next(err);
  }
}

/** Reads the customer's token into `req.customer`. No token is fine; an invalid one is refused. */
export async function customerSession(req, _res, next) {
  try {
    const [scheme, token] = (req.get('authorization') ?? '').split(' ');
    if (!scheme) return next();
    let payload;
    try {
      payload = verifyCustomerToken(scheme === 'Bearer' ? token : '');
    } catch {
      throw ApiError.unauthorized('Your session has ended. Please enter your details again.');
    }
    const customer = await Customer.findById(payload.sub).lean();
    if (!customer) throw ApiError.unauthorized('Your session has ended. Please enter your details again.');
    req.customer = customer;
    return next();
  } catch (err) {
    return next(err);
  }
}

export const requireCustomer = [
  customerSession,
  (req, _res, next) => next(req.customer ? undefined : ApiError.unauthorized('Please enter your Customer ID first.')),
];
