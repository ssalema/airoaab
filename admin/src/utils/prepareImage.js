import { shrinkImage } from './shrinkImage';

export const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

/** Checks a picture and makes large ones smaller. Throws a readable message. */
export async function prepareImage(file, maxMb = 5) {
  if (!IMAGE_TYPES.includes(file.type)) throw new Error(`"${file.name}" is not a PNG, JPG or WEBP picture.`);
  const ready = await shrinkImage(file);
  if (ready.size > maxMb * 1024 * 1024) throw new Error(`"${file.name}" is larger than ${maxMb} MB.`);
  return ready;
}
