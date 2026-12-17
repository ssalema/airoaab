import mongoose from 'mongoose';

/** Log of website submissions and admin changes. */
const activityLogSchema = new mongoose.Schema(
  {
    action: { type: String, required: true }, // e.g. registration.create
    entity: { type: String, required: true }, // e.g. registrations, products
    entityId: { type: mongoose.Schema.Types.ObjectId, default: null },
    label: { type: String, default: '' }, // e.g. "CUST/26-27/000001"
    summary: { type: String, default: '' },
    byName: { type: String, default: '' },
    ip: { type: String, default: '' },
  },
  { timestamps: { createdAt: true, updatedAt: false }, versionKey: false, collection: 'activity_logs' },
);

activityLogSchema.index({ createdAt: -1, _id: -1 });

export const ActivityLog = mongoose.model('ActivityLog', activityLogSchema);
