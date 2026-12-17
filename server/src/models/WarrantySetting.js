import mongoose from 'mongoose';

const KEY = 'warranty';
const months = { type: Number, min: 1, max: 240 };

/** One document: how long BlueAab products are covered, counted from the date of purchase. */
const warrantySettingSchema = new mongoose.Schema(
  {
    key: { type: String, default: KEY, unique: true },
    /** Used for products without their own period. Null: the warranty card decides. */
    defaultMonths: { ...months, default: null },
    products: {
      type: [new mongoose.Schema({ product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true }, months: { ...months, required: true } }, { _id: false })],
      default: [],
    },
  },
  { timestamps: true, versionKey: false, collection: 'warranty_settings' },
);

warrantySettingSchema.statics.getSingleton = function getSingleton() {
  return this.findOneAndUpdate({ key: KEY }, { $setOnInsert: { key: KEY } }, { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true });
};

export const WarrantySetting = mongoose.model('WarrantySetting', warrantySettingSchema);
