import mongoose from 'mongoose';

/** Atomic sequence store, e.g. { _id: 'customer:2026', seq: 12 } (financial year 2026-27; see services/numbering.service.js). */
const counterSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    seq: { type: Number, default: 0 },
  },
  { versionKey: false },
);

export const Counter = mongoose.model('Counter', counterSchema);
