import mongoose from 'mongoose';

/**
 * Top-level categories match a website page and are created by the seed. BlueAab also has its own
 * categories, stored here with `parent` set.
 */
const productCategorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    slug: { type: String, required: true, trim: true, lowercase: true, maxlength: 100, unique: true },
    description: { type: String, trim: true, maxlength: 500, default: '' },
    parent: { type: mongoose.Schema.Types.ObjectId, ref: 'ProductCategory', default: null },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, versionKey: false, collection: 'product_categories' },
);

productCategorySchema.index({ parent: 1, sortOrder: 1, _id: 1 });

export const ProductCategory = mongoose.model('ProductCategory', productCategorySchema);
