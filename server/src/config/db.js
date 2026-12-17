import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from './logger.js';
import * as models from '../models/index.js';

mongoose.set('strictQuery', true);

export async function connectDatabase() {
  mongoose.connection.on('connected', () => logger.info('✅ MongoDB Connected'));
  mongoose.connection.on('disconnected', () => logger.warn('MongoDB disconnected'));
  mongoose.connection.on('error', (err) => logger.error('MongoDB error', { error: err.message }));

  await mongoose.connect(env.MONGODB_URI, {
    maxPoolSize: 20,
    serverSelectionTimeoutMS: 10_000,
  });
  // Transactions need a replica set.
  const { setName, msg } = await mongoose.connection.db.admin().command({ hello: 1 });
  if (!setName && msg !== 'isdbgrid') {
    throw new Error('MongoDB must run as a replica set, because transactions need one. MongoDB Atlas always does; a local server needs --replSet.');
  }
  // Wait for the unique indexes before serving: they prevent duplicates.
  await Promise.all(Object.values(models).map((model) => model.init()));
}

export async function disconnectDatabase() {
  await mongoose.connection.close();
}
