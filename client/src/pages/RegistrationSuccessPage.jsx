import { Link, Navigate, useLocation } from 'react-router';
import { RequestPage, SuccessPanel } from '../components/forms/RequestPage.jsx';

export default function RegistrationSuccessPage() {
  const { result } = useLocation().state ?? {};
  if (!result) return <Navigate to="/blueaab" replace />;
  return (
    <RequestPage name="registration-success" seo={{ title: 'Product Registered | Airoaab Technologies', noIndex: true }} title="Product Warranty Registration" subtitle="Thank you for choosing our products!" step="done">
      <SuccessPanel
        title="Product Registered"
        label="Customer ID"
        number={result.customerId}
        note={
          result.newCustomer
            ? 'Please keep your Customer ID safe. You need it for installation and service requests, and it stays the same for every BlueAab product you register.'
            : 'The product has been added to your Customer ID.'
        }
        emailSentTo={result.emailSentTo}
        rows={[['Product', result.productName], ['Product Model', result.modelNumber], ['Serial Number', result.serialNumber]]}
      >
        <Link to="/blueaab/requests" className="btn btn-primary">Installation / Service Requests</Link>
        <Link to="/blueaab/product-registration" state={{ addProduct: true }} className="btn btn-outline-primary">Add Another Product</Link>
        <Link to="/blueaab" className="btn btn-outline-primary">Back to BlueAab</Link>
      </SuccessPanel>
    </RequestPage>
  );
}
