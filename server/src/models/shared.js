import mongoose from 'mongoose';

/** A stored file. Private files are opened with short-lived signed links. */
export const assetSchema = new mongoose.Schema(
  {
    url: { type: String, default: '' },
    publicId: { type: String, default: '' },
    provider: { type: String, enum: ['', 'cloudinary', 'local'], default: '' },
    resourceType: { type: String, default: 'image' },
    format: { type: String, default: '' },
    access: { type: String, enum: ['public', 'private'], default: 'public' },
    name: { type: String, default: '', maxlength: 200 },
    mime: { type: String, default: '' },
    bytes: { type: Number, default: 0 },
  },
  { _id: false },
);

/** Links a record to its customer. */
export const customerRefFields = () => ({
  customerRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true, immutable: true },
  /** Empty on a registration until the Customer ID is issued. */
  customerId: { type: String, default: '', immutable: true },
});

/** Copy of the customer's details at the time of the request. */
export const customerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    contactNumber: { type: String, required: true, trim: true, maxlength: 15 },
    email: { type: String, trim: true, lowercase: true, maxlength: 254, default: '' },
    billingAddress: { type: String, trim: true, maxlength: 500, default: '' },
    /** Older records only: the customer's single address. */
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

/**
 * Employee assigned to a ticket, with the details they had then.
 * The ticket keeps them if the employee is deleted later.
 */
export const assigneeSchema = new mongoose.Schema(
  {
    employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
    name: { type: String, default: '' },
    contactNumber: { type: String, default: '' },
    email: { type: String, default: '' },
    assignedAt: { type: Date, default: Date.now },
    byName: { type: String, default: '' },
  },
  { _id: false },
);

const remarkSchema = new mongoose.Schema({
  text: { type: String, required: true, trim: true, maxlength: 1000 },
  byName: { type: String, default: '' },
  at: { type: Date, default: Date.now },
  // Prevents duplicates when a remark is sent again.
  requestId: { type: String, select: false },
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

/** Fields shared by all inbox records. */
export const inboxFields = (statuses) => ({
  status: { type: String, enum: statuses, default: statuses[0], required: true },
  /** Why it was rejected or cancelled. Shown to the customer. */
  statusReason: { type: String, trim: true, maxlength: 500, default: '' },
  statusHistory: { type: [statusChangeSchema], default: [] },
  remarks: { type: [remarkSchema], default: [] },
  // Prevents duplicates when a form is sent again.
  requestId: { type: String, default: undefined },
});

/** Indexes shared by all inbox lists. */
export function addInboxIndexes(schema) {
  schema.index({ createdAt: -1, _id: -1 });
  schema.index({ status: 1, createdAt: -1, _id: -1 });
  schema.index({ requestId: 1 }, { unique: true, partialFilterExpression: { requestId: { $type: 'string' } } });
}
