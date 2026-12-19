import mongoose from 'mongoose';
import { INBOX } from '../constants/index.js';
import { addInboxIndexes, assetSchema, assigneeSchema, customerRefFields, customerSchema, inboxFields, productSnapshotSchema } from './shared.js';

const serviceRequestSchema = new mongoose.Schema(
  {
    number: { type: String, required: true, unique: true, immutable: true },
    ...customerRefFields(),
    registration: { type: mongoose.Schema.Types.ObjectId, ref: 'ProductRegistration', required: true, immutable: true },
    customer: { type: customerSchema, required: true },
    product: { type: productSnapshotSchema, required: true },
    issueCategory: { type: String, required: true, maxlength: 80 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    additionalDetails: { type: String, trim: true, maxlength: 1000, default: '' },
    photos: { type: [assetSchema], default: [] },
    scheduledDate: { type: Date, default: null },
    /** Who visits the customer. Required once scheduled. */
    assignee: { type: assigneeSchema, default: null },
    ...inboxFields(INBOX.services.statuses),
  },
  { timestamps: true, versionKey: false, collection: 'service_requests' },
);

addInboxIndexes(serviceRequestSchema);
serviceRequestSchema.index({ 'assignee.employee': 1, status: 1 });
serviceRequestSchema.index({ customerRef: 1, createdAt: -1 });
serviceRequestSchema.index({ registration: 1, createdAt: -1 });

export const ServiceRequest = mongoose.model('ServiceRequest', serviceRequestSchema);
