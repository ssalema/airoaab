import mongoose from 'mongoose';

/** A contact number used for product billing. Warranty registrations are compared with this list. */
const billingRecordSchema = new mongoose.Schema(
  {
    /** Ten digits. */
    contactNumber: { type: String, required: true, unique: true },
    /** Customer name, invoice number or both. */
    reference: { type: String, trim: true, maxlength: 200, default: '' },
  },
  { timestamps: true, versionKey: false, collection: 'billing_records' },
);

billingRecordSchema.index({ updatedAt: -1, _id: -1 });

export const BillingRecord = mongoose.model('BillingRecord', billingRecordSchema);
