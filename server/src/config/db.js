import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from './logger.js';
import * as models from '../models/index.js';

mongoose.set('strictQuery', true);

/** The old index allowed only one customer without a Customer ID. The new one is already in place. */
async function dropOldCustomerIndex() {
  try {
    await models.Customer.collection.dropIndex('customerId_1');
    logger.info('Replaced the Customer ID index');
  } catch (err) {
    // 27: no such index, 26: no such collection.
    if (![26, 27].includes(err?.code)) throw err;
  }
}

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
  await dropOldCustomerIndex();
}

export async function disconnectDatabase() {
  await mongoose.connection.close();
}
