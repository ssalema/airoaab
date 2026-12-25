import * as catalog from '../services/catalog.service.js';
import * as customers from '../services/customer.service.js';
import * as content from '../services/content.service.js';
import { getDashboard } from '../services/dashboard.service.js';
import { resendEmail } from '../services/email.service.js';
import * as employees from '../services/employee.service.js';
import * as inbox from '../services/inbox.service.js';
import { getIssueCategorySettings, updateIssueCategories } from '../services/issueCategory.service.js';
import { listNumbering, updateNumbering } from '../services/numbering.service.js';
import * as settings from '../services/settings.service.js';
import { getWarrantySettings, updateWarrantySettings } from '../services/warranty.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { clearPublicCache } from '../utils/publicCache.js';
import { sendSuccess } from '../utils/response.js';

/** `message`: text, or a function of the result. */
const handle = (run, { message, statusCode } = {}) =>
  asyncHandler(async (req, res) => {
    let result;
    try {
      result = await run(req);
    } finally {
      // Also after a failure: part of the change may be saved.
      if (req.method !== 'GET') clearPublicCache();
    }
    if (result?.items && result.meta) return sendSuccess(res, { data: result.items, meta: result.meta });
    return sendSuccess(res, { statusCode, message: typeof message === 'function' ? message(result) : message, data: result ?? null });
  });

export const dashboard = handle(() => getDashboard());

const productMessage = (verb) => (product) => `"${product.name}" product ${verb}`;

export const products = {
  list: handle((req) => catalog.listProducts(req.validatedQuery)),
  get: handle((req) => catalog.getProduct(req.params.id)),
  create: handle((req) => catalog.createProduct(req.body, req.files, req.user), { message: productMessage('added'), statusCode: 201 }),
  update: handle((req) => catalog.updateProduct(req.params.id, req.body, req.files, req.user), { message: productMessage('updated') }),
  setActive: handle((req) => catalog.setProductActive(req.params.id, req.body.isActive, req.user), { message: 'Product updated' }),
  remove: handle((req) => catalog.deleteProduct(req.params.id, req.user), { message: productMessage('deleted') }),
};

export const categories = {
  getSeo: handle((req) => catalog.getCategorySeo(req.params.slug)),
  updateSeo: handle((req) => catalog.updateCategorySeo(req.params.slug, req.body, req.user), { message: 'Search engine details saved' }),
  listSub: handle((req) => catalog.listSubCategories(req.params.slug)),
  createSub: handle((req) => catalog.createSubCategory(req.params.slug, req.body, req.user), { message: 'Category added', statusCode: 201 }),
  updateSub: handle((req) => catalog.updateSubCategory(req.params.id, req.body, req.user), { message: 'Category saved' }),
  removeSub: handle((req) => catalog.deleteSubCategory(req.params.id, req.user), { message: 'Category deleted' }),
};

/** Shared by portfolio, blog and testimonials. */
export const contentHandlers = (kind) => ({
  list: handle((req) => content.listContent(kind, req.validatedQuery)),
  options: handle(() => content.contentOptions(kind)),
  get: handle((req) => content.getContent(kind, req.params.id)),
  create: handle((req) => content.createContent(kind, req.body, req.file, req.user), { message: content.contentMessage(kind, 'added'), statusCode: 201 }),
  update: handle((req) => content.updateContent(kind, req.params.id, req.body, req.file, req.user), { message: content.contentMessage(kind, 'updated') }),
  setPublished: handle((req) => content.setPublished(kind, req.params.id, req.body.isPublished, req.user), { message: 'Updated' }),
  remove: handle((req) => content.deleteContent(kind, req.params.id, req.user), { message: content.contentMessage(kind, 'deleted') }),
});

export const inboxHandlers = {
  counts: handle(() => inbox.inboxCounts()),
  list: handle((req) => inbox.listInbox(req.params.type, req.validatedQuery)),
  get: handle((req) => inbox.getInboxRecord(req.params.type, req.params.id)),
  status: handle((req) => inbox.updateStatus(req.params.type, req.params.id, req.body, req.user), { message: 'Status updated' }),
  addRemark: handle((req) => inbox.addRemark(req.params.type, req.params.id, req.body, req.user), { message: 'Remark added' }),
  removeRemark: handle((req) => inbox.removeRemark(req.params.type, req.params.id, req.params.remarkId), { message: 'Remark deleted' }),
  remove: handle((req) => inbox.deleteRecord(req.params.type, req.params.id, req.user), { message: 'Record deleted' }),
};
export const customerHandlers = {
  list: handle((req) => customers.listCustomers(req.validatedQuery)),
  get: handle((req) => customers.getCustomer(req.params.id)),
  remove: handle((req) => customers.deleteCustomer(req.params.id, req.user), { message: 'Customer deleted' }),
};

export const employeeHandlers = {
  list: handle(() => employees.listEmployees()),
  create: handle((req) => employees.createEmployee(req.body, req.file, req.user), { message: 'Employee added', statusCode: 201 }),
  update: handle((req) => employees.updateEmployee(req.params.id, req.body, req.file, req.user), { message: 'Employee saved' }),
  remove: handle((req) => employees.deleteEmployee(req.params.id, req.user), { message: 'Employee deleted' }),
};

export const resend = handle((req) => resendEmail(req.params.id), { message: 'Email is being sent' });

export const settingsHandlers = {
  get: handle(() => settings.getSettings()),
  update: handle((req) => settings.updateSettings(req.body, req.user), { message: 'Settings saved' }),
  setImage: handle((req) => settings.updateBranding(req.params.field, req.file, req.user), { message: 'Image saved' }),
  removeImage: handle((req) => settings.updateBranding(req.params.field, null, req.user), { message: 'Image removed' }),
  numbering: handle(() => listNumbering()),
  updateNumbering: handle((req) => updateNumbering(req.params.module, req.body, req.user), { message: 'Reference number format saved' }),
  warranty: handle(() => getWarrantySettings()),
  updateWarranty: handle((req) => updateWarrantySettings(req.body, req.user), { message: 'Warranty periods saved' }),
  issueCategories: handle(() => getIssueCategorySettings()),
  updateIssueCategories: handle((req) => updateIssueCategories(req.body, req.user), { message: 'Issue categories saved' }),
};
