/** Products and product categories. */
import { Product } from '../models/Product.js';
import { ProductCategory } from '../models/ProductCategory.js';
import { ProductRegistration } from '../models/ProductRegistration.js';
import { ApiError } from '../utils/ApiError.js';
import { buildPaginationMeta, escapeRegex, sortSpec } from '../utils/query.js';
import { uniqueSlug } from '../utils/slug.js';
import { logActivity } from './activity.service.js';
import { removeAssets, storeFiles } from './storage.service.js';

export const MAX_PRODUCT_IMAGES = 6;

/* ---------- categories ---------- */

export const listMainCategories = () => ProductCategory.find({ parent: null }).sort({ sortOrder: 1 }).lean();

export async function getMainCategory(slug) {
  const category = await ProductCategory.findOne({ slug, parent: null }).lean();
  if (!category) throw ApiError.notFound('Product category not found');
  return category;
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

async function assertNameFree(parent, name, excludeId = null) {
  const taken = await ProductCategory.exists({ parent, name: { $regex: `^${escapeRegex(name)}$`, $options: 'i' }, _id: { $ne: excludeId } });
  if (taken) throw ApiError.conflict('A category with this name already exists', [{ field: 'name', message: 'This name is already used' }]);
}

export async function createSubCategory(slug, input, actor) {
  const parent = await getMainCategory(slug);
  await assertNameFree(parent._id, input.name);
  const category = await ProductCategory.create({ ...input, parent: parent._id, slug: await uniqueSlug(ProductCategory, `${slug} ${input.name}`) });
  logActivity({ action: 'category.create', entity: 'products', entityId: category._id, label: category.name, summary: `${parent.name} category added`, actor });
  return category;
}

async function getSubCategory(id) {
  const category = await ProductCategory.findOne({ _id: id, parent: { $ne: null } });
  if (!category) throw ApiError.notFound('Category not found');
  return category;
}

export async function updateSubCategory(id, input, actor) {
  const category = await getSubCategory(id);
  await assertNameFree(category.parent, input.name, category._id);
  category.set(input);
  await category.save();
  logActivity({ action: 'category.update', entity: 'products', entityId: category._id, label: category.name, summary: 'Category updated', actor });
  return category;
}

export async function deleteSubCategory(id, actor) {
  const category = await getSubCategory(id);
  const count = await Product.countDocuments({ subCategory: category._id });
  if (count) throw ApiError.conflict(`${count} product(s) use this category. Move or delete them first.`);
  await category.deleteOne();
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

async function findProduct(id) {
  const product = await Product.findById(id);
  if (!product) throw ApiError.notFound('Product not found');
  return product;
}

export const getProduct = async (id) => (await findProduct(id)).toObject();

async function assertSubCategory(subCategory, categoryId) {
  if (subCategory && !(await ProductCategory.exists({ _id: subCategory, parent: categoryId }))) {
    throw ApiError.badRequest('Select a category from the list', [{ field: 'subCategory', message: 'Select a category from the list' }]);
  }
}

/**
 * Final image list: `order` holds the ids of kept images and "new" for each uploaded file, in display
 * order. Only images already on the product can be kept, so an id from elsewhere is ignored.
 */
function arrangeImages(current, order, uploaded) {
  const kept = new Map(current.map((image) => [image.publicId, image]));
  const queue = [...uploaded];
  const arranged = order.map((key) => (key === 'new' ? queue.shift() : kept.get(key))).filter(Boolean);
  return [...arranged, ...queue];
}

const nextSortOrder = async (Model, filter = {}) => ((await Model.findOne(filter).sort({ sortOrder: -1 }).select('sortOrder').lean())?.sortOrder ?? 0) + 1;

const assertImageCount = (count) => {
  if (count > MAX_PRODUCT_IMAGES) {
    const message = `A product can have up to ${MAX_PRODUCT_IMAGES} images`;
    throw ApiError.badRequest(message, [{ field: 'images', message }]);
  }
};

export async function createProduct({ category: slug, imageOrder, sortOrder, ...input }, files, actor) {
  const category = await getMainCategory(slug);
  await assertSubCategory(input.subCategory, category._id);
  assertImageCount(files.length);
  const uploaded = await storeFiles(files, { folder: 'products' });
  try {
    const product = await Product.create({
      ...input,
      category: category._id,
      sortOrder: sortOrder ?? (await nextSortOrder(Product, { category: category._id })),
      images: arrangeImages([], imageOrder, uploaded),
    });
    logActivity({ action: 'product.create', entity: 'products', entityId: product._id, label: product.name, summary: `${category.name} product added`, actor });
    return product;
  } catch (err) {
    await removeAssets(uploaded);
    throw err;
  }
}

export async function updateProduct(id, { category: _category, imageOrder, sortOrder, ...input }, files, actor) {
  const product = await findProduct(id);
  await assertSubCategory(input.subCategory, product.category);
  const before = product.images.map((image) => image.toObject());
  const keptCount = before.filter((image) => imageOrder.includes(image.publicId)).length;
  assertImageCount(keptCount + files.length);

  const uploaded = await storeFiles(files, { folder: 'products' });
  const images = arrangeImages(before, imageOrder, uploaded);
  try {
    product.set({ ...input, images, ...(sortOrder !== undefined && { sortOrder }) });
    await product.save();
  } catch (err) {
    await removeAssets(uploaded);
    throw err;
  }
  const stillUsed = new Set(images.map((image) => image.publicId));
  await removeAssets(before.filter((image) => !stillUsed.has(image.publicId)));
  logActivity({ action: 'product.update', entity: 'products', entityId: product._id, label: product.name, summary: 'Product updated', actor });
  return product;
}

export async function setProductActive(id, isActive, actor) {
  const product = await findProduct(id);
  product.isActive = isActive;
  await product.save();
  logActivity({ action: 'product.status', entity: 'products', entityId: product._id, label: product.name, summary: isActive ? 'Product activated' : 'Product deactivated', actor });
  return product;
}

export async function deleteProduct(id, actor) {
  const product = await findProduct(id);
  // Registrations keep their own copy of the product details, so history stays complete.
  await ProductRegistration.updateMany({ product: product._id }, { $set: { product: null } });
  await product.deleteOne();
  await removeAssets(product.images);
  logActivity({ action: 'product.delete', entity: 'products', label: product.name, summary: 'Product deleted', actor });
}

/* ---------- website ---------- */

/** BlueAab products customers can register: active, and not in a hidden category. */
export async function listRegistrableProducts() {
  const category = await ProductCategory.findOne({ slug: 'blueaab', parent: null, isActive: true }).select('_id').lean();
  if (!category) return [];
  const hidden = await ProductCategory.find({ parent: category._id, isActive: false }).distinct('_id');
  return Product.find({ category: category._id, isActive: true, subCategory: { $nin: hidden } })
    .sort({ sortOrder: 1, _id: 1 })
    .select('name modelNumber')
    .lean();
}
export const findRegistrableProduct = async (id) => (await listRegistrableProducts()).find((p) => String(p._id) === id);

const publicImage = ({ url }) => ({ url });

export async function publicProducts(slug) {
  const category = await ProductCategory.findOne({ slug, parent: null, isActive: true }).lean();
  if (!category) throw ApiError.notFound('Product category not found');
  const [products, subCategories] = await Promise.all([
    Product.find({ category: category._id, isActive: true }).sort({ sortOrder: 1, _id: 1 }).lean(),
    ProductCategory.find({ parent: category._id, isActive: true }).sort({ sortOrder: 1, _id: 1 }).select('name description').lean(),
  ]);
  const visible = new Set(subCategories.map((c) => String(c._id)));
  return {
    category: { name: category.name, slug: category.slug },
    subCategories,
    products: products
      // Deactivating a category hides its products too.
      .filter((p) => !p.subCategory || visible.has(String(p.subCategory)))
      .map(({ _id, name, modelNumber, description, images, imageAlt, icon, specifications, subCategory }) => ({
        _id, name, modelNumber, description, images: images.map(publicImage), imageAlt, icon, specifications, subCategory,
      })),
  };
}
