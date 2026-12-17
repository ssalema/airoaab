/**
 * OTPs for BlueAab customers. A contact number or Customer ID only says who someone claims to be.
 * The OTP sent to the registered email address proves it, before any detail is shown.
 */
import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { CUSTOMER_CODE } from '../constants/index.js';
import { countHit } from '../middlewares/rateLimitStore.js';
import { CustomerCode } from '../models/CustomerCode.js';
import { ApiError } from '../utils/ApiError.js';
import { maskEmail } from '../utils/mask.js';
import { sendCustomerCode } from './email.service.js';

const { TTL_MS, RESEND_MS, MAX_ATTEMPTS, BLOCK_MS, MAX_PER_HOUR, MAX_PER_HOUR_ALL } = CUSTOMER_CODE;
const HOUR = 60 * 60 * 1000;

// Own key, so an OTP hash cannot be confused with another signature.
const KEY = crypto.createHmac('sha256', env.JWT_ACCESS_SECRET).update('customer-codes-v1').digest();
const hashCode = (challenge, code) => crypto.createHmac('sha256', KEY).update(`${challenge}.${code}`).digest('hex');

const codeError = (status, message) => new ApiError(status, message, [{ field: 'code', message }]);
const expired = () => codeError(410, 'This OTP has expired. Please request a new one.');
const tooMany = (message, retryAfter) => Object.assign(new ApiError(429, message), { retryAfter });
const blocked = (until) =>
  tooMany('Too many incorrect OTP attempts. OTP verification is blocked for 10 minutes.', Math.max(1, Math.ceil((until - Date.now()) / 1000)));
const justSent = () => tooMany('An OTP was sent less than a minute ago. Please wait a moment before requesting another one.', RESEND_MS / 1000);

const isBlocked = (record) => record?.blockedUntil > new Date();

/** Limits per customer and for the whole website, so changing the IP address does not help. */
async function assertMaySend(id) {
  const record = await CustomerCode.findById(id).lean();
  if (isBlocked(record)) throw blocked(record.blockedUntil);
  if ((await countHit('code-wait', id, RESEND_MS)) > 1) throw justSent();
  if ((await countHit('code-customer', id, HOUR)) > MAX_PER_HOUR) {
    throw new ApiError(429, 'Too many OTPs were requested. Please try again in an hour, or contact us.');
  }
  const total = await countHit('code-all', 'all', HOUR);
  if (total > MAX_PER_HOUR_ALL) {
    if (total === MAX_PER_HOUR_ALL + 1) logger.error('Hourly limit of customer OTPs reached. Possible attack');
    throw new ApiError(429, 'We cannot send an OTP right now. Please try again later, or contact us.');
  }
}

/** Replaces the customer's OTP, unless a block started meanwhile. Earlier wrong tries still count. */
async function saveCode(_id, challenge, codeHash) {
  const now = new Date();
  const expiresAt = new Date(now.getTime() + TTL_MS);
  const purgeAt = new Date(expiresAt.getTime() + BLOCK_MS);
  // Kept while recent. An ended block starts again at 0.
  const attempts = { $cond: [{ $and: [{ $gt: ['$purgeAt', now] }, { $not: ['$blockedUntil'] }] }, '$attempts', 0] };
  try {
    await CustomerCode.findOneAndUpdate(
      { _id, blockedUntil: { $not: { $gt: now } } },
      [{ $set: { challenge, codeHash, attempts, expiresAt, blockedUntil: null, purgeAt } }],
      { upsert: true, updatePipeline: true },
    );
  } catch (err) {
    if (err?.code !== 11000) throw err;
    // The record exists but did not match: it was blocked or created at the same moment.
    const record = await CustomerCode.findById(_id).lean();
    throw isBlocked(record) ? blocked(record.blockedUntil) : justSent();
  }
}

/** Emails a new OTP. Returns what the form needs to ask for it. */
export async function startVerification(customer) {
  if (!customer.email) {
    throw ApiError.conflict('There is no email address on your customer profile, so we cannot send you an OTP. Please contact us.');
  }
  await assertMaySend(String(customer._id));
  const challenge = crypto.randomBytes(24).toString('base64url');
  const code = String(crypto.randomInt(1_000_000)).padStart(6, '0');
  await saveCode(customer._id, challenge, hashCode(challenge, code));
  await sendCustomerCode(customer, code);
  return { challenge, sentTo: maskEmail(customer.email), expiresIn: TTL_MS / 1000, resendIn: RESEND_MS / 1000 };
}

/** Checks an OTP and returns its customer's id. Each OTP works once. */
export async function checkCode({ challenge, code }) {
  const now = new Date();
  const blockEnds = new Date(now.getTime() + BLOCK_MS);
  const tries = { $add: ['$attempts', 1] };
  const isLast = { $gte: [tries, MAX_ATTEMPTS] };
  // Counted before comparing, so tries sent at the same moment cannot pass the limit.
  const record = await CustomerCode.findOneAndUpdate(
    { challenge, expiresAt: { $gt: now }, blockedUntil: null },
    [{ $set: { attempts: tries, blockedUntil: { $cond: [isLast, blockEnds, null] }, purgeAt: { $cond: [isLast, blockEnds, '$purgeAt'] } } }],
    { returnDocument: 'after', updatePipeline: true },
  ).lean();
  if (!record) {
    const known = await CustomerCode.findOne({ challenge }).lean();
    throw isBlocked(known) ? blocked(known.blockedUntil) : expired();
  }
  if (!crypto.timingSafeEqual(Buffer.from(hashCode(challenge, code)), Buffer.from(record.codeHash))) {
    if (record.blockedUntil) throw blocked(record.blockedUntil);
    const left = MAX_ATTEMPTS - record.attempts;
    throw codeError(400, `This OTP is incorrect. ${left} ${left === 1 ? 'attempt' : 'attempts'} left.`);
  }
  // Also ends a block that this last, correct try has just set.
  const { deletedCount } = await CustomerCode.deleteOne({ _id: record._id, challenge });
  if (!deletedCount) throw expired();
  return record._id;
}
