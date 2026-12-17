import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import { env } from '../config/env.js';
import { assetSchema } from './shared.js';

/** The business owner's account. The unique `slot` allows exactly one admin. */
const adminUserSchema = new mongoose.Schema(
  {
    slot: { type: String, default: 'owner', enum: ['owner'], unique: true, immutable: true },
    username: { type: String, required: true, trim: true, lowercase: true, minlength: 3, maxlength: 50, unique: true },
    password: { type: String, required: true, minlength: 8, select: false },
    avatar: { type: assetSchema, default: () => ({}) },
    passwordChangedAt: { type: Date },
    lastLoginAt: { type: Date },
    lastSeenAt: { type: Date },
  },
  {
    timestamps: true,
    collection: 'admin_users',
    toJSON: {
      transform: (_doc, ret) => ({
        _id: ret._id,
        username: ret.username,
        avatar: { url: ret.avatar?.url ?? '' },
        lastLoginAt: ret.lastLoginAt,
      }),
    },
  },
);

adminUserSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, env.bcryptSaltRounds);
  if (!this.isNew) this.passwordChangedAt = new Date();
});

adminUserSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

export const AdminUser = mongoose.model('AdminUser', adminUserSchema);
