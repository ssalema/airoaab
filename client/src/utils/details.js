import { formatPhone } from '../config/site.js';
import { formatDate } from './date.js';

export const customerRows = (c) => [['Customer Name', c.name], ['Contact Number', formatPhone(c.contactNumber)], ['Email Address', c.email], ['Installation Address', c.address]];

export const STATUS_LABELS = {
  pending: 'Pending', scheduled: 'Scheduled', in_progress: 'In progress', completed: 'Completed', resolved: 'Resolved',
  cancelled: 'Cancelled', approved: 'Approved', rejected: 'Rejected',
};
export const reasonText = (status, reason) => `Reason for ${status === 'cancelled' ? 'cancellation' : 'rejection'}: ${reason}`;

const REGISTRATION_STATUS = { pending: 'Being verified', approved: 'Verified', rejected: 'Not approved' };

export function warrantyText(warranty) {
  if (!warranty) return 'As per warranty card';
  if (warranty.pending) return `${warranty.months} months, starts after installation`;
  return warranty.active ? `Valid until ${formatDate(warranty.expiresAt)}` : `Ended on ${formatDate(warranty.expiresAt)}`;
}

export const productRows = (p) => [
  ['Product', p.name],
  ['Product Model', p.modelNumber],
  ['Serial Number', p.serialNumber],
  ['Date of Purchase', formatDate(p.purchaseDate)],
  ['Dealer / Seller Name', p.dealerName],
  ['Warranty', warrantyText(p.warranty)],
  ['Registration Status', REGISTRATION_STATUS[p.status]],
];
