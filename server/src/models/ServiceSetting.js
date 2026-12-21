import mongoose from 'mongoose';
import { DEFAULT_ISSUE_CATEGORIES } from '../constants/index.js';

const KEY = 'service';

/** Single document with the issue categories offered on the service ticket form. */
const serviceSettingSchema = new mongoose.Schema(
  {
    key: { type: String, default: KEY, unique: true },
    issueCategories: { type: [{ type: String, trim: true, maxlength: 80 }], default: () => [...DEFAULT_ISSUE_CATEGORIES] },
  },
  { timestamps: true, versionKey: false, collection: 'service_settings' },
);

/** Read first: an upsert would change `updatedAt` every time. */
serviceSettingSchema.statics.getSingleton = async function getSingleton() {
  return (
    (await this.findOne({ key: KEY })) ??
    this.findOneAndUpdate({ key: KEY }, { $setOnInsert: { key: KEY } }, { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true })
  );
};

export const ServiceSetting = mongoose.model('ServiceSetting', serviceSettingSchema);
