/** Products and product categories. */
import { PRODUCT_CATEGORIES } from '../constants/index.js';
import { Product } from '../models/Product.js';
import { ProductCategory } from '../models/ProductCategory.js';
import { ProductRegistration } from '../models/ProductRegistration.js';
import { WarrantySetting } from '../models/WarrantySetting.js';
import { ApiError } from '../utils/ApiError.js';
import { assertUnchanged, hold, inTransaction } from '../utils/concurrency.js';
import { buildPaginationMeta, escapeRegex, sortSpec } from '../utils/query.js';
import { uniqueSlug } from '../utils/slug.js';
import { logActivity } from './activity.service.js';
import { removeAssets, storeFiles } from './storage.service.js';

export const MAX_PRODUCT_IMAGES = 6;

/* ---------- categories ---------- */

/**
 * Creates missing main categories when the server starts.
 * Categories saved before search engine details existed get the first ones, once.
 */
export const ensureMainCategories = () =>
  ProductCategory.bulkWrite(
    PRODUCT_CATEGORIES.flatMap(({ slug, seoTitle = '', seoDescription = '', ...rest }) => [
      { updateOne: { filter: { slug }, update: { $setOnInsert: { ...rest, seoTitle, seoDescription } }, upsert: true } },
      { updateOne: { filter: { slug, parent: null, seoTitle: { $exists: false } }, update: { $set: { seoTitle, seoDescription } } } },
    ]),
  );

/** Only BlueAab products have their own page and a warranty period. */
export const PAGE_CATEGORY = 'blueaab';

/** Gives BlueAab products saved before product pages existed their page address. Runs when the server starts. */
export async function ensureProductSlugs() {
  const category = await ProductCategory.findOne({ slug: PAGE_CATEGORY, parent: null }).select('_id').lean();
  if (!category) return;
  const missing = await Product.find({ category: category._id, slug: { $exists: false } }).sort({ createdAt: 1, _id: 1 }).select('name').lean();
  for (const { _id, name } of missing) {
    await Product.updateOne({ _id, slug: { $exists: false } }, { $set: { slug: await uniqueSlug(Product, name, _id) } });
  }
}

export async function getMainCategory(slug) {
  const category = await ProductCategory.findOne({ slug, parent: null }).lean();
  if (!category) throw ApiError.notFound('Product category not found');
  return category;
}

const seoOf = ({ name, slug, seoTitle, seoDescription, updatedAt }) => ({ name, slug, seoTitle: seoTitle ?? '', seoDescription: seoDescription ?? '', updatedAt });

/** Search engine details of a main category's page. */
export const getCategorySeo = async (slug) => seoOf(await getMainCategory(slug));

export async function updateCategorySeo(slug, { updatedAt, ...input }, actor) {
  const category = await ProductCategory.findOne({ slug, parent: null });
  if (!category) throw ApiError.notFound('Product category not found');
  assertUnchanged(category, updatedAt, 'page');
  category.set(input);
  await category.save();
  logActivity({ action: 'category.seo', entity: 'products', entityId: category._id, label: category.name, summary: 'Search engine details updated', actor });
  return seoOf(category);
}

export async function listSubCategories(slug) {
  const parent = await getMainCategory(slug);
  const [items, counts] = await Promise.all([
    ProductCategory.find({ parent: parent._id }).sort({ sortOrder: 1, _id: 1 }).lean(),
    Product.aggregate([{ $match: { category: parent._id, subCategory: { $ne: null } } }, { $group: { _id: '$subCategory', count: { $sum: 1 } } }]),
  ]);
  const countOf = new Map(counts.map((c) => [String(c._id), c.count]));
  return items.map((item) => ({ ...item, productCount: countOf.get(String(item._id)) ?? 0 }));
}

/** Locks the main category, so two categories cannot take the same name. */
async function claimName(session, parent, name, excludeId = null) {
  await hold(ProductCategory, { _id: parent }, session);
  const taken = await ProductCategory.exists({ parent, name: { $regex: `^${escapeRegex(name)}$`, $options: 'i' }, _id: { $ne: excludeId } }).session(session);
  if (taken) throw ApiError.conflict('A category with this name already exists', [{ field: 'name', message: 'This name is already used' }]);
}

export async function createSubCategory(slug, { updatedAt: _version, ...input }, actor) {
  const parent = await getMainCategory(slug);
  const [category] = await inTransaction(async (session) => {
    await claimName(session, parent._id, input.name);
    return ProductCategory.create([{ ...input, parent: parent._id, slug: await uniqueSlug(ProductCategory, `${slug} ${input.name}`) }], { session });
  });
  logActivity({ action: 'category.create', entity: 'products', entityId: category._id, label: category.name, summary: `${parent.name} category added`, actor });
  return category;
}

async function getSubCategory(id, session) {
  const category = await ProductCategory.findOne({ _id: id, parent: { $ne: null } }).session(session);
  if (!category) throw ApiError.notFound('Category not found');
  return category;
}

