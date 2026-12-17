import { API_BASE_URL } from '../config/constants';

/** Empty when the API is on the same site. */
const API_ORIGIN = /^https?:/.test(API_BASE_URL) ? new URL(API_BASE_URL).origin : '';

/** Full address of a file kept on the API server. */
export const fileUrl = (url) => (url?.startsWith('/') ? API_ORIGIN + url : url || '');

/** Cloudinary image resized for `width` pixels (2x for sharp screens). */
export function imageUrl(url, width) {
  const address = fileUrl(url);
  if (!address.includes('res.cloudinary.com/')) return address;
  return address.replace('/image/upload/', `/image/upload/c_limit,w_${Math.ceil(width * 2)},f_auto,q_auto/`);
}
