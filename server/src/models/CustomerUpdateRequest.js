import mongoose from 'mongoose';
import { INBOX } from '../constants/index.js';
import { addInboxIndexes, customerSchema, inboxFields } from './shared.js';

const detailsSchema = new mongoose.Schema(
  {
    email: { type: String, trim: true, lowercase: true, maxlength: 254, default: '' },
    address: { type: String, trim: true, maxlength: 500, default: '' },
  },
  { _id: false },
);

/** A customer's request to change their email or address. Applied only when the admin approves it. */
const customerUpdateRequestSchema = new mongoose.Schema(
  {
    customerRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true, immutable: true },
    customerId: { type: String, required: true, immutable: true },
    customer: { type: customerSchema, required: true },
    /** Details on record when the request was made. */
    current: { type: detailsSchema, required: true, immutable: true },
    /** Requested details. An empty field was not asked to change. */
    requested: { type: detailsSchema, required: true, immutable: true },
    reason: { type: String, trim: true, maxlength: 500, default: '' },
    decidedAt: { type: Date, default: null },
    decidedBy: { type: String, default: '' },
    /** True until decided: one open request per customer. */
    active: { type: Boolean, default: true },
    ...inboxFields(INBOX.updates.statuses),
  },
  { timestamps: true, versionKey: false, collection: 'customer_update_requests' },
);

addInboxIndexes(customerUpdateRequestSchema);
customerUpdateRequestSchema.index({ customerRef: 1, createdAt: -1 });
customerUpdateRequestSchema.index({ customerRef: 1 }, { name: 'one_open_per_customer', unique: true, partialFilterExpression: { active: true } });

export const CustomerUpdateRequest = mongoose.model('CustomerUpdateRequest', customerUpdateRequestSchema);
