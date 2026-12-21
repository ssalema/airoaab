import { http, unwrap } from './http';

/** Drops empty filters. */
const clean = (params = {}) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '' && v !== 'all'));

const get = (url, params) => unwrap(http.get(url, { params: clean(params) }));

/** Uploads on slow connections need minutes. */
const UPLOAD_TIMEOUT_MS = 5 * 60_000;

/** Sends fields as JSON in `data` and files in `field`. `onProgress` gets 0 to 100. */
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
  /** Search engine details of the category's website page. */
  getSeo: (category) => get(`/admin/categories/${category}/seo`),
  updateSeo: (category, body) => unwrap(http.put(`/admin/categories/${category}/seo`, body)),
};

/** `kind`: portfolio | blog | testimonial */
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
  addRemark: (type, id, remark) => unwrap(http.post(`/admin/inbox/${type}/${id}/remarks`, remark)),
  removeRemark: (type, id, remarkId) => unwrap(http.delete(`/admin/inbox/${type}/${id}/remarks/${remarkId}`)),
  remove: (type, id) => unwrap(http.delete(`/admin/inbox/${type}/${id}`)),
  resendEmail: (id) => unwrap(http.post(`/admin/emails/${id}/resend`)),
};

export const customerApi = {
  list: (params) => get('/admin/customers', params),
  get: (id) => get(`/admin/customers/${id}`),
  remove: (id) => unwrap(http.delete(`/admin/customers/${id}`)),
};

/** Employees assigned to installation and service tickets. */
export const employeeApi = {
  list: () => get('/admin/employees'),
  create: (data, photo, onProgress) => sendForm('post', '/admin/employees', { data, field: 'photo', files: photo ? [photo] : [], onProgress }),
  update: (id, data, photo, onProgress) => sendForm('put', `/admin/employees/${id}`, { data, field: 'photo', files: photo ? [photo] : [], onProgress }),
  remove: (id) => unwrap(http.delete(`/admin/employees/${id}`)),
};

export const settingsApi = {
  /** Public business details. Needs no sign-in. */
  site: () => get('/public/site'),
  get: () => get('/admin/settings'),
  update: (body) => unwrap(http.put('/admin/settings', body)),
  setImage: (field, file, onProgress) => sendForm('put', `/admin/settings/branding/${field}`, { field: 'image', files: [file], onProgress }),
  removeImage: (field) => unwrap(http.delete(`/admin/settings/branding/${field}`)),
  numbering: () => get('/admin/numbering'),
  updateNumbering: (module, body) => unwrap(http.put(`/admin/numbering/${module}`, body)),
  warranty: () => get('/admin/warranty'),
  updateWarranty: (body) => unwrap(http.put('/admin/warranty', body)),
  issueCategories: () => get('/admin/issue-categories'),
  updateIssueCategories: (body) => unwrap(http.put('/admin/issue-categories', body)),
};
