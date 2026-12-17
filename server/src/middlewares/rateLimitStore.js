import { RateLimit } from '../models/RateLimit.js';

/** Counts one hit and returns the total in the current window. */
export async function countHit(name, key, windowMs) {
  const store = new MongoRateLimitStore(`rl:${name}`);
  store.init({ windowMs });
  return (await store.increment(key)).totalHits;
}

/** Rate-limit store in MongoDB, shared by all server instances. */
export class MongoRateLimitStore {
  localKeys = false;

  constructor(prefix) {
    this.prefix = `${prefix}:`;
  }

  init(options) {
    this.windowMs = options.windowMs;
  }

  async increment(key) {
    const id = this.prefix + key;
    const now = new Date();
    const freshReset = new Date(now.getTime() + this.windowMs);
    const active = { $gt: ['$resetAt', now] };
    // Start a new window if the old one ended, otherwise add the hit.
    const update = [
      {
        $set: {
          hits: { $cond: [active, { $add: ['$hits', 1] }, 1] },
          resetAt: { $cond: [active, '$resetAt', freshReset] },
        },
      },
    ];

    const run = () =>
      RateLimit.findOneAndUpdate({ _id: id }, update, { upsert: true, returnDocument: 'after', updatePipeline: true }).lean();
    let doc;
    try {
      doc = await run();
    } catch (err) {
      // Two first hits at once: retry as an update.
      if (err?.code !== 11000) throw err;
      doc = await run();
    }
    return { totalHits: doc.hits, resetTime: doc.resetAt };
  }

  async decrement(key) {
    await RateLimit.updateOne({ _id: this.prefix + key, resetAt: { $gt: new Date() } }, { $inc: { hits: -1 } });
  }

  async resetKey(key) {
    await RateLimit.deleteOne({ _id: this.prefix + key });
  }
}
