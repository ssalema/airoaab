import mongoose from 'mongoose';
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
    imageAlt: { type: String, trim: true, maxlength: 200, default: '' },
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
    sortOrder: { type: Number, default: 0 },
    /** Prevents duplicates when a save is repeated. */
    requestId: { type: String, select: false },
  },
  { timestamps: true, versionKey: false, collection: 'products' },
);

productSchema.index({ category: 1, isActive: 1, sortOrder: 1, _id: 1 });
productSchema.index({ subCategory: 1 });
productSchema.index({ modelNumber: 1 });
productSchema.index({ requestId: 1 }, { unique: true, partialFilterExpression: { requestId: { $type: 'string' } } });

export const Product = mongoose.model('Product', productSchema);