export async function updateSubCategory(id, { updatedAt, ...input }, actor) {
  const category = await inTransaction(async (session) => {
    const found = await getSubCategory(id, session);
    assertUnchanged(found, updatedAt, 'category');
    await claimName(session, found.parent, input.name, found._id);
    found.set(input);
    return found.save({ session });
  });
  logActivity({ action: 'category.update', entity: 'products', entityId: category._id, label: category.name, summary: 'Category updated', actor });
  return category;
}

export async function deleteSubCategory(id, actor) {
  const category = await inTransaction(async (session) => {
    const found = await getSubCategory(id, session);
    const count = await Product.countDocuments({ subCategory: found._id }).session(session);
    if (count) throw ApiError.conflict(`${count} product(s) use this category. Move or delete them first.`);
    await found.deleteOne({ session });
    return found;
  });
  logActivity({ action: 'category.delete', entity: 'products', label: category.name, summary: 'Category deleted', actor });
}

/* ---------- products ---------- */

export async function listProducts({ category: slug, subCategory, active, page, limit, search, sort, order }) {
  const category = await getMainCategory(slug);
  const filter = { category: category._id };
  if (subCategory) filter.subCategory = subCategory;
  if (active !== undefined) filter.isActive = active;
  if (search) {
    const $regex = escapeRegex(search);
    filter.$or = ['name', 'modelNumber', 'description'].map((field) => ({ [field]: { $regex, $options: 'i' } }));
  }
  const [items, total] = await Promise.all([
    Product.find(filter).populate('subCategory', 'name').sort(sortSpec(sort, order)).skip((page - 1) * limit).limit(limit).lean(),
    Product.countDocuments(filter),
  ]);
  return { items, meta: buildPaginationMeta({ page, limit, total }) };
}

async function findProduct(id, session = null) {
  const product = await Product.findById(id).session(session);
  if (!product) throw ApiError.notFound('Product not found');
  return product;
}

/** With the product's own warranty months. They are kept in the warranty settings, so the Warranty page shows the same ones. */
export async function getProduct(id) {
  const [product, warranty] = await Promise.all([findProduct(id), WarrantySetting.getSingleton()]);
  return { ...product.toObject(), warrantyMonths: warranty.ownMonths(product._id) };
}

/** Saves a BlueAab product's own warranty months. Undefined: keeps the saved ones. */
async function saveWarranty(product, months, session) {
  if (months === undefined || !(await ProductCategory.exists({ _id: product.category, slug: PAGE_CATEGORY }).session(session))) return;
  await WarrantySetting.setOwnMonths(product._id, months, session);
}

/** With a `session`, also locks the category until the product is saved. */
async function assertSubCategory(subCategory, categoryId, session) {
  if (!subCategory) return;
  const filter = { _id: subCategory, parent: categoryId };
  if (!(session ? await hold(ProductCategory, filter, session) : await ProductCategory.exists(filter))) {
    throw ApiError.badRequest('Select a category from the list', [{ field: 'subCategory', message: 'Select a category from the list' }]);
  }
}

/** `order` holds kept image ids and "new" for each upload. Unknown ids are ignored. */
function arrangeImages(current, order, uploaded) {
  const kept = new Map(current.map((image) => [image.publicId, image]));
  const queue = [...uploaded];
  const arranged = order.map((key) => (key === 'new' ? queue.shift() : kept.get(key))).filter(Boolean);
  return [...arranged, ...queue];
}

const assertImageCount = (count) => {
  if (count > MAX_PRODUCT_IMAGES) {
    const message = `A product can have up to ${MAX_PRODUCT_IMAGES} images`;
    throw ApiError.badRequest(message, [{ field: 'images', message }]);
  }
};

/** Adds a product. If sent again, updates the one already added. */
export async function createProduct({ category: slug, imageOrder, updatedAt: _version, warrantyMonths, ...input }, files, actor) {
  const findRepeat = () => (input.requestId ? Product.exists({ requestId: input.requestId }) : null);
  const updateRepeat = ({ _id }) => updateProduct(_id, { ...input, warrantyMonths, imageOrder }, files, actor);
  const repeat = await findRepeat();
  if (repeat) return updateRepeat(repeat);
  const category = await getMainCategory(slug);
  await assertSubCategory(input.subCategory, category._id);
  assertImageCount(files.length);
  await WarrantySetting.getSingleton();
  const uploaded = await storeFiles(files, { folder: 'products' });
  try {
    const details = {
      ...input,
      category: category._id,
      images: arrangeImages([], imageOrder, uploaded),
      ...(slug === PAGE_CATEGORY && { slug: await uniqueSlug(Product, input.name) }),
    };
    const [product] = await inTransaction(async (session) => {
      await assertSubCategory(input.subCategory, category._id, session);
      const created = await Product.create([details], { session });
      await saveWarranty(created[0], warrantyMonths, session);
      return created;
    });
    logActivity({ action: 'product.create', entity: 'products', entityId: product._id, label: product.name, summary: `${category.name} product added`, actor });
    return product;
  } catch (err) {
    await removeAssets(uploaded);
    const saved = err?.code === 11000 && (await findRepeat());
    if (saved) return updateRepeat(saved);
    throw err;
  }
}

