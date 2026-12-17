import mongoose from 'mongoose';
import { holdField } from '../utils/concurrency.js';

/**
 * Main categories match website pages and are created on server start.
 * BlueAab's own categories have `parent` set.
 */
const productCategorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    slug: { type: String, required: true, trim: true, lowercase: true, maxlength: 100, unique: true },
    description: { type: String, trim: true, maxlength: 500, default: '' },
    parent: { type: mongoose.Schema.Types.ObjectId, ref: 'ProductCategory', default: null },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    ...holdField,
  },
  { timestamps: true, versionKey: false, collection: 'product_categories' },
);

productCategorySchema.index({ parent: 1, sortOrder: 1, _id: 1 });

export const ProductCategory = mongoose.model('ProductCategory', productCategorySchema);
