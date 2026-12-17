import { shrinkImage } from './shrinkImage';

export const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const MAX_MB = 5;

/** Checks a chosen picture and makes large ones smaller. Throws a message the admin can act on. */
export async function prepareImage(file) {
  if (!IMAGE_TYPES.includes(file.type)) throw new Error(`"${file.name}" is not a PNG, JPG or WEBP picture.`);
  const ready = await shrinkImage(file);
  if (ready.size > MAX_MB * 1024 * 1024) throw new Error(`"${file.name}" is larger than ${MAX_MB} MB.`);
  return ready;
}
