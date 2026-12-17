import axios from 'axios';
import { customerToken, expireSession } from './customerSession.js';

const BASE = (import.meta.env.VITE_API_URL || '/api/v1').replace(/\/+$/, '');
/** Server address for files kept on the API server ("/uploads/…"); empty when served from this site. */
const FILE_ORIGIN = /^https?:/.test(BASE) ? new URL(BASE).origin : '';

const http = axios.create({ baseURL: `${BASE}/public`, timeout: 30_000 });

/** Turns any failure into { message, fields, offline } for the forms and pages. */
http.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && err.config.headers.Authorization && customerToken()) expireSession();
    const body = err.response?.data;
    const offline = !err.response;
    const message =
      body?.message && body.message !== 'Validation failed'
        ? body.message
        : offline
          ? 'Could not reach the server. Please check your internet connection and try again.'
          : body?.errors?.length
            ? 'Please check the highlighted fields.'
            : 'Something went wrong. Please try again.';
    return Promise.reject(Object.assign(new Error(message), { status: err.response?.status, fields: body?.errors ?? [], offline }));
  },
);

const get = async (url, params, signal) => (await http.get(url, { params, signal })).data;

/** Added to the requests of a known BlueAab customer. */
const asCustomer = () => (customerToken() ? { headers: { Authorization: `Bearer ${customerToken()}` } } : {});

/** Uploads get minutes, not seconds: a photo over a slow mobile connection takes time. */
const UPLOAD_TIMEOUT = 5 * 60_000;
function postForm(url, data, field, files, onProgress) {
  const form = new FormData();
  form.append('data', JSON.stringify(data));
  for (const file of files) form.append(field, file);
  return http.post(url, form, {
    ...asCustomer(),
    timeout: UPLOAD_TIMEOUT,
    onUploadProgress: ({ loaded, total }) => total && onProgress?.(Math.round((loaded / total) * 100)),
  });
}
const payload = async (request) => (await request).data.data;

export const api = {
  site: () => get('/site').then((r) => r.data),
  formOptions: () => get('/form-options').then((r) => r.data),
  products: (slug) => get(`/products/${slug}`).then((r) => r.data),
  portfolio: () => get('/portfolio').then((r) => r.data),
  blogPosts: (params, signal) => get('/blog', params, signal),
  blogSidebar: () => get('/blog/sidebar').then((r) => r.data),
  blogPost: (slug) => get(`/blog/posts/${slug}`).then((r) => r.data),

  lookupCustomer: (data) => payload(http.post('/customers/lookup', data)),
  customer: () => payload(http.get('/customers/me', asCustomer())),
  requestDetailsUpdate: (data) => payload(http.post('/customer-updates', data, asCustomer())),
  registerProduct: (data, invoice, onProgress) => payload(postForm('/registrations', data, 'invoice', [invoice], onProgress)),
  requestInstallation: (data) => payload(http.post('/installations', data, asCustomer())),
  requestService: (data, photos, onProgress) => payload(postForm('/services', data, 'photos', photos, onProgress)),
  sendEnquiry: (data) => payload(http.post('/enquiries', data)),
};

/** Image address, resized and compressed by Cloudinary when it is stored there. */
export function imageUrl(url, width = 800) {
  if (!url) return '';
  if (url.startsWith('/uploads/')) return FILE_ORIGIN + url;
  return url.replace(/(res\.cloudinary\.com\/[^/]+\/image\/upload\/)(?!f_auto)/, `$1f_auto,q_auto,c_limit,w_${width}/`);
}
