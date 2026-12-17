import mongoose from 'mongoose';

/** What happened and when: website submissions and admin changes. Append-only. */
const activityLogSchema = new mongoose.Schema(
  {
    action: { type: String, required: true }, // e.g. registration.create, product.update
    entity: { type: String, required: true }, // inbox type or collection, e.g. registrations, products
    entityId: { type: mongoose.Schema.Types.ObjectId, default: null },
    label: { type: String, default: '' }, // human reference, e.g. "CUST/26-27/000001"
    summary: { type: String, default: '' },
    byName: { type: String, default: '' },
    ip: { type: String, default: '' },
  },
  { timestamps: { createdAt: true, updatedAt: false }, versionKey: false, collection: 'activity_logs' },
);

activityLogSchema.index({ createdAt: -1, _id: -1 });

export const ActivityLog = mongoose.model('ActivityLog', activityLogSchema);
