/**
 * Customer IDs, e.g. CUST48291736: prefix + 8 random digits.
 * Ticket numbers, e.g. INST261219001: prefix + YYMMDD + a running number.
 * The running number has one counter per module and day, and is never reused.
 */
import crypto from 'node:crypto';
import { NUMBERING } from '../constants/index.js';
import { Counter } from '../models/Counter.js';
import { Customer } from '../models/Customer.js';
import { InstallationRequest } from '../models/InstallationRequest.js';
import { NumberingSetting } from '../models/NumberingSetting.js';
import { ServiceRequest } from '../models/ServiceRequest.js';
import { ApiError } from '../utils/ApiError.js';
import { inTransaction } from '../utils/concurrency.js';
import { appDateStamp } from '../utils/timezone.js';
import { logActivity } from './activity.service.js';

/** Checks if a number is already used. */
const IS_USED = {
  customer: (number) => Customer.exists({ customerId: number }),
  installation: (number) => InstallationRequest.exists({ number }),
  service: (number) => ServiceRequest.exists({ number }),
};

const RANDOM_DIGITS = 8;

/** The running number starts again at 1 each day. */
const counterKey = (module, date) => `${module}:${appDateStamp(date)}`;

const formatCustomerId = (prefix, digits) => `${prefix}${digits}`;
const formatTicket = ({ prefix, digits }, seq, date) => `${prefix}${appDateStamp(date)}${String(seq).padStart(digits, '0')}`;

async function upsertRetry(run) {
  try {
    return await run();
  } catch (err) {
    // Another request created it at the same time: run again.
    if (err?.code !== 11000) throw err;
    return run();
  }
}

const getSetting = async (module) =>
  (await NumberingSetting.findOne({ module }).lean()) ??
  upsertRetry(() =>
    NumberingSetting.findOneAndUpdate(
      { module },
      { $setOnInsert: { module, prefix: NUMBERING[module].prefix, digits: 3 } },
      { upsert: true, returnDocument: 'after' },
    ).lean(),
  );

const increment = async (key) =>
  (await upsertRetry(() => Counter.findByIdAndUpdate(key, { $inc: { seq: 1 } }, { upsert: true, returnDocument: 'after' }).lean())).seq;

/** Never starts with 0, so it always has 8 digits. */
const randomNumber = () => crypto.randomInt(10 ** (RANDOM_DIGITS - 1), 10 ** RANDOM_DIGITS);

/**
 * Returns the next free number. `date` decides the day in a ticket number.
 * The unique index has the last word: two requests may draw the same random number at once.
 */
export async function allocateNumber(module, date = new Date()) {
  const setting = await getSetting(module);
  const { random } = NUMBERING[module];
  const key = counterKey(module, date);
  // Skip numbers already in use (e.g. after a database restore).
  for (let attempt = 0; attempt < 10_000; attempt += 1) {
    const number = random ? formatCustomerId(setting.prefix, randomNumber()) : formatTicket(setting, await increment(key), date);
    if (!(await IS_USED[module](number))) return number;
  }
  throw ApiError.unavailable('A reference number could not be created. Please try again.');
}

/** A made-up Customer ID in the current format, e.g. CUST12345678, for the website's placeholder. */
export async function customerIdExample() {
  const { prefix } = await getSetting('customer');
  return formatCustomerId(prefix, Array.from({ length: RANDOM_DIGITS }, (_, i) => (i + 1) % 10).join(''));
}

export async function listNumbering(date = new Date()) {
  return Promise.all(
    Object.entries(NUMBERING).map(async ([module, { label, random = false }]) => {
      const setting = await getSetting(module);
      const dateStamp = appDateStamp(date);
      if (random) {
        const { prefix, updatedAt } = setting;
        const preview = formatCustomerId(prefix, 'X'.repeat(RANDOM_DIGITS));
        return { module, label, random, prefix, digits: RANDOM_DIGITS, nextSequence: 1, preview, dateStamp, updatedAt };
      }
      const counter = await Counter.findById(counterKey(module, date)).lean();
      const nextSequence = (counter?.seq ?? 0) + 1;
      return {
        module,
        label,
        prefix: setting.prefix,
        digits: setting.digits,
        nextSequence,
        preview: formatTicket(setting, nextSequence, date),
        dateStamp,
        updatedAt: setting.updatedAt,
      };
    }),
  );
}

export async function updateNumbering(module, { prefix, digits, ...input }, actor) {
  const { random } = NUMBERING[module];
  const nextSequence = random ? undefined : input.nextSequence;
  // Create missing settings, so all can be locked below.
  await Promise.all(Object.keys(NUMBERING).map(getSetting));
  const now = new Date();
  const key = counterKey(module, now);
  if (nextSequence !== undefined) {
    const current = (await Counter.findById(key).lean())?.seq ?? 0;
    if (nextSequence <= current) {
      const message = `Numbers up to ${current} are already used. Enter ${current + 1} or higher.`;
      throw ApiError.badRequest(message, [{ field: 'nextSequence', message }]);
    }
  }
  await inTransaction(async (session) => {
    // Lock all modules, so two cannot take the same prefix.
    await NumberingSetting.updateMany({}, { $inc: { holds: 1 } }, { session, timestamps: false });
    if (await NumberingSetting.exists({ prefix, module: { $ne: module } }).session(session)) {
      throw ApiError.conflict('This prefix is used by another module', [{ field: 'prefix', message: 'Already used by another module' }]);
    }
    await NumberingSetting.updateOne({ module }, { $set: { prefix, ...(!random && { digits }) } }, { session });
  });
  // $max: never move the counter back.
  if (nextSequence > 1) await upsertRetry(() => Counter.updateOne({ _id: key }, { $max: { seq: nextSequence - 1 } }, { upsert: true }));
  logActivity({ action: 'numbering.update', entity: 'settings', label: NUMBERING[module].label, summary: 'Reference number format updated', actor });
  return (await listNumbering(now)).find((n) => n.module === module);
}
