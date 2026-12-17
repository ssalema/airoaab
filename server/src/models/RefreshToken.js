import mongoose from 'mongoose';

/** Refresh tokens, stored as a hash and replaced on every refresh. `family` is the login session. */
const refreshTokenSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser', required: true, index: true },
    tokenHash: { type: String, required: true, unique: true },
    family: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    revokedAt: { type: Date, default: null },
    replacedBy: { type: String, default: null },
    // Login time, used to limit the session's length.
    sessionStartedAt: { type: Date },
    // How often this token was reused after being replaced (e.g. by parallel tabs).
    graceUses: { type: Number, default: 0 },
    // Given out for a reused token. Does not prove that the session is still active.
    viaGrace: { type: Boolean, default: false },
    userAgent: { type: String, maxlength: 300 },
    ip: { type: String, maxlength: 60 },
  },
  { timestamps: true },
);

// For the session check on every request.
refreshTokenSchema.index({ family: 1, revokedAt: 1, expiresAt: 1 });
// MongoDB deletes expired sessions.
refreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const RefreshToken = mongoose.model('RefreshToken', refreshTokenSchema);
