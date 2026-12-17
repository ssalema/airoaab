import mongoose from 'mongoose';
import { INBOX } from '../constants/index.js';
import { addInboxIndexes, assetSchema, customerRefFields, customerSchema, inboxFields } from './shared.js';

const { ObjectId } = mongoose.Schema.Types;

/** One registered BlueAab unit. A customer can have many. */
const productRegistrationSchema = new mongoose.Schema(
  {
    ...customerRefFields(),
    customer: { type: customerSchema, required: true },
    /** Chosen from the active BlueAab products. Null once that product is deleted; the copies below stay. */
    product: { type: ObjectId, ref: 'Product', default: null },
    productName: { type: String, trim: true, maxlength: 160, default: '' },
    modelNumber: { type: String, required: true, trim: true, maxlength: 160 },
    serialNumber: { type: String, required: true, trim: true, maxlength: 80 },
    purchaseDate: { type: Date, required: true },
    dealerName: { type: String, trim: true, maxlength: 160, default: '' },
    invoice: { type: assetSchema, required: true },
    /** Warranty period that applied on the day of registration. Null when none was set in Settings. */
    warrantyMonths: { type: Number, default: null },
    /** When the customer accepted the warranty terms and privacy policy. */
    consentAt: { type: Date, required: true },
    /** Normalised model + serial. Unique while `active`, so a unit is registered once. */
    unitKey: { type: String, required: true },
    active: { type: Boolean, default: true },
    ...inboxFields(INBOX.registrations.statuses),
  },
  { timestamps: true, versionKey: false, collection: 'product_registrations' },
);

addInboxIndexes(productRegistrationSchema);
// A rejected registration releases the unit, so the customer can register it again correctly.
productRegistrationSchema.index({ unitKey: 1 }, { unique: true, partialFilterExpression: { active: true } });
productRegistrationSchema.index({ customerRef: 1, createdAt: -1 });

export const ProductRegistration = mongoose.model('ProductRegistration', productRegistrationSchema);
