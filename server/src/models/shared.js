import mongoose from 'mongoose';

/**
 * A stored file. `access: private` files (invoices, service photographs) have no usable URL of their
 * own: the API signs a short-lived one for the admin (see services/storage.service.js).
 */
export const assetSchema = new mongoose.Schema(
  {
    url: { type: String, default: '' },
    publicId: { type: String, default: '' },
    provider: { type: String, enum: ['', 'cloudinary', 'local', 'site'], default: '' },
    resourceType: { type: String, default: 'image' },
    format: { type: String, default: '' },
    access: { type: String, enum: ['public', 'private'], default: 'public' },
    name: { type: String, default: '', maxlength: 200 },
    mime: { type: String, default: '' },
    bytes: { type: Number, default: 0 },
  },
  { _id: false },
);

/** Links a record to its customer: the reference, and the Customer ID for lists and search. */
export const customerRefFields = () => ({
  customerRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true, immutable: true },
  customerId: { type: String, required: true, immutable: true },
});

/** Customer details at the time of the request, so each record reads on its own. */
export const customerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    mobile: { type: String, required: true, trim: true, maxlength: 15 },
    email: { type: String, trim: true, lowercase: true, maxlength: 254, default: '' },
    address: { type: String, trim: true, maxlength: 500, default: '' },
  },
  { _id: false },
);

export const productSnapshotSchema = new mongoose.Schema(
  {
    name: { type: String, default: '' },
    modelNumber: { type: String, default: '' },
    serialNumber: { type: String, default: '' },
    purchaseDate: { type: Date },
  },
  { _id: false },
);

const remarkSchema = new mongoose.Schema({
  text: { type: String, required: true, trim: true, maxlength: 1000 },
  byName: { type: String, default: '' },
  at: { type: Date, default: Date.now },
});

const statusChangeSchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    note: { type: String, default: '', maxlength: 500 },
    byName: { type: String, default: '' },
    at: { type: Date, default: Date.now },
  },
  { _id: false },
);

/** Fields every inbox record has: status, its history, internal remarks and the retry-safe request id. */
export const inboxFields = (statuses) => ({
  status: { type: String, enum: statuses, default: statuses[0], required: true },
  statusHistory: { type: [statusChangeSchema], default: [] },
  remarks: { type: [remarkSchema], default: [] },
  // Sent by the form, so a submission repeated after a lost response is saved once.
  requestId: { type: String, default: undefined },
});

/** Indexes every inbox list uses: newest first, optionally by status, and the retry-safe request id. */
export function addInboxIndexes(schema) {
  schema.index({ createdAt: -1, _id: -1 });
  schema.index({ status: 1, createdAt: -1, _id: -1 });
  schema.index({ requestId: 1 }, { unique: true, partialFilterExpression: { requestId: { $type: 'string' } } });
}
