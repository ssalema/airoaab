/**
 * Customer IDs and request numbers such as CUST/26-27/000001.
 *
 * Each module has its own counter per financial year, raised with one atomic $inc, so two
 * submissions arriving together can never get the same number. Counters are never lowered: a number
 * stays used even when its record is deleted, cancelled, or could not be saved.
 */
import { NUMBERING } from '../constants/index.js';
import { Counter } from '../models/Counter.js';
import { Customer } from '../models/Customer.js';
import { InstallationRequest } from '../models/InstallationRequest.js';
import { NumberingSetting } from '../models/NumberingSetting.js';
import { ServiceRequest } from '../models/ServiceRequest.js';
import { ApiError } from '../utils/ApiError.js';
import { financialYear } from '../utils/timezone.js';
import { logActivity } from './activity.service.js';

/** Whether a number is already on a record of the module. */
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

/** Without a year in the number, the count continues across years: restarting would repeat numbers. */
const counterKey = (module, fyFormat, date) =>
  fyFormat === 'NONE' ? `${module}:all` : `${module}:${financialYear(date).startYear}`;

export function formatNumber({ prefix, digits, fyFormat }, seq, date = new Date()) {
  const year = yearLabel(financialYear(date).startYear, fyFormat);
  return [prefix, year, String(seq).padStart(digits, '0')].filter(Boolean).join('/');
}

async function upsertRetry(run) {
  try {
    return await run();
  } catch (err) {
    // Two requests raced to create the same document; it exists now, so run again.
    if (err?.code !== 11000) throw err;
    return run();
  }
}

const getSetting = (module) =>
  upsertRetry(() =>
    NumberingSetting.findOneAndUpdate(
      { module },
      { $setOnInsert: { module, prefix: NUMBERING[module].prefix, digits: 6, fyFormat: 'YY-YY' } },
      { upsert: true, returnDocument: 'after' },
    ).lean(),
  );

const increment = async (key) =>
  (await upsertRetry(() => Counter.findByIdAndUpdate(key, { $inc: { seq: 1 } }, { upsert: true, returnDocument: 'after' }).lean())).seq;

/** The next free number of a module. `date` decides the financial year. */
export async function allocateNumber(module, date = new Date()) {
  const setting = await getSetting(module);
  const key = counterKey(module, setting.fyFormat, date);
  // A number already on a record (e.g. the counters were lost in a restore) is skipped, never repeated.
  for (let attempt = 0; attempt < 10_000; attempt += 1) {
    const number = formatNumber(setting, await increment(key), date);
    if (!(await IS_USED[module](number))) return number;
  }
  throw ApiError.unavailable('A reference number could not be created. Please try again.');
}

export async function listNumbering(date = new Date()) {
  return Promise.all(
    Object.entries(NUMBERING).map(async ([module, { label }]) => {
      const setting = await getSetting(module);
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
        financialYear: financialYear(date).startYear,
        updatedAt: setting.updatedAt,
      };
    }),
  );
}

export async function updateNumbering(module, { prefix, digits, fyFormat, nextSequence }, actor) {
  const others = Object.keys(NUMBERING).filter((m) => m !== module);
  const otherPrefixes = (await Promise.all(others.map(getSetting))).map((s) => s.prefix);
  if (otherPrefixes.includes(prefix)) {
    throw ApiError.conflict('This prefix is used by another module', [{ field: 'prefix', message: 'Already used by another module' }]);
  }

  const now = new Date();
  if (nextSequence !== undefined) {
    const key = counterKey(module, fyFormat, now);
    const current = (await Counter.findById(key).lean())?.seq ?? 0;
    if (nextSequence <= current) {
      const message = `Numbers up to ${current} are already used. Enter ${current + 1} or higher.`;
      throw ApiError.badRequest(message, [{ field: 'nextSequence', message }]);
    }
    // $max: a submission that arrives meanwhile can only move the counter further forward.
    if (nextSequence - 1 > current) {
      await upsertRetry(() => Counter.updateOne({ _id: key }, { $max: { seq: nextSequence - 1 } }, { upsert: true }));
    }
  }
  await getSetting(module);
  await NumberingSetting.updateOne({ module }, { $set: { prefix, digits, fyFormat } });
  logActivity({ action: 'numbering.update', entity: 'settings', label: NUMBERING[module].label, summary: 'Reference number format updated', actor });
  return (await listNumbering(now)).find((n) => n.module === module);
}
