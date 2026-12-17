import { AVAILABILITY_SLOTS, ISSUE_CATEGORIES } from '../constants/index.js';
import * as catalog from '../services/catalog.service.js';
import * as customers from '../services/customer.service.js';
import * as content from '../services/content.service.js';
import * as requests from '../services/request.service.js';
import { publicSettings } from '../services/settings.service.js';
import { openLink } from '../services/storage.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { maskEmail, maskSerial } from '../utils/mask.js';
import { sendSuccess } from '../utils/response.js';

/** Browsers keep a copy but always check it, so admin changes show at once and unchanged data costs little. */
const read = (load) =>
  asyncHandler(async (req, res) => {
    const result = await load(req);
    res.set('Cache-Control', 'public, no-cache');
    if (result?.items && result.meta) sendSuccess(res, { data: result.items, meta: result.meta });
    else sendSuccess(res, { data: result });
  });

/** Nothing a Customer ID lookup kept hidden comes back in a receipt. */
const maskReceipt = (r) => ({ ...r, emailSentTo: maskEmail(r.emailSentTo), ...(r.serialNumber && { serialNumber: maskSerial(r.serialNumber) }) });

const submit = (save, message) =>
  asyncHandler(async (req, res) => {
    res.set('Cache-Control', 'no-store');
    const data = (await save(req)) ?? null;
    sendSuccess(res, { statusCode: 201, message, data: data && req.customer?.masked ? maskReceipt(data) : data });
  });

const personal = (find) =>
  asyncHandler(async (req, res) => {
    res.set('Cache-Control', 'no-store');
    sendSuccess(res, { data: await find(req) });
  });

export const site = read(publicSettings);
export const formOptions = read(async () => ({
  products: await catalog.listRegistrableProducts(),
  availabilitySlots: AVAILABILITY_SLOTS,
  issueCategories: ISSUE_CATEGORIES,
}));
export const products = read((req) => catalog.publicProducts(req.params.slug));
export const portfolio = read(content.publicPortfolio);
export const posts = read((req) => content.publicPosts(req.validatedQuery));
export const blogSidebar = read(content.blogSidebar);
export const post = read((req) => content.publicPost(req.params.slug));

export const lookupCustomer = personal((req) => customers.lookupCustomer(req.body));
export const customerProfile = personal((req) => customers.customerProfile(req.customer));

export const createRegistration = submit((req) => requests.createRegistration(req.body, req.file, req.customer), 'Product registered successfully');
export const createInstallation = submit((req) => requests.createInstallation(req.body, req.customer), 'Installation request submitted');
export const createService = submit((req) => requests.createService(req.body, req.files, req.customer), 'Service request submitted');
export const requestUpdate = submit((req) => customers.requestUpdate(req.body, req.customer), 'Update request submitted');
export const createEnquiry = submit((req) => requests.createEnquiry(req.body), 'Message received');

/** Private files in development storage, through a signed link. */
export const privateFile = asyncHandler(async (req, res) => {
  const { file, mime, name } = openLink(req.params.token);
  // The API's strict content policy would stop the browser from showing a PDF.
  res.removeHeader('Content-Security-Policy');
  res.set({
    'Content-Type': mime,
    'Cache-Control': 'private, no-store',
    'Content-Disposition': `inline; filename*=UTF-8''${encodeURIComponent(name || 'file')}`,
  });
  // Storage sits in a folder whose name starts with a dot.
  res.sendFile(file, { dotfiles: 'allow', cacheControl: false });
});
