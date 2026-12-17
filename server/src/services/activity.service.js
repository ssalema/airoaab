import { logger } from '../config/logger.js';
import { ActivityLog } from '../models/ActivityLog.js';

/** Adds a line to the activity log. Never fails the action it describes. */
export async function logActivity({ actor, ...entry }) {
  try {
    await ActivityLog.create({ ...entry, byName: actor?.name ?? '' });
  } catch (err) {
    logger.error('Could not write the activity log', { action: entry.action, error: err.message });
  }
}
