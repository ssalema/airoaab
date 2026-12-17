import mongoose from 'mongoose';
import { DEFAULT_BUSINESS as D } from '../constants/index.js';
import { holdField } from '../utils/concurrency.js';
import { assetSchema } from './shared.js';

const KEY = 'business';

/** Single document with the business details shown on the website. */
const businessSettingSchema = new mongoose.Schema(
  {
    key: { type: String, default: KEY, unique: true },
    businessName: { type: String, trim: true, maxlength: 120, default: D.businessName },
    tagline: { type: String, trim: true, maxlength: 160, default: D.tagline },
    email: { type: String, trim: true, lowercase: true, maxlength: 254, default: D.email },
    contactNumber: { type: String, trim: true, maxlength: 15, default: D.contactNumber },
    address: { type: String, trim: true, maxlength: 500, default: D.address },
    mapEmbedUrl: { type: String, trim: true, maxlength: 2000, default: D.mapEmbedUrl },
    instagram: { type: String, trim: true, maxlength: 300, default: '' },
    twitter: { type: String, trim: true, maxlength: 300, default: '' },
    whatsapp: { type: String, trim: true, maxlength: 15, default: D.whatsapp },
    facebook: { type: String, trim: true, maxlength: 300, default: '' },
    linkedin: { type: String, trim: true, maxlength: 300, default: '' },
    logo: { type: assetSchema, default: () => ({}) },
    favicon: { type: assetSchema, default: () => ({}) },
    /** When each field was last saved. */
    fieldUpdatedAt: { type: Map, of: Date, default: () => new Map() },
    ...holdField,
  },
  { timestamps: true, versionKey: false, collection: 'business_settings' },
);

/** Read first: an upsert would change `updatedAt` every time. */
businessSettingSchema.statics.getSingleton = async function getSingleton() {
  return (
    (await this.findOne({ key: KEY })) ??
    this.findOneAndUpdate({ key: KEY }, { $setOnInsert: { key: KEY } }, { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true })
  );
};

export const BusinessSetting = mongoose.model('BusinessSetting', businessSettingSchema);
