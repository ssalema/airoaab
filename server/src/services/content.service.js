/** Portfolio projects and blog posts. */
import { PORTFOLIO_CATEGORIES } from '../constants/index.js';
import { BlogPost } from '../models/BlogPost.js';
import { PortfolioProject } from '../models/PortfolioProject.js';
import { ApiError } from '../utils/ApiError.js';
import { buildPaginationMeta, escapeRegex, sortSpec } from '../utils/query.js';
import { uniqueSlug } from '../utils/slug.js';
import { logActivity } from './activity.service.js';
import { removeAsset, storeFile } from './storage.service.js';

const KINDS = {
  portfolio: { Model: PortfolioProject, label: 'Project', folder: 'portfolio', search: ['title', 'description', 'categories'], category: 'categories' },
  blog: { Model: BlogPost, label: 'Blog post', folder: 'blog', search: ['title', 'excerpt', 'category', 'tags'], category: 'category' },
};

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
  if (category) filter[categoryField] = category;
  if (search) filter.$or = searchFilter(fields, search);
  return paginate(Model, filter, paging, '-content');
}

async function load(kind, id) {
  const item = await KINDS[kind].Model.findById(id);
  if (!item) throw ApiError.notFound(`${KINDS[kind].label} not found`);
  return item;
}
export const getContent = async (kind, id) => (await load(kind, id)).toObject();

/** Values already in use, offered as suggestions in the admin forms. */
export async function contentOptions(kind) {
  if (kind === 'portfolio') {
    const used = await PortfolioProject.distinct('categories');
    return { categories: [...new Set([...PORTFOLIO_CATEGORIES, ...used])] };
  }
  const [categories, tags] = await Promise.all([BlogPost.distinct('category'), BlogPost.distinct('tags')]);
  return { categories: categories.filter(Boolean).sort(), tags: tags.filter(Boolean).sort() };
}

async function applyDerived(kind, item) {
  if (kind === 'blog') {
    if (!item.slug) item.slug = await uniqueSlug(BlogPost, item.title, item._id);
    if (item.isPublished && !item.publishedAt) item.publishedAt = new Date();
  } else if (item.isNew && !item.sortOrder) {
    item.sortOrder = ((await PortfolioProject.findOne().sort({ sortOrder: -1 }).select('sortOrder').lean())?.sortOrder ?? 0) + 1;
  }
}

/** One featured article at a time: it is the large one at the top of the Blog page. */
const keepOneFeatured = (kind, item) =>
  kind === 'blog' && item.isFeatured ? BlogPost.updateMany({ _id: { $ne: item._id }, isFeatured: true }, { $set: { isFeatured: false } }) : null;

const imageRequired = () => ApiError.badRequest('Please add an image', [{ field: 'image', message: 'Please add an image' }]);

export async function createContent(kind, { removeImage: _remove, ...input }, file, actor) {
  const { Model, folder, label } = KINDS[kind];
  if (!file) throw imageRequired();
  const image = await storeFile(file, { folder });
  try {
    const item = new Model({ ...input, image });
    await applyDerived(kind, item);
    await item.save();
    await keepOneFeatured(kind, item);
    logActivity({ action: `${kind}.create`, entity: kind, entityId: item._id, label: item.title, summary: `${label} added`, actor });
    return item;
  } catch (err) {
    await removeAsset(image);
    throw err;
  }
}

export async function updateContent(kind, id, input, file, actor) {
  const { folder, label } = KINDS[kind];
  const item = await load(kind, id);
  const previous = item.image?.toObject();
  if (!file && !previous?.publicId) throw imageRequired();
  const image = file ? await storeFile(file, { folder }) : null;
  try {
    // The article's address stays the same when its title changes, so shared links keep working.
    item.set({ ...input, ...(image && { image }) });
    await applyDerived(kind, item);
    await item.save();
  } catch (err) {
    await removeAsset(image);
    throw err;
  }
  await keepOneFeatured(kind, item);
  if (image) await removeAsset(previous);
  logActivity({ action: `${kind}.update`, entity: kind, entityId: item._id, label: item.title, summary: `${label} updated`, actor });
  return item;
}

export async function setPublished(kind, id, isPublished, actor) {
  const item = await load(kind, id);
  item.isPublished = isPublished;
  await applyDerived(kind, item);
  await item.save();
  logActivity({ action: `${kind}.status`, entity: kind, entityId: item._id, label: item.title, summary: `${KINDS[kind].label} ${isPublished ? 'published' : 'unpublished'}`, actor });
  return item;
}

export async function deleteContent(kind, id, actor) {
  const item = await load(kind, id);
  await item.deleteOne();
  await removeAsset(item.image);
  logActivity({ action: `${kind}.delete`, entity: kind, label: item.title, summary: `${KINDS[kind].label} deleted`, actor });
}

/* ---------- website ---------- */

const CARD = 'title slug excerpt image.url imageAlt category tags isFeatured publishedAt';

export async function publicPortfolio() {
  const projects = await PortfolioProject.find({ isPublished: true })
    .select('title description image.url imageAlt categories')
    .sort({ sortOrder: 1, _id: 1 })
    .lean();
  const used = new Set(projects.flatMap((p) => p.categories));
  const extra = [...used].filter((c) => !PORTFOLIO_CATEGORIES.includes(c)).sort();
  return { categories: [...PORTFOLIO_CATEGORIES, ...extra], projects };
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
