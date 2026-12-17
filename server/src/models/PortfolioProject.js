import mongoose from 'mongoose';
import { assetSchema } from './shared.js';

const portfolioProjectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, required: true, trim: true, maxlength: 500 },
    image: { type: assetSchema, default: () => ({}) },
    imageAlt: { type: String, trim: true, maxlength: 200, default: '' },
    /** Filter buttons this project appears under. */
    categories: { type: [{ type: String, trim: true, maxlength: 60 }], default: [] },
    isPublished: { type: Boolean, default: false },
    sortOrder: { type: Number, default: 0 },
    /** Prevents duplicates when a save is repeated. */
    requestId: { type: String, select: false },
  },
  { timestamps: true, versionKey: false, collection: 'portfolio_projects' },
);

portfolioProjectSchema.index({ isPublished: 1, sortOrder: 1, _id: 1 });
portfolioProjectSchema.index({ requestId: 1 }, { unique: true, partialFilterExpression: { requestId: { $type: 'string' } } });

export const PortfolioProject = mongoose.model('PortfolioProject', portfolioProjectSchema);
