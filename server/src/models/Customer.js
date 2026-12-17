import mongoose from 'mongoose';

/**
 * One BlueAab customer. Created with the first successful product registration and reused for every
 * later one. Email and address only change when the admin approves a CustomerUpdateRequest.
 */
const customerAccountSchema = new mongoose.Schema(
  {
    /** Permanent, e.g. CUST/26-27/000001. */
    customerId: { type: String, required: true, unique: true, immutable: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    /** Ten local digits. Identifies the customer, so it is unique and never changes. */
    mobile: { type: String, required: true, trim: true, maxlength: 15, unique: true, immutable: true },
    /** Empty only for customers registered before the email address became required. */
    email: { type: String, trim: true, lowercase: true, maxlength: 254, default: '' },
    address: { type: String, trim: true, maxlength: 500, default: '' },
  },
  { timestamps: true, versionKey: false, collection: 'customers' },
);

export const Customer = mongoose.model('Customer', customerAccountSchema);
