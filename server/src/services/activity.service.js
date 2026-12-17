import { logger } from '../config/logger.js';
import { ActivityLog } from '../models/ActivityLog.js';

/** Adds a line to the activity log. Never throws. */
export async function logActivity({ actor, ip = actor?.ip ?? '', ...entry }) {
  try {
    await ActivityLog.create({ ...entry, ip, byName: actor?.name ?? '' });
  } catch (err) {
    logger.error('Could not write the activity log', { action: entry.action, error: err.message });
  }
}
