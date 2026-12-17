import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { CUSTOMER_SESSION, REFRESH_COOKIE_NAME, REFRESH_COOKIE_PATH } from '../constants/index.js';

const ISSUER = 'airoaab-api';
const ALGORITHM = 'HS256';

/** `sid` links the token to its session, so ending the session ends the token. */
export function signAccessToken(user, sessionId) {
  return jwt.sign({ username: user.username, sid: sessionId }, env.JWT_ACCESS_SECRET, {
    subject: String(user._id),
    expiresIn: env.JWT_ACCESS_EXPIRES_IN,
    issuer: ISSUER,
    audience: 'access',
    algorithm: ALGORITHM,
  });
}

export function verifyAccessToken(token) {
  return jwt.verify(token, env.JWT_ACCESS_SECRET, { issuer: ISSUER, audience: 'access', algorithms: [ALGORITHM] });
}

export function signRefreshToken(userId, family) {
  return jwt.sign({ fam: family }, env.JWT_REFRESH_SECRET, {
    subject: String(userId),
    expiresIn: env.JWT_REFRESH_EXPIRES_IN,
    issuer: ISSUER,
    audience: 'refresh',
    jwtid: crypto.randomUUID(),
    algorithm: ALGORITHM,
  });
}

export function verifyRefreshToken(token) {
  return jwt.verify(token, env.JWT_REFRESH_SECRET, { issuer: ISSUER, audience: 'refresh', algorithms: [ALGORITHM] });
}

/** Keeps customer tokens apart from admin tokens. */
const CUSTOMER_AUDIENCE = 'customer-verified';
export const signCustomerToken = (customerId) =>
  jwt.sign({}, env.JWT_ACCESS_SECRET, {
    subject: String(customerId),
    expiresIn: CUSTOMER_SESSION,
    issuer: ISSUER,
    audience: CUSTOMER_AUDIENCE,
    algorithm: ALGORITHM,
  });

export const verifyCustomerToken = (token) =>
  jwt.verify(token, env.JWT_ACCESS_SECRET, { issuer: ISSUER, audience: CUSTOMER_AUDIENCE, algorithms: [ALGORITHM] });

export const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

export function refreshCookieOptions() {
  const sameSite = env.cookieSameSite;
  const crossSite = sameSite === 'none';
  return {
    httpOnly: true,
    secure: env.isProduction || crossSite,
    sameSite,
    // Keeps the cookie working where third-party cookies are blocked.
    partitioned: crossSite,
    path: REFRESH_COOKIE_PATH,
    maxAge: env.refreshTokenMs,
  };
}

export function setRefreshCookie(res, token) {
  res.cookie(REFRESH_COOKIE_NAME, token, refreshCookieOptions());
}

export function clearRefreshCookie(res) {
  const { maxAge, ...options } = refreshCookieOptions();
  res.clearCookie(REFRESH_COOKIE_NAME, options);
}
