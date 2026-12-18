import mongoose from 'mongoose';
import { SEO_LIMITS } from '../constants/index.js';
import { assetSchema } from './shared.js';

const { ObjectId } = mongoose.Schema.Types;

const productSchema = new mongoose.Schema(
  {
    category: { type: ObjectId, ref: 'ProductCategory', required: true },
    /** BlueAab category, if any. */
    subCategory: { type: ObjectId, ref: 'ProductCategory', default: null },
    name: { type: String, required: true, trim: true, maxlength: 160 },
    modelNumber: { type: String, trim: true, maxlength: 80, default: '' },
    description: { type: String, trim: true, maxlength: 2000, default: '' },
    images: { type: [assetSchema], default: [] },
    /** Icon shown when there is no image, e.g. "fa-wind". */
    icon: { type: String, trim: true, maxlength: 60, default: '' },
    specifications: {
      type: [
        new mongoose.Schema(
          { label: { type: String, required: true, trim: true, maxlength: 80 }, value: { type: String, required: true, trim: true, maxlength: 300 } },
          { _id: false },
        ),
      ],
      default: [],
    },
    isActive: { type: Boolean, default: true },
    /** Address of a BlueAab product's own page: /blueaab/products/<slug>. Never changes, so shared links keep working. */
    slug: { type: String, trim: true, lowercase: true, maxlength: 100 },
    /** Search engine details of that page. Empty: the page uses the product name and description. */
    seoTitle: { type: String, trim: true, maxlength: SEO_LIMITS.title, default: '' },
    seoDescription: { type: String, trim: true, maxlength: SEO_LIMITS.description, default: '' },
    /** Prevents duplicates when a save is repeated. */
    requestId: { type: String, select: false },
  },
  { timestamps: true, versionKey: false, collection: 'products' },
);

productSchema.index({ category: 1, isActive: 1, createdAt: -1, _id: -1 });
productSchema.index({ subCategory: 1 });
productSchema.index({ modelNumber: 1 });
productSchema.index({ slug: 1 }, { unique: true, partialFilterExpression: { slug: { $type: 'string' } } });
productSchema.index({ requestId: 1 },{ unique: true, partialFilterExpression: { requestId: { $type: 'string' } } });

export const Product = mongoose.model('Product', productSchema);
