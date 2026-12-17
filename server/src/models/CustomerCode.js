import mongoose from 'mongoose';

/** The emailed OTP of one customer. `_id` is the customer's id, so a customer has one OTP at a time. */
const customerCodeSchema = new mongoose.Schema(
  {
    _id: { type: mongoose.Schema.Types.ObjectId, required: true },
    /** Random id known only to the browser that asked for the OTP. */
    challenge: { type: String, required: true },
    /** Keyed hash. The OTP itself is never stored. */
    codeHash: { type: String, required: true },
    /** Wrong tries. A new OTP does not reset them. */
    attempts: { type: Number, default: 0 },
    expiresAt: { type: Date, required: true },
    /** No check and no new OTP until then. */
    blockedUntil: { type: Date, default: null },
    /** When the tries are forgotten and the record is deleted. */
    purgeAt: { type: Date, required: true },
  },
  { versionKey: false, collection: 'customer_codes' },
);

customerCodeSchema.index({ challenge: 1 });
customerCodeSchema.index({ purgeAt: 1 }, { expireAfterSeconds: 0 });

export const CustomerCode = mongoose.model('CustomerCode', customerCodeSchema);
