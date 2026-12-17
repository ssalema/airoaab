import { Link } from 'react-router';
import { PageMain } from '../components/layout/PageMain.jsx';

export default function NotFoundPage() {
  return (
    <PageMain name="not-found" seo={{ title: 'Page Not Found | Airoaab Technologies', noIndex: true }}>
      <section className="py-5 bg-light-gray text-center" style={{ marginTop: '100px', minHeight: '50vh' }}>
        <div className="container py-5">
          <h1 className="section-title mb-3">Page Not Found</h1>
          <p className="lead mb-4">The page you are looking for does not exist or has been moved.</p>
          <Link to="/" className="btn btn-primary btn-lg">Go to Home</Link>
        </div>
      </section>
    </PageMain>
  );
}
