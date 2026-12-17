import { formatDate } from './date.js';

export const customerRows = (c) => [['Customer Name', c.name], ['Mobile Number', c.mobile], ['Email Address', c.email], ['Installation Address', c.address]];

const REGISTRATION_STATUS = { pending: 'Being verified', approved: 'Verified', rejected: 'Not approved' };

export function warrantyText(warranty) {
  if (!warranty) return 'As per warranty card';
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
