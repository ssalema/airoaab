import { Router } from 'express';
import { z } from 'zod';
import { UPLOADS } from '../constants/index.js';
import * as c from '../controllers/public.controller.js';
import { customerSession, requireCustomer } from '../middlewares/auth.js';
import { requireCaptcha, requireCaptchaFromStrangers } from '../middlewares/captcha.js';
import {
  codeLimiter, customerLimiter, dailyLookupLimiter, enquiryLimiter, lookupLimiter, newCustomerLimiter, submissionLimiter,
} from '../middlewares/rateLimiters.js';
import { formData } from '../middlewares/upload.js';
import { validate } from '../middlewares/validate.js';
import { listQuery, optionalFilter } from '../validators/common.js';
import {
  customerCodeSchema, customerLookupSchema, enquirySchema, installationSchema, contactNumberCheckSchema, newCustomerRegistrationSchema, registrationSchema,
  serviceSchema, updateSchema,
} from '../validators/requests.validator.js';

const router = Router();
const name = optionalFilter(z.string().trim().max(60));
const slugParam = z.object({ slug: z.string().max(220).regex(/^[a-z0-9-]+$/, 'Invalid address') });

router.get('/site', c.site);
router.get('/form-options', c.formOptions);
router.get('/products/:slug', validate({ params: slugParam }), c.products);
/** A BlueAab product's own page. */
router.get('/blueaab/products/:slug', validate({ params: slugParam }), c.product);
router.get('/portfolio', c.portfolio);
/** "What Our Customers Say" on the home page. */
router.get('/testimonials', c.testimonials);
router.get('/blog', validate({ query: listQuery(['publishedAt'], { filters: { category: name, tag: name } }) }), c.posts);
router.get('/blog/sidebar', c.blogSidebar);
router.get('/blog/posts/:slug', validate({ params: slugParam }), c.post);

/* BlueAab customers: look up, enter the emailed OTP, then use the forms with the token. */
router.post('/customers/check', lookupLimiter, dailyLookupLimiter, validate({ body: contactNumberCheckSchema }), requireCaptcha, c.checkContactNumber);
router.post('/customers/lookup', lookupLimiter, dailyLookupLimiter, validate({ body: customerLookupSchema }), requireCaptcha, c.lookupCustomer);
router.post('/customers/verify', codeLimiter, validate({ body: customerCodeSchema }), c.verifyCustomer);
router.get('/customers/me', requireCustomer, c.customerProfile);

/** A known customer's details are never taken from the form. */
const registrationRules = (req, res, next) => validate({ body: req.customer ? registrationSchema : newCustomerRegistrationSchema })(req, res, next);

router.post('/registrations', submissionLimiter, customerSession, customerLimiter, requireCaptchaFromStrangers, ...formData('invoice', UPLOADS.invoice, { required: true }), registrationRules, newCustomerLimiter, c.createRegistration);
router.post('/installations', submissionLimiter, requireCustomer, customerLimiter, validate({ body: installationSchema }), c.createInstallation);
router.post('/customer-updates', submissionLimiter, requireCustomer, customerLimiter, validate({ body: updateSchema }), c.requestUpdate);
router.post('/services', submissionLimiter, requireCustomer, customerLimiter, ...formData('photos', UPLOADS.photos), validate({ body: serviceSchema }), c.createService);
router.post('/enquiries', submissionLimiter, validate({ body: enquirySchema }), requireCaptcha, enquiryLimiter, c.createEnquiry);

export default router;
