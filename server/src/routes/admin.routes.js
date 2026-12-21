import { Router } from 'express';
import { UPLOADS } from '../constants/index.js';
import * as c from '../controllers/admin.controller.js';
import { authenticate } from '../middlewares/auth.js';
import { writeLimiter } from '../middlewares/rateLimiters.js';
import { formData } from '../middlewares/upload.js';
import { validate } from '../middlewares/validate.js';
import { MAX_PRODUCT_IMAGES } from '../services/catalog.service.js';
import * as v from '../validators/admin.validator.js';

const router = Router();
// All routes below need a signed-in admin.
router.use(authenticate, writeLimiter, (_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

const byId = validate({ params: v.idParam });

router.get('/dashboard', c.dashboard);

/* categories and products */
router.get('/categories/:slug/seo', validate({ params: v.slugParam }), c.categories.getSeo);
router.put('/categories/:slug/seo', validate({ params: v.slugParam, body: v.categorySeoSchema }), c.categories.updateSeo);
router.get('/categories/:slug/sub',validate({ params: v.slugParam }), c.categories.listSub);
router.post('/categories/:slug/sub', validate({ params: v.slugParam, body: v.subCategorySchema }), c.categories.createSub);
router.put('/sub-categories/:id', validate({ params: v.idParam, body: v.subCategorySchema }), c.categories.updateSub);
router.delete('/sub-categories/:id', byId, c.categories.removeSub);

const productImages = formData('images', { ...UPLOADS.image, maxFiles: MAX_PRODUCT_IMAGES });
router.get('/products', validate({ query: v.productListQuery }), c.products.list);
router.post('/products', ...productImages, validate({ body: v.createProductSchema }), c.products.create);
router.get('/products/:id', byId, c.products.get);
router.put('/products/:id', byId, ...productImages, validate({ body: v.productSchema }), c.products.update);
router.patch('/products/:id/active', validate({ params: v.idParam, body: v.activeSchema }), c.products.setActive);
router.delete('/products/:id', byId, c.products.remove);

/* portfolio, blog and testimonials */
for (const [kind, query, createBody, body] of [
  ['portfolio', v.portfolioListQuery, v.createPortfolioSchema, v.portfolioSchema],
  ['blog', v.blogListQuery, v.createBlogSchema, v.blogSchema],
  // Has no picture: any file sent is ignored.
  ['testimonial', v.testimonialListQuery, v.createTestimonialSchema, v.testimonialSchema],
]) {
  const h = c.contentHandlers(kind);
  const image = formData('image', UPLOADS.image);
  router.get(`/${kind}`, validate({ query }), h.list);
  router.get(`/${kind}/options`, h.options);
  router.post(`/${kind}`, ...image, validate({ body: createBody }), h.create);
  router.get(`/${kind}/:id`, byId, h.get);
  router.put(`/${kind}/:id`, byId, ...image, validate({ body }), h.update);
  router.patch(`/${kind}/:id/published`, validate({ params: v.idParam, body: v.publishedSchema }), h.setPublished);
  router.delete(`/${kind}/:id`, byId, h.remove);
}

/* inbox */
const inbox = c.inboxHandlers;
const record = validate({ params: v.inboxRecordParam });
router.get('/inbox/counts', inbox.counts);
router.get('/inbox/:type', validate({ params: v.inboxParam, query: v.inboxListQuery }), inbox.list);
router.get('/inbox/:type/:id', record, inbox.get);
router.patch('/inbox/:type/:id/status', validate({ params: v.inboxRecordParam, body: v.statusSchema }), inbox.status);
router.post('/inbox/:type/:id/remarks', validate({ params: v.inboxRecordParam, body: v.remarkSchema }), inbox.addRemark);
router.delete('/inbox/:type/:id/remarks/:remarkId', validate({ params: v.remarkParam }), inbox.removeRemark);
router.delete('/inbox/:type/:id', record, inbox.remove);
router.get('/customers', validate({ query: v.customerListQuery }), c.customerHandlers.list);
router.get('/customers/:id', byId, c.customerHandlers.get);
router.delete('/customers/:id', byId, c.customerHandlers.remove);
router.post('/emails/:id/resend', byId, c.resend);


/* settings */
const settings = c.settingsHandlers;
router.get('/settings', settings.get);
router.put('/settings', validate({ body: v.settingsSchema }), settings.update);
router.put('/settings/branding/:field', validate({ params: v.brandingParam }), ...formData('image', UPLOADS.branding, { required: true }), settings.setImage);
router.delete('/settings/branding/:field', validate({ params: v.brandingParam }), settings.removeImage);
router.get('/numbering', settings.numbering);
router.put('/numbering/:module', validate({ params: v.numberingParam, body: v.numberingSchema }), settings.updateNumbering);
router.get('/warranty', settings.warranty);
const employeePhoto = formData('photo', UPLOADS.avatar);
router.get('/employees', c.employeeHandlers.list);
router.post('/employees', ...employeePhoto, validate({ body: v.createEmployeeSchema }), c.employeeHandlers.create);
router.put('/employees/:id', byId, ...employeePhoto, validate({ body: v.employeeSchema }), c.employeeHandlers.update);
router.delete('/employees/:id', byId, c.employeeHandlers.remove);
router.put('/warranty', validate({ body: v.warrantySchema }), settings.updateWarranty);
router.get('/issue-categories', settings.issueCategories);
router.put('/issue-categories', validate({ body: v.issueCategoriesSchema }), settings.updateIssueCategories);

export default router;
