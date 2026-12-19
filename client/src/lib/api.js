import axios from 'axios';
import { API_BASE, diagnose, NETWORK_ISSUES, recordTiming, trackRequest } from './connection.js';
import { customerToken, expireSession } from './customerSession.js';

/** Address of files on the API server. Empty when it is the same site. */
const FILE_ORIGIN = /^https?:/.test(API_BASE) ? new URL(API_BASE).origin : '';

const http = axios.create({ baseURL: `${API_BASE}/public`, timeout: 30_000 });

http.interceptors.request.use((config) => {
  trackRequest(1);
  config.sentAt = performance.now();
  return config;
});

/** Saves with a request id are stored only once. Lookups save nothing. */
const isSave = ({ method, data }) => {
  if (method !== 'post') return false;
  const body = data instanceof FormData ? data.get('data') : data;
  return typeof body === 'string' && /"requestId"\s*:/.test(body);
};

/** The server's message, or the connection problem. */
function messageFor(err, issue) {
  if (issue) {
    const { lead, message } = NETWORK_ISSUES[issue];
    return err.config && isSave(err.config) ? `${lead} We couldn't confirm it was saved. Please try again; it won't be saved twice.` : message;
  }
  const body = err.response?.data;
  if (body?.message && body.message !== 'Validation failed') return body.message;
  return body?.errors?.length ? 'Please check the highlighted fields.' : 'Something went wrong. Please try again.';
}

/** Turns any failure into { message, status, fields, retryAfter, offline, networkIssue }. `offline`: no answer came. */
http.interceptors.response.use(
  (res) => {
    trackRequest(-1);
    recordTiming(performance.now() - res.config.sentAt, res.headers);
    return res;
  },
  async (err) => {
    trackRequest(-1);
    if (axios.isCancel(err)) throw err;
    if (err.response?.status === 401 && err.config.headers.Authorization && customerToken()) expireSession();
    const networkIssue = await diagnose(err);
    throw Object.assign(new Error(messageFor(err, networkIssue)), {
      status: err.response?.status,
      fields: err.response?.data?.errors ?? [],
      retryAfter: err.response?.data?.retryAfter ?? 0,
      offline: !err.response,
      timedOut: err.code === 'ECONNABORTED',
      networkIssue,
    });
  },
);

const get = async (url, params, signal) => (await http.get(url, { params, signal })).data;

/** Adds the customer's token. */
const asCustomer = () => (customerToken() ? { headers: { Authorization: `Bearer ${customerToken()}` } } : {});

/** Adds the CAPTCHA token. */
const withCaptcha = (token) => (token ? { 'X-Captcha-Token': token } : {});

/** Uploads on slow connections need minutes. */
const UPLOAD_TIMEOUT = 5 * 60_000;
function postForm(url, data, field, files, onProgress, captcha) {
  const form = new FormData();
  form.append('data', JSON.stringify(data));
  for (const file of files) form.append(field, file);
  return http.post(url, form, {
    headers: { ...asCustomer().headers, ...withCaptcha(captcha) },
    timeout: UPLOAD_TIMEOUT,
    onUploadProgress: ({ loaded, total }) => total && onProgress?.(Math.round((loaded / total) * 100)),
  });
}
const payload = async (request) => (await request).data.data;

export const api = {
  site: () => get('/site').then((r) => r.data),
  formOptions: () => get('/form-options').then((r) => r.data),
  products: (slug) => get(`/products/${slug}`).then((r) => r.data),
  blueAabProduct: (slug) => get(`/blueaab/products/${slug}`).then((r) => r.data),
  portfolio: () => get('/portfolio').then((r) => r.data),
  testimonials: () => get('/testimonials').then((r) => r.data),
  blogPosts: (params, signal) => get('/blog', params, signal),
  blogSidebar: () => get('/blog/sidebar').then((r) => r.data),
  blogPost: (slug) => get(`/blog/posts/${slug}`).then((r) => r.data),

  lookupCustomer: (data, captcha) => payload(http.post('/customers/lookup', data, { headers: withCaptcha(captcha) })),
  verifyCustomer: (data) => payload(http.post('/customers/verify', data)),
  checkContactNumber: (contactNumber, captcha) => payload(http.post('/customers/check', { contactNumber }, { headers: withCaptcha(captcha) })),
  customer: () => payload(http.get('/customers/me', asCustomer())),
  requestDetailsUpdate: (data) => payload(http.post('/customer-updates', data, asCustomer())),
  registerProduct: (data, invoice, onProgress, captcha) => payload(postForm('/registrations', data, 'invoice', [invoice], onProgress, captcha)),
  requestInstallation: (data) => payload(http.post('/installations', data, asCustomer())),
  requestService: (data, photos, onProgress) => payload(postForm('/services', data, 'photos', photos, onProgress)),
  sendEnquiry: (data, captcha) => payload(http.post('/enquiries', data, { headers: withCaptcha(captcha) })),
};

/** Image address, resized by Cloudinary when stored there. */
export function imageUrl(url, width = 800) {
  if (!url) return '';
  if (url.startsWith('/uploads/')) return FILE_ORIGIN + url;
  return url.replace(/(res\.cloudinary\.com\/[^/]+\/image\/upload\/)(?!f_auto)/, `$1f_auto,q_auto,c_limit,w_${width}/`);
}
