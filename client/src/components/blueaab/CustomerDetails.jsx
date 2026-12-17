import { Link } from 'react-router';
import { useCustomer } from '../../hooks/useCustomer.js';
import { customerRows } from '../../utils/details.js';
import { LoadError } from '../common/LoadError.jsx';
import { Skeleton } from '../common/Skeleton.jsx';
import { ReadOnlyDetails, SectionTitle } from '../forms/RequestPage.jsx';

/** Shown while the details of the customer load again, for example after reloading the page. */
export function CustomerLoading() {
  const { failed, refetch } = useCustomer();
  if (failed) return <LoadError what="Your details" onRetry={refetch} />;
  return (
    <div aria-busy="true" aria-label="Loading your details">
      <Skeleton height={28} width="50%" />
      <Skeleton height={150} className="mt-4" />
      <Skeleton height={120} className="mt-4" />
    </div>
  );
}

/** The customer, read-only. Changes go through a request the team reviews. */
export function CustomerDetails({ customer, disabled, onChange, canUpdate = true }) {
  const { signOut } = useCustomer();
  const change = () => {
    signOut();
    onChange?.();
  };
  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
        <span>Customer ID: <strong>{customer.customerId}</strong></span>
        <button type="button" className="btn btn-sm btn-outline-secondary" onClick={change} disabled={disabled}>Change Customer</button>
      </div>
      <SectionTitle>Customer Details</SectionTitle>
      <ReadOnlyDetails rows={customerRows(customer)} />
      {canUpdate && (
        <p className="small text-muted mt-2 mb-0">
          {customer.pendingUpdate
            ? 'Your request to change these details is being reviewed by our team.'
            : <>Email or address changed? <Link to="/blueaab/update-details">Request Customer Details Update</Link></>}
        </p>
      )}
    </>
  );
}
