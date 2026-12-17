import mongoose from 'mongoose';
import { holdField } from '../utils/concurrency.js';

/**
 * One BlueAab customer, created with their first product registration.
 * Email and address change only through an approved CustomerUpdateRequest.
 */
const customerAccountSchema = new mongoose.Schema(
  {
    /** e.g. CUST/26-27/000001 */
    customerId: { type: String, required: true, unique: true, immutable: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    /** Ten digits. Unique and never changes. */
    mobile: { type: String, required: true, trim: true, maxlength: 15, unique: true, immutable: true },
    /** Empty only for older customers. */
    email: { type: String, trim: true, lowercase: true, maxlength: 254, default: '' },
    address: { type: String, trim: true, maxlength: 500, default: '' },
    ...holdField,
  },
  { timestamps: true, versionKey: false, collection: 'customers' },
);

export const Customer = mongoose.model('Customer', customerAccountSchema);
