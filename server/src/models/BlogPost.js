import mongoose from 'mongoose';
import { assetSchema } from './shared.js';

const blogPostSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    slug: { type: String, required: true, trim: true, lowercase: true, maxlength: 220, unique: true },
    description: { type: String, required: true, trim: true, maxlength: 600 },
    /** Safe HTML only (middlewares/sanitize.js). */
    content: { type: String, default: '', maxlength: 100_000 },
    image: { type: assetSchema, default: () => ({}) },
    imageAlt: { type: String, trim: true, maxlength: 200, default: '' },
    category: { type: String, trim: true, maxlength: 60, default: '' },
    tags: { type: [{ type: String, trim: true, maxlength: 40 }], default: [] },
    /** Shown large at the top of the Blog page. */
    isFeatured: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: false },
    publishedAt: { type: Date, default: null },
    /** Prevents duplicates when a save is repeated. */
    requestId: { type: String, select: false },
  },
  { timestamps: true, versionKey: false, collection: 'blog_posts' },
);

blogPostSchema.index({ isPublished: 1, publishedAt: -1, _id: -1 });
blogPostSchema.index({ requestId: 1 }, { unique: true, partialFilterExpression: { requestId: { $type: 'string' } } });

export const BlogPost = mongoose.model('BlogPost', blogPostSchema);
