import { Link, Navigate, useLocation } from 'react-router';
import { RequestPage, SuccessPanel } from '../components/forms/RequestPage.jsx';

const KINDS = {
  installation: { title: 'Installation Requested', label: 'Installation Request Number', note: 'Our team will contact you to confirm the visit. Please keep this number for reference.' },
  service: { title: 'Service Requested', label: 'Service Request Number', note: 'Our team will contact you soon. Please keep this number for reference.' },
};

export default function RequestSuccessPage() {
  const { kind, result } = useLocation().state ?? {};
  const text = KINDS[kind];
  if (!text || !result) return <Navigate to="/blueaab" replace />;
  return (
    <RequestPage name="request-success" seo={{ title: `${text.title} | Airoaab Technologies`, noIndex: true }} title="Installation / Service Requests" subtitle="For BlueAab products registered with us" step="done">
      <SuccessPanel
        {...text}
        number={result.number}
        emailSentTo={result.emailSentTo}
        rows={[['Customer ID', result.customerId], ['Product', result.productName], ['Product Model', result.modelNumber], ['Serial Number', result.serialNumber]]}
      >
        <Link to="/blueaab/requests" className="btn btn-primary">Make Another Request</Link>
        <Link to="/blueaab" className="btn btn-outline-primary">Back to BlueAab</Link>
      </SuccessPanel>
    </RequestPage>
  );
}
