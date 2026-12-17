/** Contact numbers from product billing, kept by the admin in Settings. */
import { BillingRecord } from '../models/BillingRecord.js';
import { ApiError } from '../utils/ApiError.js';
import { buildPaginationMeta, escapeRegex, sortSpec } from '../utils/query.js';
import { logActivity } from './activity.service.js';

/** Compares a number with the list: matched, not_found, or no_records while the list is empty. */
export async function checkBilling(contactNumber) {
  const record = await BillingRecord.findOne({ contactNumber }).lean();
  if (record) return { result: 'matched', reference: record.reference };
  return { result: (await BillingRecord.exists({})) ? 'not_found' : 'no_records', reference: '' };
}

export async function listBilling({ page, limit, search, sort, order }) {
  const $regex = search && escapeRegex(search);
  const filter = search ? { $or: ['contactNumber', 'reference'].map((field) => ({ [field]: { $regex, $options: 'i' } })) } : {};
  const [items, total] = await Promise.all([
    BillingRecord.find(filter).sort(sortSpec(sort, order)).skip((page - 1) * limit).limit(limit).maxTimeMS(10_000).lean(),
    BillingRecord.countDocuments(filter).maxTimeMS(10_000),
  ]);
  return { items, meta: buildPaginationMeta({ page, limit, total }) };
}

/** Adds numbers. A number already in the list gets the new reference, if there is one. */
export async function importBilling({ records, skipped }, actor) {
  const operations = records.map(({ contactNumber, reference }) => ({
    updateOne: {
      filter: { contactNumber },
      update: reference ? { $set: { reference } } : { $setOnInsert: { reference: '' } },
      upsert: true,
    },
  }));
  const { upsertedCount } = await BillingRecord.bulkWrite(operations, { ordered: false });
  logActivity({ action: 'billing.import', entity: 'settings', label: 'Billing records', summary: `${upsertedCount} billing records added`, actor });
  return { added: upsertedCount, known: records.length - upsertedCount, skipped };
}

export async function deleteBilling(id, actor) {
  const record = await BillingRecord.findByIdAndDelete(id).lean();
  if (!record) throw ApiError.notFound('Billing record not found');
  logActivity({ action: 'billing.delete', entity: 'settings', label: 'Billing records', summary: 'Billing record deleted', actor });
}
