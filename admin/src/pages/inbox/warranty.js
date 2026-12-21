import { formatDate } from '../../utils/format';

/** Warranty of a registered product in words. */
export function warrantyText(warranty) {
  if (!warranty) return 'As per warranty card';
  if (warranty.pending) return 'Starts after installation';
  return `${warranty.active ? 'Valid until' : 'Ended on'} ${formatDate(warranty.expiresAt)}`;
}
