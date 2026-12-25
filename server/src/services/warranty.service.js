/** Warranty periods and dates of BlueAab products. */
import { InstallationRequest } from '../models/InstallationRequest.js';
import { Product } from '../models/Product.js';
import { ProductRegistration } from '../models/ProductRegistration.js';
import { WarrantySetting } from '../models/WarrantySetting.js';
import { ApiError } from '../utils/ApiError.js';
import { assertUnchanged } from '../utils/concurrency.js';
import { addMonths } from '../utils/timezone.js';
import { logActivity } from './activity.service.js';
import { getMainCategory } from './catalog.service.js';

/** Warranty months of a product, or null if not set. */
export const monthsFor = (setting, productId) =>
  setting.products.find((p) => String(p.product) === String(productId))?.months ?? setting.defaultMonths ?? null;

/**
 * Warranty dates of a registration. Its saved period is used first,
 * so later changes to the periods do not affect it.
 * The warranty starts once the product's installation is completed: until then it is `pending`, without dates.
 */
export function warrantyOf(registration, setting) {
  const months = registration.warrantyMonths ?? monthsFor(setting, registration.product?._id ?? registration.product);
  if (!months) return null;
  if (!registration.installedAt) return { months, startsAt: null, expiresAt: null, active: false, pending: true };
  const endsBefore = addMonths(registration.installedAt, months);
  return { months, startsAt: registration.installedAt, expiresAt: new Date(endsBefore.getTime() - 1), active: endsBefore > new Date(), pending: false };
}

/** When a ticket was completed. Older tickets have no `completedAt`, so their history is used. */
export const completionOf = (ticket) =>
  ticket.completedAt ?? ticket.statusHistory?.findLast((h) => h.status === 'completed')?.at ?? ticket.updatedAt;

/**
 * Sets the registration's installation date: when its first installation ticket that is still completed was completed.
 * Run after an installation ticket is completed, reopened or deleted.
 */
export async function syncInstalledAt(registration, session = null) {
  const completed = await InstallationRequest.find({ registration, status: 'completed' }).select('completedAt statusHistory updatedAt').session(session).lean();
  const times = completed.map((t) => new Date(completionOf(t)).getTime()).filter(Number.isFinite);
  const installedAt = times.length ? new Date(Math.min(...times)) : null;
  await ProductRegistration.updateOne({ _id: registration }, { $set: { installedAt } }, { session, timestamps: false });
  return installedAt;
}

const blueAabProducts = async () => Product.find({ category: (await getMainCategory('blueaab'))._id }).sort({ createdAt: -1, _id: -1 }).select('name modelNumber isActive').lean();

export async function getWarrantySettings() {
  const [setting, products] = await Promise.all([WarrantySetting.getSingleton(), blueAabProducts()]);
  return {
    defaultMonths: setting.defaultMonths,
    products: products.map((p) => ({ ...p, months: setting.ownMonths(p._id) })),
    updatedAt: setting.updatedAt,
  };
}

/** Saves the general period and every product's own one. Product forms save theirs through `WarrantySetting.setOwnMonths`. */
export async function updateWarrantySettings({ defaultMonths, products, updatedAt }, actor) {
  const setting = await WarrantySetting.getSingleton();
  assertUnchanged(setting, updatedAt, 'page');
  const own = products.filter((p) => p.months !== null);
  const known = new Set((await blueAabProducts()).map((p) => String(p._id)));
  if (own.some((p) => !known.has(p.product))) throw ApiError.badRequest('The product list has changed. Reload the page and try again.');
  // Matching updatedAt too, so a period saved from a product form in between is not overwritten.
  const { matchedCount } = await WarrantySetting.updateOne({ _id: setting._id, updatedAt: setting.updatedAt }, { $set: { defaultMonths, products: own } });
  if (!matchedCount) assertUnchanged({}, setting.updatedAt, 'page');
  logActivity({ action: 'warranty.update', entity: 'settings', label: 'Warranty', summary: 'Warranty periods updated', actor });
  return getWarrantySettings();
}
