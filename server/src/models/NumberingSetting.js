import mongoose from 'mongoose';
import { FY_FORMATS, NUMBERING } from '../constants/index.js';

/** Reference-number format of one module. The running number itself lives in `counters`. */
const numberingSettingSchema = new mongoose.Schema(
  {
    module: { type: String, enum: Object.keys(NUMBERING), required: true, unique: true },
    prefix: { type: String, required: true, trim: true, uppercase: true, maxlength: 8 },
    digits: { type: Number, min: 3, max: 8, default: 6 },
    fyFormat: { type: String, enum: FY_FORMATS, default: 'YY-YY' },
  },
  { timestamps: true, versionKey: false, collection: 'numbering_settings' },
);

export const NumberingSetting = mongoose.model('NumberingSetting', numberingSettingSchema);
