import { BusinessSetting } from '../models/BusinessSetting.js';
import { logActivity } from './activity.service.js';
import { removeAsset, storeFile } from './storage.service.js';

const present = (s) => {
  const { key, _id, logo, favicon, ...plain } = s.toObject({ flattenMaps: true });
  return { ...plain, logo: logo?.url ?? '', favicon: favicon?.url ?? '' };
};

export const getSettings = async () => present(await BusinessSetting.getSingleton());

/** Saves the given fields, noting the time on each one that really changed. */
export async function updateSettings(input, actor) {
  const settings = await BusinessSetting.getSingleton();
  const now = new Date();
  const changed = Object.keys(input).filter((field) => settings[field] !== input[field]);
  if (changed.length) {
    for (const field of changed) {
      settings[field] = input[field];
      settings.fieldUpdatedAt.set(field, now);
    }
    await settings.save();
    logActivity({ action: 'settings.update', entity: 'settings', label: 'Business settings', summary: 'Business settings updated', actor });
  }
  return present(settings);
}

/** Replaces (or with no file, removes) the logo or favicon. */
export async function updateBranding(field, file, actor) {
  const image = file ? await storeFile(file, { folder: 'branding', maxWidth: field === 'favicon' ? 256 : 800 }) : {};
  const { _id } = await BusinessSetting.getSingleton();
  const before = await BusinessSetting.findByIdAndUpdate(
    _id,
    { $set: { [field]: image, [`fieldUpdatedAt.${field}`]: new Date() } },
    { returnDocument: 'before' },
  ).lean();
  await removeAsset(before[field]);
  logActivity({ action: 'settings.update', entity: 'settings', label: field === 'logo' ? 'Business logo' : 'Favicon', summary: file ? 'Image replaced' : 'Image removed', actor });
  return getSettings();
}

/** What every website page needs. */
export async function publicSettings() {
  const { fieldUpdatedAt, createdAt, updatedAt, ...visible } = await getSettings();
  return visible;
}
