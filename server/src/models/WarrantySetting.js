import mongoose from 'mongoose';

const KEY = 'warranty';
const months = { type: Number, min: 1, max: 240 };

/** Single document with the warranty periods, counted from the purchase date. */
const warrantySettingSchema = new mongoose.Schema(
  {
    key: { type: String, default: KEY, unique: true },
    /** For products without their own period. Null: see the warranty card. */
    defaultMonths: { ...months, default: null },
    products: {
      type: [new mongoose.Schema({ product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true }, months: { ...months, required: true } }, { _id: false })],
      default: [],
    },
  },
  { timestamps: true, versionKey: false, collection: 'warranty_settings' },
);

/** Read first: an upsert would change `updatedAt` every time. */
warrantySettingSchema.statics.getSingleton = async function getSingleton() {
  return (
    (await this.findOne({ key: KEY })) ??
    this.findOneAndUpdate({ key: KEY }, { $setOnInsert: { key: KEY } }, { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true })
  );
};

export const WarrantySetting = mongoose.model('WarrantySetting', warrantySettingSchema);
