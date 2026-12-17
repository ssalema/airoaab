import { http, unwrap } from './http';

/** Drops empty filters, so the API receives only real ones. */
const clean = (params = {}) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '' && v !== 'all'));

const get = (url, params) => unwrap(http.get(url, { params: clean(params) }));

/** Pictures over a slow mobile connection need minutes, not the usual 30 seconds. */
const UPLOAD_TIMEOUT_MS = 5 * 60_000;

/** Form with pictures: the fields as JSON under `data`, the files under `field`. `onProgress` gets 0 to 100. */
function sendForm(method, url, { data, field, files = [], onProgress }) {
  const form = new FormData();
  if (data) form.append('data', JSON.stringify(data));
  for (const file of files) form.append(field, file);
  return unwrap(
    http.request({
      method,
      url,
      data: form,
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: UPLOAD_TIMEOUT_MS,
      onUploadProgress: (e) => e.total && onProgress?.(Math.round((e.loaded / e.total) * 100)),
    }),
  );
}

export const authApi = {
  login: (body) => unwrap(http.post('/auth/login', body)),
  logout: () => unwrap(http.post('/auth/logout')),
  updateProfile: (data, avatar, onProgress) => sendForm('put', '/auth/profile', { data, field: 'avatar', files: avatar ? [avatar] : [], onProgress }),
  changePassword: (body) => unwrap(http.put('/auth/password', body)),
};

export const dashboardApi = { get: () => get('/admin/dashboard') };

export const productApi = {
  list: (params) => get('/admin/products', params),
  get: (id) => get(`/admin/products/${id}`),
  create: (data, files, onProgress) => sendForm('post', '/admin/products', { data, field: 'images', files, onProgress }),
  update: (id, data, files, onProgress) => sendForm('put', `/admin/products/${id}`, { data, field: 'images', files, onProgress }),
  setActive: (id, isActive) => unwrap(http.patch(`/admin/products/${id}/active`, { isActive })),
  remove: (id) => unwrap(http.delete(`/admin/products/${id}`)),
};

export const subCategoryApi = {
  list: (slug) => get(`/admin/categories/${slug}/sub`),
  create: (slug, body) => unwrap(http.post(`/admin/categories/${slug}/sub`, body)),
  update: (id, body) => unwrap(http.put(`/admin/sub-categories/${id}`, body)),
  remove: (id) => unwrap(http.delete(`/admin/sub-categories/${id}`)),
};

/** Portfolio and blog work the same way. `kind`: portfolio | blog. */
export const contentApi = {
  list: (kind, params) => get(`/admin/${kind}`, params),
  options: (kind) => get(`/admin/${kind}/options`),
  get: (kind, id) => get(`/admin/${kind}/${id}`),
  create: (kind, data, file, onProgress) => sendForm('post', `/admin/${kind}`, { data, field: 'image', files: file ? [file] : [], onProgress }),
  update: (kind, id, data, file, onProgress) => sendForm('put', `/admin/${kind}/${id}`, { data, field: 'image', files: file ? [file] : [], onProgress }),
  setPublished: (kind, id, isPublished) => unwrap(http.patch(`/admin/${kind}/${id}/published`, { isPublished })),
  remove: (kind, id) => unwrap(http.delete(`/admin/${kind}/${id}`)),
};

export const inboxApi = {
  counts: () => get('/admin/inbox/counts'),
  list: (type, params) => get(`/admin/inbox/${type}`, params),
  get: (type, id) => get(`/admin/inbox/${type}/${id}`),
  setStatus: (type, id, body) => unwrap(http.patch(`/admin/inbox/${type}/${id}/status`, body)),
  addRemark: (type, id, text) => unwrap(http.post(`/admin/inbox/${type}/${id}/remarks`, { text })),
  removeRemark: (type, id, remarkId) => unwrap(http.delete(`/admin/inbox/${type}/${id}/remarks/${remarkId}`)),
  remove: (type, id) => unwrap(http.delete(`/admin/inbox/${type}/${id}`)),
  resendEmail: (id) => unwrap(http.post(`/admin/emails/${id}/resend`)),
};

/** A customer with all their products and requests. */
export const customerApi = {
  get: (id) => get(`/admin/customers/${id}`),
  remove: (id) => unwrap(http.delete(`/admin/customers/${id}`)),
};

export const settingsApi = {
  /** Business name, logo and favicon, as the website gets them. Needs no sign-in. */
  site: () => get('/public/site'),
  get: () => get('/admin/settings'),
  update: (body) => unwrap(http.put('/admin/settings', body)),
  setImage: (field, file, onProgress) => sendForm('put', `/admin/settings/branding/${field}`, { field: 'image', files: [file], onProgress }),
  removeImage: (field) => unwrap(http.delete(`/admin/settings/branding/${field}`)),
  numbering: () => get('/admin/numbering'),
  updateNumbering: (module, body) => unwrap(http.put(`/admin/numbering/${module}`, body)),
  warranty: () => get('/admin/warranty'),
  updateWarranty: (body) => unwrap(http.put('/admin/warranty', body)),
};
