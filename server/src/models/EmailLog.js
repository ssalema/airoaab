import mongoose from 'mongoose';

/** Every email to a customer: the outbox the sender works from, and the delivery record. */
const emailLogSchema = new mongoose.Schema(
  {
    to: { type: String, required: true },
    subject: { type: String, required: true },
    template: { type: String, required: true },
    html: { type: String, required: true },
    text: { type: String, default: '' },
    /** Record the email is about. */
    entity: { type: String, default: '' },
    entityId: { type: mongoose.Schema.Types.ObjectId, default: null },
    reference: { type: String, default: '' },
    // queued → sending → sent, or back to queued for another try, then failed.
    status: { type: String, enum: ['queued', 'sending', 'sent', 'failed'], default: 'queued' },
    attempts: { type: Number, default: 0 },
    nextAttemptAt: { type: Date, default: Date.now },
    lastError: { type: String, default: '' },
    messageId: { type: String, default: '' },
    sentAt: { type: Date, default: null },
  },
  { timestamps: true, versionKey: false, collection: 'email_logs' },
);

emailLogSchema.index({ status: 1, nextAttemptAt: 1 });
emailLogSchema.index({ entityId: 1, createdAt: -1 });
emailLogSchema.index({ createdAt: -1 });

export const EmailLog = mongoose.model('EmailLog', emailLogSchema);
