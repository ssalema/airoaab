import mongoose from 'mongoose';
import { INBOX } from '../constants/index.js';
import { holdField } from '../utils/concurrency.js';
import { addInboxIndexes, assetSchema, customerRefFields, customerSchema, inboxFields } from './shared.js';

const { ObjectId } = mongoose.Schema.Types;

/** One registered BlueAab unit. */
const productRegistrationSchema = new mongoose.Schema(
  {
    ...customerRefFields(),
    customer: { type: customerSchema, required: true },
    /** Null once the product is deleted. The copies below stay. */
    product: { type: ObjectId, ref: 'Product', default: null },
    productName: { type: String, trim: true, maxlength: 160, default: '' },
    modelNumber: { type: String, required: true, trim: true, maxlength: 160 },
    serialNumber: { type: String, required: true, trim: true, maxlength: 80 },
    purchaseDate: { type: Date, required: true },
    dealerName: { type: String, trim: true, maxlength: 160, default: '' },
    invoice: { type: assetSchema, required: true },
    /** Where this unit is installed and serviced. Both are empty on older registrations: see utils/addresses.js. */
    installationAddress: { type: String, trim: true, maxlength: 500, default: '' },
    installationContactNumber: { type: String, trim: true, maxlength: 15, default: '' },
    /** Warranty period on the day of registration, or null. */
    warrantyMonths: { type: Number, default: null },
    /** When its first installation ticket was completed. The warranty starts here. */
    installedAt: { type: Date, default: null },
    /** When the customer accepted the terms. */
    consentAt: { type: Date, required: true },
    /** Model + serial number. Unique while `active`, so a unit is registered once. */
    unitKey: { type: String, required: true },
    active: { type: Boolean, default: true },
    ...inboxFields(INBOX.registrations.statuses),
    ...holdField,
  },
  { timestamps: true, versionKey: false, collection: 'product_registrations' },
);

addInboxIndexes(productRegistrationSchema);
// A rejected unit can be registered again.
productRegistrationSchema.index({ unitKey: 1 }, { unique: true, partialFilterExpression: { active: true } });
productRegistrationSchema.index({ customerRef: 1, createdAt: -1 });

export const ProductRegistration = mongoose.model('ProductRegistration', productRegistrationSchema);
