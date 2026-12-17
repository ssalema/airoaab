import { Link } from 'react-router';
import { PageMain } from '../components/layout/PageMain.jsx';
import { PageHero } from '../components/sections/PageHero.jsx';
import { PageSection } from '../components/sections/PageSection.jsx';

export default function NotFoundPage() {
  return (
    <PageMain name="not-found" seo={{ title: 'Page Not Found | Airoaab Technologies', noIndex: true }}>
      <PageHero title="Page Not Found" compact />
      <PageSection tinted>
        <div className="text-center">
          <p className="lead mb-4">The page you are looking for does not exist or has been moved.</p>
          <Link to="/" className="btn btn-primary btn-lg">Go to Home</Link>
        </div>
      </PageSection>
    </PageMain>
  );
}
