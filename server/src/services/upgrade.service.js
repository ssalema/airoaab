/**
 * Links records saved before Customer IDs existed to a customer. Runs when the server starts, does
 * nothing once every record is linked, and never deletes one.
 */
import { logger } from '../config/logger.js';
import { Customer } from '../models/Customer.js';
import { InstallationRequest } from '../models/InstallationRequest.js';
import { Product } from '../models/Product.js';
import { ProductRegistration } from '../models/ProductRegistration.js';
import { ServiceRequest } from '../models/ServiceRequest.js';
import { allocateNumber } from './numbering.service.js';

async function customerFor({ name, mobile, email = '', address = '' }) {
  const existing = await Customer.findOne({ mobile }).lean();
  if (existing) return existing;
  try {
    return await Customer.create({ name, mobile, email, address, customerId: await allocateNumber('customer') });
  } catch (err) {
    // Another server instance is starting at the same time.
    if (err?.code !== 11000) throw err;
    return Customer.findOne({ mobile }).lean();
  }
}

export async function linkLegacyRecords() {
  // Registrations no longer have a number of their own; the old unique index would refuse the second one without it.
  const registrations = ProductRegistration.collection;
  if ((await registrations.indexes()).some((i) => i.name === 'number_1')) await registrations.dropIndex('number_1');

  let linked = 0;
  for (const { collection } of [ProductRegistration, InstallationRequest, ServiceRequest]) {
    for (const r of await collection.find({ customerRef: { $exists: false } }).sort({ createdAt: 1 }).toArray()) {
      const { _id, customerId } = await customerFor(r.customer);
      const link = { customerRef: _id, customerId };
      if (collection === registrations) link.productName = (r.product && (await Product.findById(r.product).select('name').lean())?.name) || '';
      await collection.updateOne({ _id: r._id }, { $set: link });
      linked += 1;
    }
  }
  if (linked) logger.info(`Linked ${linked} earlier record(s) to a Customer ID`);
}
