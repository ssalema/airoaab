/**
 * Customer IDs, e.g. CUST/26-27/48291736, end in 8 random digits.
 * Request numbers, e.g. INST/26-27/000001, use one counter per module and financial year and are never reused.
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
import { financialYearStart } from '../utils/timezone.js';
import { logActivity } from './activity.service.js';

/** Checks if a number is already used. */
const IS_USED = {
  customer: (number) => Customer.exists({ customerId: number }),
  installation: (number) => InstallationRequest.exists({ number }),
  service: (number) => ServiceRequest.exists({ number }),
};

const yearLabel = (startYear, format) => {
  const [a, b] = [String(startYear), String(startYear + 1)];
  if (format === 'YYYY-YYYY') return `${a}-${b}`;
  if (format === 'YYYY-YY') return `${a}-${b.slice(2)}`;
  if (format === 'YY-YY') return `${a.slice(2)}-${b.slice(2)}`;
  return '';
};

/** If the number shows no year, the count continues across years to avoid repeats. */
const counterKey = (module, fyFormat, date) =>
  fyFormat === 'NONE' ? `${module}:all` : `${module}:${financialYearStart(date)}`;

function formatNumber({ prefix, digits, fyFormat }, seq, date = new Date()) {
  const year = yearLabel(financialYearStart(date), fyFormat);
  return [prefix, year, String(seq).padStart(digits, '0')].filter(Boolean).join('/');
}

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
      { $setOnInsert: { module, prefix: NUMBERING[module].prefix, digits: 6, fyFormat: 'YY-YY' } },
      { upsert: true, returnDocument: 'after' },
    ).lean(),
  );

const increment = async (key) =>
  (await upsertRetry(() => Counter.findByIdAndUpdate(key, { $inc: { seq: 1 } }, { upsert: true, returnDocument: 'after' }).lean())).seq;

const RANDOM_DIGITS = 8;
/** Never starts with 0, so it always has 8 digits. */
const randomNumber = () => crypto.randomInt(10 ** (RANDOM_DIGITS - 1), 10 ** RANDOM_DIGITS);

/**
 * Returns the next free number. `date` decides the financial year.
 * The unique index has the last word: two requests may draw the same random number at once.
 */
export async function allocateNumber(module, date = new Date()) {
  const setting = await getSetting(module);
  const key = counterKey(module, setting.fyFormat, date);
  // Skip numbers already in use (e.g. after a database restore).
  for (let attempt = 0; attempt < 10_000; attempt += 1) {
    const number = formatNumber(setting, NUMBERING[module].random ? randomNumber() : await increment(key), date);
    if (!(await IS_USED[module](number))) return number;
  }
  throw ApiError.unavailable('A reference number could not be created. Please try again.');
}

export async function listNumbering(date = new Date()) {
  return Promise.all(
    Object.entries(NUMBERING).map(async ([module, { label, random = false }]) => {
      const setting = await getSetting(module);
      if (random) {
        const { prefix, fyFormat, updatedAt } = setting;
        const financialYear = financialYearStart(date);
        const preview = [prefix, yearLabel(financialYear, fyFormat), 'X'.repeat(RANDOM_DIGITS)].filter(Boolean).join('/');
        return { module, label, random, prefix, digits: RANDOM_DIGITS, fyFormat, nextSequence: 1, preview, financialYear, updatedAt };
      }
      const counter = await Counter.findById(counterKey(module, setting.fyFormat, date)).lean();
      const nextSequence = (counter?.seq ?? 0) + 1;
      return {
        module,
        label,
        prefix: setting.prefix,
        digits: setting.digits,
        fyFormat: setting.fyFormat,
        nextSequence,
        preview: formatNumber(setting, nextSequence, date),
        financialYear: financialYearStart(date),
        updatedAt: setting.updatedAt,
      };
    }),
  );
}

export async function updateNumbering(module, { prefix, digits, fyFormat, ...input }, actor) {
  const { random } = NUMBERING[module];
  const nextSequence = random ? undefined : input.nextSequence;
  // Create missing settings, so all can be locked below.
  await Promise.all(Object.keys(NUMBERING).map(getSetting));
  const now = new Date();
  const key = counterKey(module, fyFormat, now);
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
    await NumberingSetting.updateOne({ module }, { $set: { prefix, fyFormat, ...(!random && { digits }) } }, { session });
  });
  // $max: never move the counter back.
  if (nextSequence > 1) await upsertRetry(() => Counter.updateOne({ _id: key }, { $max: { seq: nextSequence - 1 } }, { upsert: true }));
  logActivity({ action: 'numbering.update', entity: 'settings', label: NUMBERING[module].label, summary: 'Reference number format updated', actor });
  return (await listNumbering(now)).find((n) => n.module === module);
}
