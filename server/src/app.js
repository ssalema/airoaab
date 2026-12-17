import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import mongoSanitize from 'express-mongo-sanitize';
import hpp from 'hpp';
import morgan from 'morgan';
import { env } from './config/env.js';
import { httpLogStream } from './config/logger.js';
import { API_PREFIX } from './constants/index.js';
import { apiLimiter } from './middlewares/rateLimiters.js';
import { bodySanitizer } from './middlewares/sanitize.js';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js';
import { serverTiming } from './middlewares/serverTiming.js';
import v1Routes from './routes/v1.js';
import { PUBLIC_DIR, PUBLIC_UPLOADS_PATH } from './services/storage.service.js';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  // Gets the real client IP behind a proxy.
  app.set('trust proxy', env.trustProxy);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'same-site' },
      contentSecurityPolicy: { directives: { defaultSrc: ["'none'"], frameAncestors: ["'none'"] } },
      // HTTPS only, for one year.
      hsts: env.isProduction ? { maxAge: 31_536_000, includeSubDomains: true } : false,
    }),
  );

  // The website may use only the public routes and /health.
  // Sign-in and admin accept the panel only, so a script on the website cannot read an admin session.
  app.use((_req, res, next) => {
    res.vary('Origin');
    next();
  });
  app.use(
    cors((req, cb) => {
      const origin = req.get('origin');
      const isAdmin = env.adminOrigins.includes(origin);
      const isWebsite = env.clientOrigins.includes(origin) && (req.path.startsWith(`${API_PREFIX}/public/`) || req.path === `${API_PREFIX}/health`);
      cb(null, {
        origin: isAdmin || isWebsite,
        credentials: isAdmin,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'X-Captcha-Token'],
        // Lets the panel tell a slow connection from a slow server.
        exposedHeaders: ['Server-Timing'],
        // 2 hours, the maximum in Chromium.
        maxAge: 7200,
      });
    }),
  );

  // Keep the API out of search results.
  app.use((_req, res, next) => {
    res.set('X-Robots-Tag', 'noindex, nofollow, noarchive, nosnippet, noimageindex');
    next();
  });

  app.use(compression());
  app.use(express.json({ limit: '256kb' }));
  app.use(express.urlencoded({ extended: false, limit: '256kb' }));
  // After the body parsers, so upload time is not counted as server time.
  app.use(serverTiming);
  app.use(cookieParser());
  app.use(mongoSanitize({ replaceWith: '_' }));
  app.use(hpp());
  app.use(bodySanitizer);

  // Log without the query: searches contain customer names and numbers.
  morgan.token('url', (req) => req.originalUrl.split('?')[0]);
  app.use(morgan(env.isProduction ? 'combined' : 'dev', { stream: httpLogStream }));

  app.get('/', (_req, res) => {
    res.set('Cache-Control', 'no-store');
    res.json({ success: true, message: 'Server is Working', api: API_PREFIX });
  });

  // Local files, used in development without Cloudinary.
  if (!env.cloudinaryEnabled && !env.isProduction) {
    app.use(PUBLIC_UPLOADS_PATH, express.static(PUBLIC_DIR, { index: false, immutable: true, maxAge: '30d' }));
  }

  app.use(API_PREFIX, apiLimiter, v1Routes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
