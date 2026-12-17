import mongoose from 'mongoose';
import { DEFAULT_BUSINESS as D } from '../constants/index.js';
import { assetSchema } from './shared.js';

const KEY = 'business';

/** One document: business details, branding, map and social links shown on the website. */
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
    /** When each field was last saved in the panel ("Never updated" until then). */
    fieldUpdatedAt: { type: Map, of: Date, default: () => new Map() },
  },
  { timestamps: true, versionKey: false, collection: 'business_settings' },
);

businessSettingSchema.statics.getSingleton = function getSingleton() {
  return this.findOneAndUpdate({ key: KEY }, { $setOnInsert: { key: KEY } }, { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true });
};

export const BusinessSetting = mongoose.model('BusinessSetting', businessSettingSchema);
