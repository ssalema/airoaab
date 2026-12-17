/**
 * Moves files kept on this computer (development storage) to Cloudinary and updates the records.
 * Run once after adding the Cloudinary keys: `npm run media:cloudinary`. Safe to run again.
 */
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { env } from '../config/env.js';
import { AdminUser, BlogPost, BusinessSetting, PortfolioProject, Product, ProductRegistration, ServiceRequest } from '../models/index.js';
import { readLocalAsset, storeFile } from '../services/storage.service.js';

const FIELDS = [
  [Product, 'images', 'products'],
  [PortfolioProject, 'image', 'portfolio'],
  [BlogPost, 'image', 'blog'],
  [BusinessSetting, 'logo', 'branding'],
  [BusinessSetting, 'favicon', 'branding'],
  [AdminUser, 'avatar', 'admin'],
  [ProductRegistration, 'invoice', 'invoices'],
  [ServiceRequest, 'photos', 'service-photos'],
];

async function move(asset, folder) {
  if (asset?.provider !== 'local') return asset;
  const buffer = await readLocalAsset(asset);
  const stored = await storeFile({ buffer, size: buffer.length, originalname: asset.name, mimetype: asset.mime }, { folder, access: asset.access });
  return { ...stored, name: asset.name };
}

async function main() {
  if (!env.cloudinaryEnabled) throw new Error('Add the Cloudinary keys to server/.env first.');
  await connectDatabase();
  let moved = 0;
  for (const [Model, field, folder] of FIELDS) {
    for (const doc of await Model.find({ [`${field}.provider`]: 'local' }).lean()) {
      const value = doc[field];
      const next = Array.isArray(value) ? await Promise.all(value.map((a) => move(a, folder))) : await move(value, folder);
      await Model.updateOne({ _id: doc._id }, { $set: { [field]: next } });
      moved += 1;
    }
  }
  console.log(`✅ ${moved} record(s) now use Cloudinary. The local copies in server/.data/uploads can be deleted.`);
}

main()
  .catch((err) => {
    console.error('❌', err.message);
    process.exitCode = 1;
  })
  .finally(disconnectDatabase);
