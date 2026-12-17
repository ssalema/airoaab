import { API_BASE_URL } from '../config/constants';

/** Address of the API server; empty when it is the same site. */
const API_ORIGIN = /^https?:/.test(API_BASE_URL) ? new URL(API_BASE_URL).origin : '';

/** Files kept on the API server ("/uploads/…", "/api/…") need its address when it is on another domain. */
export const fileUrl = (url) => (url?.startsWith('/') ? API_ORIGIN + url : url || '');

/** Picture resized and compressed by Cloudinary to what `width` screen pixels need (2x for sharp screens). */
export function imageUrl(url, width) {
  const address = fileUrl(url);
  if (!address.includes('res.cloudinary.com/')) return address;
  return address.replace('/image/upload/', `/image/upload/c_limit,w_${Math.ceil(width * 2)},f_auto,q_auto/`);
}
