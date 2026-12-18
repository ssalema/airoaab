/** Warranty periods and dates of BlueAab products. */
import { Product } from '../models/Product.js';
import { WarrantySetting } from '../models/WarrantySetting.js';
import { ApiError } from '../utils/ApiError.js';
import { addMonths } from '../utils/timezone.js';
import { logActivity } from './activity.service.js';
import { getMainCategory } from './catalog.service.js';

/** Warranty months of a product, or null if not set. */
export const monthsFor = (setting, productId) =>
  setting.products.find((p) => String(p.product) === String(productId))?.months ?? setting.defaultMonths ?? null;

/**
 * Warranty dates of a registration. Its saved period is used first,
 * so later changes in Settings do not affect it.
 */
export function warrantyOf(registration, setting) {
  const months = registration.warrantyMonths ?? monthsFor(setting, registration.product?._id ?? registration.product);
  if (!months) return null;
  const endsBefore = addMonths(registration.purchaseDate, months);
  return { months, startsAt: registration.purchaseDate, expiresAt: new Date(endsBefore.getTime() - 1), active: endsBefore > new Date() };
}

const blueAabProducts = async () => Product.find({ category: (await getMainCategory('blueaab'))._id }).sort({ createdAt: -1, _id: -1 }).select('name modelNumber isActive').lean();

export async function getWarrantySettings() {
  const [setting, products] = await Promise.all([WarrantySetting.getSingleton(), blueAabProducts()]);
  return {
    defaultMonths: setting.defaultMonths,
    products: products.map((p) => ({ ...p, months: setting.products.find((own) => own.product.equals(p._id))?.months ?? null })),
    updatedAt: setting.updatedAt,
  };
}

export async function updateWarrantySettings({ defaultMonths, products }, actor) {
  const own = products.filter((p) => p.months !== null);
  const known = new Set((await blueAabProducts()).map((p) => String(p._id)));
  if (own.some((p) => !known.has(p.product))) throw ApiError.badRequest('The product list has changed. Reload the page and try again.');
  const { _id } = await WarrantySetting.getSingleton();
  await WarrantySetting.updateOne({ _id }, { $set: { defaultMonths, products: own } });
  logActivity({ action: 'warranty.update', entity: 'settings', label: 'Warranty', summary: 'Warranty periods updated', actor });
  return getWarrantySettings();
}
