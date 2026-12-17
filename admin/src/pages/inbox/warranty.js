import { formatDate } from '../../utils/format';

/** Warranty of a registered product in words. */
export function warrantyText(warranty) {
  if (!warranty) return 'As per warranty card';
  return `${warranty.active ? 'Valid until' : 'Ended on'} ${formatDate(warranty.expiresAt)}`;
}
