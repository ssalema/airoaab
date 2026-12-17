import { Link, Navigate, useLocation } from 'react-router';
import { RequestPage, SuccessPanel } from '../components/forms/RequestPage.jsx';

export default function RegistrationSuccessPage() {
  const { result } = useLocation().state ?? {};
  if (!result) return <Navigate to="/blueaab" replace />;
  // A new customer gets the Customer ID only when the registration is approved.
  const registered = Boolean(result.customerId);
  return (
    <RequestPage name="registration-success" seo={{ title: 'Product Registered | Airoaab Technologies', noIndex: true }} title="Product Warranty Registration" subtitle="Thank you for choosing our products!" step="done">
      <SuccessPanel
        title={registered ? 'Product Registered' : 'Registration Submitted'}
        label="Customer ID"
        number={result.customerId}
        note={
          registered
            ? 'The product has been added to your Customer ID.'
            : 'Our team will review your registration. Your Customer ID is issued once it is approved, and you can then request installation or service.'
        }
        emailSentTo={result.emailSentTo}
        rows={[['Product', result.productName], ['Product Model', result.modelNumber], ['Serial Number', result.serialNumber]]}
      >
        {registered && <Link to="/blueaab/requests" className="btn btn-primary">Installation / Service Requests</Link>}
        {registered && <Link to="/blueaab/product-registration" state={{ addProduct: true }} className="btn btn-outline-primary">Add Another Product</Link>}
        <Link to="/blueaab" className={`btn ${registered ? 'btn-outline-primary' : 'btn-primary'}`}>Back to BlueAab</Link>
      </SuccessPanel>
    </RequestPage>
  );
}
