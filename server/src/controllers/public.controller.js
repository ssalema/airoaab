import { env } from '../config/env.js';
import { AVAILABILITY_SLOTS } from '../constants/index.js';
import * as catalog from '../services/catalog.service.js';
import * as customers from '../services/customer.service.js';
import * as content from '../services/content.service.js';
import { listIssueCategories } from '../services/issueCategory.service.js';
import { customerIdExample } from '../services/numbering.service.js';
import * as requests from '../services/request.service.js';
import { publicSettings } from '../services/settings.service.js';
import { openLink } from '../services/storage.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { cached } from '../utils/publicCache.js';
import { sendSuccess } from '../utils/response.js';

/** Browsers must check their copy, so admin changes show at once. */
const read = (load) =>
  asyncHandler(async (req, res) => {
    const result = await load(req);
    res.set('Cache-Control', 'public, no-cache');
    if (result?.items && result.meta) sendSuccess(res, { data: result.items, meta: result.meta });
    else sendSuccess(res, { data: result });
  });

const submit = (save, message) =>
  asyncHandler(async (req, res) => {
    res.set('Cache-Control', 'no-store');
    sendSuccess(res, { statusCode: 201, message, data: (await save(req)) ?? null });
  });

const personal = (find) =>
  asyncHandler(async (req, res) => {
    res.set('Cache-Control', 'no-store');
    sendSuccess(res, { data: await find(req) });
  });

export const site = read(() => cached('site', publicSettings));
export const formOptions = read(async () => ({
  products: await cached('form-options', catalog.listRegistrableProducts),
  availabilitySlots: AVAILABILITY_SLOTS,
  issueCategories: await cached('issue-categories', listIssueCategories),
  customerIdExample: await cached('customer-id-example', customerIdExample),
}));
export const products = read((req) => cached(`products:${req.params.slug}`, () => catalog.publicProducts(req.params.slug)));
export const product = read((req) => cached(`product:${req.params.slug}`, () => catalog.publicProduct(req.params.slug)));
export const portfolio = read(() => cached('portfolio', content.publicPortfolio));
export const testimonials = read(() => cached('testimonials', content.publicTestimonials));
export const posts = read(({ validatedQuery: query }) =>
  // Do not cache searches.
  query.search ? content.publicPosts(query) : cached(`posts:${JSON.stringify(query)}`, () => content.publicPosts(query)),
);
export const blogSidebar = read(() => cached('blog-sidebar', content.blogSidebar));
export const post = read((req) => cached(`post:${req.params.slug}`, () => content.publicPost(req.params.slug)));

export const checkContactNumber = personal(async (req) => ({ status: await customers.contactNumberStatus(req.body.contactNumber) }));
export const lookupCustomer = personal((req) => customers.lookupCustomer(req.body));
export const verifyCustomer = personal((req) => customers.verifyCustomer(req.body));
export const customerProfile = personal((req) => customers.customerProfile(req.customer));

export const createRegistration = submit((req) => requests.createRegistration(req.body, req.file, req.customer), 'Product registered successfully');
export const createInstallation = submit((req) => requests.createInstallation(req.body, req.customer), 'Installation ticket submitted');
export const createService = submit((req) => requests.createService(req.body, req.files, req.customer), 'Service ticket submitted');
export const requestUpdate = submit((req) => customers.requestUpdate(req.body, req.customer), 'Update request submitted');
export const createEnquiry = submit((req) => requests.createEnquiry(req.body), 'Message received');

/** Private files in development, opened with a signed link. */
export const privateFile = asyncHandler(async (req, res) => {
  const { file, mime, name } = openLink(req.params.token);
  // The default policy would stop the browser from showing a PDF.
  // Only the admin panel may show the file inside its own page.
  res.removeHeader('X-Frame-Options');
  res.set({
    'Content-Security-Policy': `frame-ancestors 'self' ${env.adminOrigins.join(' ')}`,
    'Content-Type': mime,
    'Cache-Control': 'private, no-store',
    'Content-Disposition': `inline; filename*=UTF-8''${encodeURIComponent(name || 'file')}`,
  });
  // The storage folder's name starts with a dot.
  res.sendFile(file, { dotfiles: 'allow', cacheControl: false });
});
