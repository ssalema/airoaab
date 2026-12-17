import mongoose from 'mongoose';

/** Running numbers, e.g. { _id: 'customer:2026', seq: 12 } for financial year 2026-27. */
const counterSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    seq: { type: Number, default: 0 },
  },
  { versionKey: false },
);

export const Counter = mongoose.model('Counter', counterSchema);
