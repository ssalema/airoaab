import { Router } from 'express';
import { UPLOADS } from '../constants/index.js';
import * as controller from '../controllers/auth.controller.js';
import { authenticate } from '../middlewares/auth.js';
import { requireTrustedOrigin } from '../middlewares/originCheck.js';
import { accountLoginLimiter, loginLimiter, sensitiveLimiter, sessionLimiter } from '../middlewares/rateLimiters.js';
import { formData } from '../middlewares/upload.js';
import { validate } from '../middlewares/validate.js';
import { changePasswordSchema, loginSchema, profileSchema } from '../validators/auth.validator.js';

const router = Router();

router.post('/login', requireTrustedOrigin, loginLimiter, accountLoginLimiter, validate({ body: loginSchema }), controller.login);
router.post('/refresh', requireTrustedOrigin, sessionLimiter, controller.refresh);
router.post('/logout', requireTrustedOrigin, sessionLimiter, controller.logout);

router.get('/profile', authenticate, controller.profile);
router.put('/profile', authenticate, sensitiveLimiter, ...formData('avatar', UPLOADS.avatar), validate({ body: profileSchema }), controller.updateProfile);
router.put('/password', requireTrustedOrigin, authenticate, sensitiveLimiter, validate({ body: changePasswordSchema }), controller.changePassword);

export default router;
