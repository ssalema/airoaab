import { REFUSED_STATUSES } from '../constants/index.js';
import { ApiError } from './ApiError.js';

export const isRefused = (status) => REFUSED_STATUSES.includes(status);

/** Why a record was rejected or cancelled. Older records have it only in their history. */
export function reasonOf({ status, statusReason, statusHistory = [] }) {
  if (!isRefused(status)) return '';
  return statusReason || (statusHistory.findLast((h) => h.status === status && h.note)?.note ?? '');
}

export function assertReason(status, note) {
  if (!isRefused(status) || note) return;
  const message = `Enter the reason for the ${status === 'rejected' ? 'rejection' : 'cancellation'}`;
  throw ApiError.badRequest(message, [{ field: 'note', message }]);
}
