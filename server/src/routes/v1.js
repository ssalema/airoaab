import { Router } from 'express';
import mongoose from 'mongoose';
import { privateFile } from '../controllers/public.controller.js';
import adminRoutes from './admin.routes.js';
import authRoutes from './auth.routes.js';
import publicRoutes from './public.routes.js';

const router = Router();

router.get('/health', (_req, res) => {
  const up = mongoose.connection.readyState === 1;
  res.set('Cache-Control', 'no-store');
  res.status(up ? 200 : 503).json({ success: up, message: up ? 'OK' : 'Database is not connected' });
});
router.get('/files/:token', privateFile);
router.use('/auth', authRoutes);
router.use('/admin', adminRoutes);
router.use('/public', publicRoutes);

export default router;
