/** Portfolio projects, blog posts and testimonials. */
import { PORTFOLIO_CATEGORIES } from '../constants/index.js';
import { BlogPost } from '../models/BlogPost.js';
import { BusinessSetting } from '../models/BusinessSetting.js';
import { PortfolioProject } from '../models/PortfolioProject.js';
import { Testimonial } from '../models/Testimonial.js';
import { ApiError } from '../utils/ApiError.js';
import { assertUnchanged, hold, inTransaction } from '../utils/concurrency.js';
import { buildPaginationMeta, escapeRegex, sortSpec } from '../utils/query.js';
import { uniqueSlug } from '../utils/slug.js';
import { logActivity } from './activity.service.js';
import { removeAsset, storeFile } from './storage.service.js';

/** `noun`: used in messages. `image`: needs a picture. `nameField`: the item's display name. */
const KINDS = {
  portfolio: { Model: PortfolioProject, label: 'Project', noun: 'project', folder: 'portfolio', image: true, nameField: 'title', search: ['title', 'description', 'categories'], category: 'categories' },
  blog: { Model: BlogPost, label: 'Blog post', noun: 'article', folder: 'blog', image: true, nameField: 'title', search: ['title', 'description', 'category', 'tags'], category: 'category' },
  testimonial: { Model: Testimonial, label: 'Testimonial', noun: 'testimonial', image: false, nameField: 'name', search: ['name', 'role', 'quote'] },
};

const nameOf = (kind, item) => item[KINDS[kind].nameField];

/** Shown in the admin after a change. A testimonial's name is the customer's, so it is left out. */
export const contentMessage = (kind, verb) => (item) => (kind === 'testimonial' ? `Testimonial ${verb}` : `"${nameOf(kind, item)}" ${kind} ${verb}`);

const searchFilter = (fields, search) => {
  const $regex = escapeRegex(search);
  return fields.map((field) => ({ [field]: { $regex, $options: 'i' } }));
};

async function paginate(Model, filter, { page, limit, sort, order }, select = '') {
  const [items, total] = await Promise.all([
    Model.find(filter).select(select).sort(sortSpec(sort, order)).skip((page - 1) * limit).limit(limit).lean(),
    Model.countDocuments(filter),
  ]);
  return { items, meta: buildPaginationMeta({ page, limit, total }) };
}

export function listContent(kind, { search, published, category, ...paging }) {
  const { Model, search: fields, category: categoryField } = KINDS[kind];
  const filter = {};
  if (published !== undefined) filter.isPublished = published;
  if (category && categoryField) filter[categoryField] = category;
  if (search) filter.$or = searchFilter(fields, search);
  return paginate(Model, filter, paging, '-content');
}

async function load(kind, id, session = null) {
  const item = await KINDS[kind].Model.findById(id).session(session);
  if (!item) throw ApiError.notFound(`${KINDS[kind].label} not found`);
  return item;
}
export const getContent = async (kind, id) => (await load(kind, id)).toObject();

/** Existing values, used as suggestions in the admin forms. */
export async function contentOptions(kind) {
  if (kind === 'portfolio') {
    const used = await PortfolioProject.distinct('categories');
    return { categories: [...new Set([...PORTFOLIO_CATEGORIES, ...used])] };
  }
  if (kind === 'testimonial') return {};
  const [categories, tags] = await Promise.all([BlogPost.distinct('category'), BlogPost.distinct('tags')]);
  return { categories: categories.filter(Boolean).sort(), tags: tags.filter(Boolean).sort() };
}

async function applyDerived(kind, item) {
  if (kind === 'blog') {
    if (!item.slug) item.slug = await uniqueSlug(BlogPost, item.title, item._id);
    if (item.isPublished && !item.publishedAt) item.publishedAt = new Date();
  }
}

async function saveItem(kind, item, session) {
  await applyDerived(kind, item);
  if (kind === 'blog' && item.isFeatured) {
    // Only one featured article at a time. The settings document is used as the lock.
    await hold(BusinessSetting, {}, session);
    await BlogPost.updateMany({ _id: { $ne: item._id }, isFeatured: true }, { $set: { isFeatured: false } }, { session });
  }
  await item.save({ session });
  return item;
}

const imageRequired = () => ApiError.badRequest('Please add an image', [{ field: 'image', message: 'Please add an image' }]);

