import mongoose from 'mongoose';
import { INBOX } from '../constants/index.js';
import { addInboxIndexes, customerSchema, inboxFields } from './shared.js';

const detailsSchema = new mongoose.Schema(
  {
    email: { type: String, trim: true, lowercase: true, maxlength: 254, default: '' },
    billingAddress: { type: String, trim: true, maxlength: 500, default: '' },
    /** Older requests only: a change of the customer's single address. */
    address: { type: String, trim: true, maxlength: 500, default: '' },
  },
  { _id: false },
);

/** A request to change email or billing address. Applied when the admin approves it. */
const customerUpdateRequestSchema = new mongoose.Schema(
  {
    customerRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true, immutable: true },
    customerId: { type: String, required: true, immutable: true },
    customer: { type: customerSchema, required: true },
    /** Details at the time of the request. */
    current: { type: detailsSchema, required: true, immutable: true },
    /** Empty fields stay unchanged. */
    requested: { type: detailsSchema, required: true, immutable: true },
    reason: { type: String, trim: true, maxlength: 500, default: '' },
    decidedAt: { type: Date, default: null },
    decidedBy: { type: String, default: '' },
    /** True until decided. Only one open request per customer. */
    active: { type: Boolean, default: true },
    ...inboxFields(INBOX.updates.statuses),
  },
  { timestamps: true, versionKey: false, collection: 'customer_update_requests' },
);

addInboxIndexes(customerUpdateRequestSchema);
customerUpdateRequestSchema.index({ customerRef: 1, createdAt: -1 });
customerUpdateRequestSchema.index({ customerRef: 1 }, { name: 'one_open_per_customer', unique: true, partialFilterExpression: { active: true } });

export const CustomerUpdateRequest = mongoose.model('CustomerUpdateRequest', customerUpdateRequestSchema);
