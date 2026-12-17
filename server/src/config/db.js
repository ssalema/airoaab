import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from './logger.js';
import * as models from '../models/index.js';

mongoose.set('strictQuery', true);

let stopLocal = null;

export async function connectDatabase(uri = env.MONGODB_URI) {
  let target = uri;
  if (!target) {
    // Development convenience: no MongoDB configured, so run a private local one.
    const { ensureLocalMongo } = await import('./localMongo.js');
    const local = await ensureLocalMongo();
    target = local.uri;
    stopLocal = local.stop;
  }

  mongoose.connection.on('connected', () => logger.info('✅ MongoDB Connected'));
  mongoose.connection.on('disconnected', () => logger.warn('MongoDB disconnected'));
  mongoose.connection.on('error', (err) => logger.error('MongoDB error', { error: err.message }));

  await mongoose.connect(target, {
    maxPoolSize: 20,
    serverSelectionTimeoutMS: 10_000,
  });
  // Unique indexes enforce the "never twice" rules (reference numbers, duplicate registrations), so
  // nothing is served before they exist. Building an index that is already there costs nothing.
  await Promise.all(Object.values(models).map((model) => model.init()));
}

export async function disconnectDatabase() {
  await mongoose.connection.close();
  await stopLocal?.();
}
