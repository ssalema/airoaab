import crypto from 'node:crypto';
import bcrypt from 'bcrypt';
import { AdminUser } from '../models/AdminUser.js';
import { RefreshToken } from '../models/RefreshToken.js';
import { ApiError } from '../utils/ApiError.js';
import { inTransaction } from '../utils/concurrency.js';
import { weaknessOf } from '../utils/weakPassword.js';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { logActivity } from './activity.service.js';
import { removeAsset, storeFile } from './storage.service.js';
import { hashToken, signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/tokens.js';
import { invalidateAuthCache } from '../middlewares/auth.js';

/** Reusing a replaced token within this time is fine (parallel tabs, lost response). */
const ROTATION_GRACE_MS = 2 * 60 * 1000;
/** Longer limit, only if no newer token was used (the browser never got it). */
const LOST_RESPONSE_GRACE_MS = 30 * 60 * 1000;
/** More reuses than this count as theft. */
const MAX_GRACE_USES = 10;

// Compared when the user does not exist, so the response time gives nothing away.
const dummyHash = bcrypt.hash(crypto.randomUUID(), env.bcryptSaltRounds);

const clientUserAgent = (meta) => meta.userAgent?.slice(0, 300) ?? '';
const clientIp = (meta) => meta.ip?.slice(0, 60) ?? '';
const logAccount = (action, summary, user, meta) =>
  logActivity({ action: `auth.${action}`, entity: 'account', entityId: user._id, label: 'Admin account', summary, ip: clientIp(meta), actor: { name: user.username } });

function saveSession(user, meta, family, refreshToken, startedAt, { viaGrace = false } = {}) {
  return RefreshToken.create({
    viaGrace,
    user: user._id,
    tokenHash: hashToken(refreshToken),
    family,
    sessionStartedAt: startedAt,
    // Never go past the session's maximum length.
    expiresAt: new Date(Math.min(Date.now() + env.refreshTokenMs, startedAt.getTime() + env.sessionMaxAgeMs)),
    userAgent: clientUserAgent(meta),
    ip: clientIp(meta),
  });
}

async function createSession(user, meta, family = crypto.randomUUID()) {
  const refreshToken = signRefreshToken(user._id, family);
  await saveSession(user, meta, family, refreshToken, new Date());
  return { refreshToken, family };
}

export async function login({ username, password }, meta) {
  const user = await AdminUser.findOne({ username }).select('+password');
  const valid = user ? await user.comparePassword(password) : await bcrypt.compare(password, await dummyHash);

  if (!user || !valid) {
    // Do not log the username: people sometimes type their password there.
    logger.warn('Failed login attempt', { knownAccount: Boolean(user), ip: meta.ip });
    throw ApiError.unauthorized('Invalid username or password');
  }

  user.lastLoginAt = new Date();
  user.lastSeenAt = user.lastLoginAt;
  const [, { refreshToken, family }] = await Promise.all([user.save({ validateModifiedOnly: true }), createSession(user, meta)]);

  // Stop if the password was changed during this login.
  const latest = await AdminUser.findById(user._id).select('passwordChangedAt').lean();
  if (latest?.passwordChangedAt?.getTime() !== user.passwordChangedAt?.getTime()) {
    await RefreshToken.updateMany({ family, revokedAt: null }, { revokedAt: new Date() });
    throw ApiError.unauthorized('Invalid username or password');
  }
  logAccount('login', 'Signed in', user, meta);
  return { user: user.toJSON(), accessToken: signAccessToken(user, family), refreshToken };
}

/**
 * A reused token must come from the same browser.
 * The IP is not compared, because it changes on mobile connections.
 */
async function sameClientAsRotation(stored, meta) {
  const successor = await RefreshToken.findOne({ tokenHash: stored.replacedBy }).select('userAgent').lean();
  return Boolean(successor) && (successor.userAgent ?? '') === clientUserAgent(meta);
}

/** True if a newer token of this session was already used. */
const usedSinceRotation = (stored) =>
  RefreshToken.exists({ family: stored.family, _id: { $ne: stored._id }, revokedAt: { $gt: stored.revokedAt }, replacedBy: { $ne: null } });

/** Counts one reuse. Returns false when the limit is reached. */
async function claimGraceUse(stored) {
  const { modifiedCount } = await RefreshToken.updateOne(
    { _id: stored._id, graceUses: { $not: { $gte: MAX_GRACE_USES } } },
    { $inc: { graceUses: 1 } },
  );
  return modifiedCount === 1;
}

export async function refresh(rawToken, meta) {
  if (!rawToken) throw ApiError.unauthorized('No active session');

  let payload;
  try {
    payload = verifyRefreshToken(rawToken);
  } catch {
    throw ApiError.unauthorized('Session expired. Please sign in again');
  }

  const [found, user] = await Promise.all([
    RefreshToken.findOne({ tokenHash: hashToken(rawToken) }),
    AdminUser.findById(payload.sub),
  ]);
  let stored = found;
  let lostRace = false;
  const startedAt = stored?.sessionStartedAt ?? stored?.createdAt;
  if (!stored || stored.expiresAt < new Date() || Date.now() - startedAt.getTime() >= env.sessionMaxAgeMs) {
    throw ApiError.unauthorized('Session expired. Please sign in again');
  }
  if (!user) throw ApiError.unauthorized('Account no longer exists');

  if (!stored.revokedAt) {
    const rotated = await rotate(stored, user, meta, startedAt);
    if (rotated) return rotated;
    // Another request replaced or revoked this token first.
    stored = await RefreshToken.findById(stored._id);
    // Signed out or password changed: the session is over.
    if (!stored?.replacedBy) throw ApiError.unauthorized('Session is no longer valid. Please sign in again');
    lostRace = true;
  }

  // Requests that raced each other do not count as a reuse.
  const sinceRotation = Date.now() - stored.revokedAt.getTime();
  const withinGrace =
    stored.replacedBy &&
    sinceRotation < LOST_RESPONSE_GRACE_MS &&
    (sinceRotation < ROTATION_GRACE_MS || !(await usedSinceRotation(stored))) &&
    (await sameClientAsRotation(stored, meta)) &&
    (lostRace || (await claimGraceUse(stored)));
  if (withinGrace) {
    // Another tab refreshed first, or the response was lost: issue a new token.
    const issued = await issueInActiveFamily(stored, user, meta, startedAt);
    if (issued) return issued;
  }
  // Likely stolen: end the whole session.
  await RefreshToken.updateMany({ family: stored.family, revokedAt: null }, { revokedAt: new Date() });
  invalidateAuthCache();
  logger.warn('Refresh token reuse detected', { userId: String(user._id), ip: meta.ip });
  throw ApiError.unauthorized('Session is no longer valid. Please sign in again');
}

const sessionResult = (user, family, refreshToken) => ({ user: user.toJSON(), accessToken: signAccessToken(user, family), refreshToken });

/**
 * Replaces a token, or returns null if another request did it first.
 * Saves the new token before revoking the old one, so a sign-out always finds it.
 */
async function rotate(stored, user, meta, startedAt) {
  const refreshToken = signRefreshToken(user._id, stored.family);
  const successor = await saveSession(user, meta, stored.family, refreshToken, startedAt);
  const { modifiedCount } = await RefreshToken.updateOne(
    { _id: stored._id, revokedAt: null },
    { $set: { revokedAt: new Date(), replacedBy: hashToken(refreshToken) } },
  );
  if (modifiedCount === 1) return sessionResult(user, stored.family, refreshToken);
  await RefreshToken.deleteOne({ _id: successor._id });
  return null;
}

/**
 * Issues a token only if the session is still active.
 * Saves before checking, so a sign-out in between still revokes it.
 */
async function issueInActiveFamily(stored, user, meta, startedAt) {
  const refreshToken = signRefreshToken(user._id, stored.family);
  const issued = await saveSession(user, meta, stored.family, refreshToken, startedAt, { viaGrace: true });
  if (await RefreshToken.exists({ family: stored.family, revokedAt: null, viaGrace: { $ne: true }, _id: { $ne: issued._id } })) {
    return sessionResult(user, stored.family, refreshToken);
  }
  await RefreshToken.deleteOne({ _id: issued._id });
  return null;
}

/** Ends the session and its access tokens. */
export async function logout(rawToken) {
  if (!rawToken) return;
  const stored = await RefreshToken.findOne({ tokenHash: hashToken(rawToken) }).select('family').lean();
  if (!stored) return;
  await RefreshToken.updateMany({ family: stored.family, revokedAt: null }, { revokedAt: new Date() });
  invalidateAuthCache();
}

/** Changes the username and photo. */
export async function updateProfile(userId, { username, removeAvatar }, file) {
  const uploaded = file ? await storeFile(file, { folder: 'admin', maxWidth: 512 }) : null;
  let user;
  let previous;
  try {
    await inTransaction(async (session) => {
      user = await AdminUser.findById(userId).session(session);
      if (!user) throw ApiError.notFound('Account not found');
      previous = user.avatar?.toObject?.() ?? null;
      user.username = username;
      if (uploaded) user.avatar = uploaded;
      else if (removeAvatar) user.avatar = {};
      await user.save({ session });
    });
  } catch (err) {
    await removeAsset(uploaded);
    throw err;
  }
  if (uploaded || removeAvatar) await removeAsset(previous);
  invalidateAuthCache();
  return user.toJSON();
}

/** Changes the password, signs out every session and starts a new one for this browser. */
export async function changePassword(userId, { currentPassword, newPassword }, meta) {
  const user = await AdminUser.findById(userId).select('+password');
  if (!user) throw ApiError.notFound('Account not found');
  if (!(await user.comparePassword(currentPassword))) {
    const message = 'Current password is incorrect';
    throw ApiError.badRequest(message, [{ field: 'currentPassword', message }]);
  }
  const weakness = weaknessOf(newPassword, { username: user.username });
  if (weakness) throw ApiError.badRequest(weakness, [{ field: 'newPassword', message: weakness }]);
  if (await user.comparePassword(newPassword)) {
    const message = 'New password must be different from the current one';
    throw ApiError.badRequest(message, [{ field: 'newPassword', message }]);
  }
  user.password = newPassword;
  await user.save();
  await RefreshToken.updateMany({ user: user._id, revokedAt: null }, { revokedAt: new Date() });
  invalidateAuthCache();
  logAccount('password', 'Password changed', user, meta);
  const { refreshToken, family } = await createSession(user, meta);
  return sessionResult(user, family, refreshToken);
}