/** Adds an item. If sent again, updates the one already added. */
export async function createContent(kind, { updatedAt: _version, ...input }, file, actor) {
  const { Model, folder, label, image: needsImage } = KINDS[kind];
  // Kinds without a picture ignore any file sent.
  if (!needsImage) file = null;
  else if (!file) throw imageRequired();
  const findRepeat = () => (input.requestId ? Model.exists({ requestId: input.requestId }) : null);
  const repeat = await findRepeat();
  if (repeat) return updateContent(kind, repeat._id, input, file, actor);
  const image = file ? await storeFile(file, { folder }) : null;
  try {
    const item = await inTransaction((session) => saveItem(kind, new Model({ ...input, ...(image && { image }) }), session));
    logActivity({ action: `${kind}.create`, entity: kind, entityId: item._id, label: nameOf(kind, item), summary: `${label} added`, actor });
    return item;
  } catch (err) {
    await removeAsset(image);
    const saved = err?.code === 11000 && (await findRepeat());
    if (saved) return updateContent(kind, saved._id, input, file, actor);
    throw err;
  }
}

export async function updateContent(kind, id, { updatedAt, ...input }, file, actor) {
  const { folder, label, noun, image: needsImage } = KINDS[kind];
  if (!needsImage) file = null;
  const loadChecked = async (session) => {
    const found = await load(kind, id, session);
    assertUnchanged(found, updatedAt, noun);
    if (needsImage && !file && !found.image?.publicId) throw imageRequired();
    return found;
  };
  // Check before uploading the picture, and again while saving.
  await loadChecked();
  const image = file ? await storeFile(file, { folder }) : null;
  let item;
  let previous;
  try {
    item = await inTransaction(async (session) => {
      const found = await loadChecked(session);
      previous = found.image?.toObject();
      // The slug stays the same, so shared links keep working.
      found.set({ ...input, ...(image && { image }) });
      return saveItem(kind, found, session);
    });
  } catch (err) {
    await removeAsset(image);
    throw err;
  }
  if (image) await removeAsset(previous);
  logActivity({ action: `${kind}.update`, entity: kind, entityId: item._id, label: nameOf(kind, item), summary: `${label} updated`, actor });
  return item;
}

export async function setPublished(kind, id, isPublished, actor) {
  const item = await load(kind, id);
  item.isPublished = isPublished;
  await applyDerived(kind, item);
  await item.save();
  logActivity({ action: `${kind}.status`, entity: kind, entityId: item._id, label: nameOf(kind, item), summary: `${KINDS[kind].label} ${isPublished ? 'published' : 'unpublished'}`, actor });
  return item;
}

export async function deleteContent(kind, id, actor) {
  const item = await load(kind, id);
  await item.deleteOne();
  await removeAsset(item.image);
  logActivity({ action: `${kind}.delete`, entity: kind, label: nameOf(kind, item), summary: `${KINDS[kind].label} deleted`, actor });
  return item;
}

/* ---------- website ---------- */

const CARD = 'title slug description image.url imageAlt category tags isFeatured publishedAt';

export async function publicPortfolio() {
  const projects = await PortfolioProject.find({ isPublished: true })
    .select('title description image.url imageAlt categories')
    .sort({ createdAt: -1, _id: -1 })
    .lean();
  const used = new Set(projects.flatMap((p) => p.categories));
  const extra = [...used].filter((c) => !PORTFOLIO_CATEGORIES.includes(c)).sort();
  return { categories: [...PORTFOLIO_CATEGORIES, ...extra], projects };
}

export async function publicTestimonials() {
  return Testimonial.find({ isPublished: true })
    .select('name role quote')
    .sort({ sortOrder: 1, createdAt: -1, _id: -1 })
    .limit(30)
    .lean();
}

const live = () => ({ isPublished: true, publishedAt: { $lte: new Date() } });

export function publicPosts({ search, category, tag, page, limit }) {
  const filter = live();
  if (category) filter.category = category;
  if (tag) filter.tags = tag;
  if (search) filter.$or = searchFilter(KINDS.blog.search, search);
  return paginate(BlogPost, filter, { page, limit, sort: 'publishedAt', order: 'desc' }, CARD);
}

export async function blogSidebar() {
  const filter = live();
  const [featured, categories, recent, tags] = await Promise.all([
    BlogPost.findOne({ ...filter, isFeatured: true }).select(CARD).lean(),
    BlogPost.aggregate([{ $match: { ...filter, category: { $ne: '' } } }, { $group: { _id: '$category', count: { $sum: 1 } } }, { $sort: { count: -1, _id: 1 } }]),
    BlogPost.find(filter).select('title slug').sort({ publishedAt: -1, _id: -1 }).limit(5).lean(),
    BlogPost.distinct('tags', filter),
  ]);
  return { featured, categories: categories.map((c) => ({ name: c._id, count: c.count })), recent, tags: tags.sort() };
}

export async function publicPost(slug) {
  const post = await BlogPost.findOne({ ...live(), slug }).select(`${CARD} content updatedAt`).lean();
  if (!post) throw ApiError.notFound('Article not found');
  return post;
}
