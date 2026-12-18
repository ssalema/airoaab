import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { AdminUser, BusinessSetting } from './models/index.js';
import { ensureMainCategories, ensureProductSlugs } from './services/catalog.service.js';
import { startEmailWorker, stopEmailWorker } from './services/email.service.js';

async function bootstrap() {
  await connectDatabase();
  await ensureMainCategories();
  await ensureProductSlugs();
  await BusinessSetting.getSingleton();
  if (!(await AdminUser.exists({}))) logger.warn('No admin account yet. Run "npm run admin:create" to make one.');
  if (!env.cloudinaryEnabled) logger.warn('Cloudinary is not set up: files are kept in server/.data/uploads (development only).');
  if (!env.TURNSTILE_SECRET_KEY) logger.warn('Turnstile is not set up: the website forms have no CAPTCHA (development only).');
  startEmailWorker();

  const server = createApp().listen(env.PORT, () => logger.info(`🚀 Server running on port ${env.PORT}`));
  server.on('error', (err) => {
    logger.error(err.code === 'EADDRINUSE' ? `Port ${env.PORT} is already in use` : err.message);
    process.exit(1);
  });

  const shutdown = (signal) => {
    logger.info(`${signal} received, shutting down gracefully`);
    setTimeout(() => process.exit(1), 10_000).unref();
    server.close(async () => {
      await stopEmailWorker();
      await disconnectDatabase();
      process.exit(0);
    });
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled promise rejection', { reason: reason instanceof Error ? reason.stack : reason });
});
process.on('uncaughtException', (err) => {
  logger.error('Uncaught exception', { stack: err.stack });
  process.exit(1);
});

bootstrap().catch((err) => {
  logger.error('Failed to start server', { stack: err.stack });
  process.exit(1);
});
