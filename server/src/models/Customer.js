import mongoose from 'mongoose';
import { holdField } from '../utils/concurrency.js';

/**
 * One BlueAab customer, saved with their first product registration.
 * They count as registered once a registration is approved and the Customer ID is issued.
 * Email and billing address change only through an approved CustomerUpdateRequest.
 */
const customerAccountSchema = new mongoose.Schema(
  {
    /** e.g. CUST48291736. Missing until it is issued. */
    customerId: { type: String, immutable: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    /** Ten digits. Unique and never changes. */
    contactNumber: { type: String, required: true, trim: true, maxlength: 15, unique: true, immutable: true },
    /** Empty only for older customers. */
    email: { type: String, trim: true, lowercase: true, maxlength: 254, default: '' },
    billingAddress: { type: String, trim: true, maxlength: 500, default: '' },
    /** Older customers only: their single address. Read it through utils/addresses.js. */
    address: { type: String, trim: true, maxlength: 500, default: '' },
    ...holdField,
  },
  { timestamps: true, versionKey: false, collection: 'customers' },
);

customerAccountSchema.index({ customerId: 1 }, { name: 'unique_customer_id', unique: true, partialFilterExpression: { customerId: { $type: 'string' } } });

export const Customer = mongoose.model('Customer', customerAccountSchema);
