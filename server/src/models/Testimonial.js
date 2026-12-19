import mongoose from 'mongoose';

/** A customer quote shown in "What Our Customers Say" on the home page. */
const testimonialSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    /** e.g. "Restaurant Owner". */
    role: { type: String, trim: true, maxlength: 100, default: '' },
    quote: { type: String, required: true, trim: true, maxlength: 500 },
    /** Lower numbers are shown first. */
    sortOrder: { type: Number, default: 0, min: 0, max: 9999 },
    isPublished: { type: Boolean, default: false },
    /** Prevents duplicates when a save is repeated. */
    requestId: { type: String, select: false },
  },
  { timestamps: true, versionKey: false, collection: 'testimonials' },
);

testimonialSchema.index({ isPublished: 1, sortOrder: 1, createdAt: -1 });
testimonialSchema.index({ requestId: 1 }, { unique: true, partialFilterExpression: { requestId: { $type: 'string' } } });

export const Testimonial = mongoose.model('Testimonial', testimonialSchema);