export async function updateProduct(id, { category: _category, imageOrder, updatedAt, warrantyMonths, ...input }, files, actor) {
  const loadChecked = async (session) => {
    const product = await findProduct(id, session);
    assertUnchanged(product, updatedAt, 'product');
    await assertSubCategory(input.subCategory, product.category, session);
    const before = product.images.map((image) => image.toObject());
    const keptCount = before.filter((image) => imageOrder.includes(image.publicId)).length;
    assertImageCount(keptCount + files.length);
    return { product, before };
  };
  // Check before uploading pictures, and again while saving.
  await loadChecked();
  await WarrantySetting.getSingleton();
  const uploaded = await storeFiles(files, { folder: 'products' });
  let saved;
  try {
    saved = await inTransaction(async (session) => {
      const { product, before } = await loadChecked(session);
      const images = arrangeImages(before, imageOrder, uploaded);
      product.set({ ...input, images });
      await product.save({ session });
      await saveWarranty(product, warrantyMonths, session);
      const stillUsed = new Set(images.map((image) => image.publicId));
      return { product, unused: before.filter((image) => !stillUsed.has(image.publicId)) };
    });
  } catch (err) {
    await removeAssets(uploaded);
    throw err;
  }
  const { product, unused } = saved;
  await removeAssets(unused);
  logActivity({ action: 'product.update', entity: 'products', entityId: product._id, label: product.name, summary: 'Product updated', actor });
  return product;
}

export async function setProductActive(id, isActive, actor) {
  const product = await findProduct(id);
  product.isActive = isActive;
  await product.save();
  logActivity({ action: 'product.status', entity: 'products', entityId: product._id, label: product.name, summary: isActive ? 'Product published' : 'Product unpublished', actor });
  return product;
}

export async function deleteProduct(id, actor) {
  const product = await findProduct(id);
  // Registrations keep their own copy of the product details.
  await ProductRegistration.updateMany({ product: product._id }, { $set: { product: null } });
  await product.deleteOne();
  await removeAssets(product.images);
  logActivity({ action: 'product.delete', entity: 'products', label: product.name, summary: 'Product deleted', actor });
  return product;
}

/* ---------- website ---------- */

/** Active BlueAab products that customers can register. */
export async function listRegistrableProducts() {
  const category = await ProductCategory.findOne({ slug: 'blueaab', parent: null, isActive: true }).select('_id').lean();
  if (!category) return [];
  const hidden = await ProductCategory.find({ parent: category._id, isActive: false }).distinct('_id');
  return Product.find({ category: category._id, isActive: true, subCategory: { $nin: hidden } })
    .sort({ createdAt: -1, _id: -1 })
    .select('name modelNumber')
    .lean();
}
export const findRegistrableProduct = async (id) => (await listRegistrableProducts()).find((p) => String(p._id) === id);

const publicImage = ({ url }) => ({ url });

export async function publicProducts(slug) {
  const category = await ProductCategory.findOne({ slug, parent: null, isActive: true }).lean();
  if (!category) throw ApiError.notFound('Product category not found');
  const [products, subCategories] = await Promise.all([
    Product.find({ category: category._id, isActive: true }).sort({ createdAt: -1, _id: -1 }).lean(),
    ProductCategory.find({ parent: category._id, isActive: true }).sort({ sortOrder: 1, _id: 1 }).select('name description').lean(),
  ]);
  const visible = new Set(subCategories.map((c) => String(c._id)));
  return {
    category: { name: category.name, slug: category.slug, seo: { title: category.seoTitle ?? '', description: category.seoDescription ?? '' } },
    subCategories,
    products: products
      // Hidden categories hide their products too.
      .filter((p) => !p.subCategory || visible.has(String(p.subCategory)))
      .map(({ _id, slug: page, name, modelNumber, description, images, icon, specifications, subCategory }) => ({
        _id, slug: page, name, modelNumber, description, images: images.map(publicImage), icon, specifications, subCategory,
      })),
  };
}

/** A BlueAab product's own page. Hidden products and products of hidden categories are not found. */
export async function publicProduct(slug) {
  const notFound = ApiError.notFound('Product not found');
  const category = await ProductCategory.findOne({ slug: PAGE_CATEGORY, parent: null, isActive: true }).select('_id').lean();
  if (!category) throw notFound;
  const product = await Product.findOne({ category: category._id, slug, isActive: true }).lean();
  if (!product) throw notFound;
  const subCategory = product.subCategory && (await ProductCategory.findOne({ _id: product.subCategory, isActive: true }).select('name').lean());
  if (product.subCategory && !subCategory) throw notFound;
  const { _id, name, modelNumber, description, images, icon, specifications, seoTitle, seoDescription, updatedAt } = product;
  return {
    _id,
    slug,
    name,
    modelNumber,
    description,
    images: images.map(publicImage),
    icon,
    specifications,
    subCategory: subCategory?.name ?? '',
    seo: { title: seoTitle ?? '', description: seoDescription ?? '' },
    updatedAt,
  };
}
