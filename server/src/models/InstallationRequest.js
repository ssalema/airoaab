import mongoose from 'mongoose';
import { AVAILABILITY_SLOTS, INBOX } from '../constants/index.js';
import { addInboxIndexes, customerRefFields, customerSchema, inboxFields, productSnapshotSchema } from './shared.js';

const installationRequestSchema = new mongoose.Schema(
  {
    number: { type: String, required: true, unique: true, immutable: true },
    ...customerRefFields(),
    /** The exact registered product. */
    registration: { type: mongoose.Schema.Types.ObjectId, ref: 'ProductRegistration', required: true, immutable: true },
    customer: { type: customerSchema, required: true },
    product: { type: productSnapshotSchema, required: true },
    preferredDate: { type: Date, required: true },
    availability: { type: String, enum: AVAILABILITY_SLOTS, required: true },
    instructions: { type: String, trim: true, maxlength: 1000, default: '' },
    additionalDetails: { type: String, trim: true, maxlength: 1000, default: '' },
    scheduledDate: { type: Date, default: null },
    /** True until completed or cancelled: one open request per registered product. */
    active: { type: Boolean, default: true },
    ...inboxFields(INBOX.installations.statuses),
  },
  { timestamps: true, versionKey: false, collection: 'installation_requests' },
);

addInboxIndexes(installationRequestSchema);
installationRequestSchema.index({ customerRef: 1, createdAt: -1 });
installationRequestSchema.index({ registration: 1, createdAt: -1 });
installationRequestSchema.index({ registration: 1 }, { name: 'one_open_per_registration', unique: true, partialFilterExpression: { active: true } });

export const InstallationRequest = mongoose.model('InstallationRequest', installationRequestSchema);
