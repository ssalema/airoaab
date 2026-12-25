import { formatDate } from '../../utils/date.js';
import { reasonText, STATUS_LABELS } from '../../utils/details.js';
import { SectionTitle } from '../forms/RequestPage.jsx';

const TYPES = { installation: 'Installation Ticket', service: 'Service Ticket', update: 'Customer Details Update' };

const requestedText = ({ email, billingAddress, address }) => [email && 'Email address', billingAddress && 'Billing address', address && 'Installation address'].filter(Boolean).join(', ');

/** Earlier requests with their status, and the reason if one was rejected or cancelled. */
export function RequestHistory({ requests, type }) {
  const shown = type ? requests.filter((r) => r.type === type) : requests;
  if (!shown.length) return null;
  return (
    <>
      <SectionTitle>Request History</SectionTitle>
      <div className="tw:grid tw:gap-3">
        {shown.map((r) => (
          <div key={r._id} className="product-option">
            <span className="product-option__text">
              <strong>{[TYPES[r.type], r.number].filter(Boolean).join(' ')}</strong>
              <span>Status: {STATUS_LABELS[r.status]}</span>
              <span>Requested: {formatDate(r.createdAt)}</span>
              {r.product && <span>Model: {r.product.modelNumber}</span>}
              {r.product && <span>Serial No: {r.product.serialNumber}</span>}
              {r.requested && <span>Change: {requestedText(r.requested)}</span>}
              {r.scheduledDate && <span>Visit: {formatDate(r.scheduledDate)}</span>}
              {r.reason && <small>{reasonText(r.status, r.reason)}</small>}
            </span>
          </div>
        ))}
      </div>
    </>
  );
}
