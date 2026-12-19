import mongoose from 'mongoose';
import { assetSchema } from './shared.js';

/** A team member who visits customers. Assigned to installation and service tickets. */
const employeeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    contactNumber: { type: String, required: true, trim: true, maxlength: 15 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
    photo: { type: assetSchema, default: () => ({}) },
    /** Inactive employees cannot be assigned to new tickets. */
    isActive: { type: Boolean, default: true },
    /** Prevents duplicates when a save is repeated. */
    requestId: { type: String, select: false },
  },
  { timestamps: true, versionKey: false, collection: 'employees' },
);

employeeSchema.index({ isActive: -1, name: 1 });
employeeSchema.index({ requestId: 1 }, { unique: true, partialFilterExpression: { requestId: { $type: 'string' } } });

export const Employee = mongoose.model('Employee', employeeSchema);
