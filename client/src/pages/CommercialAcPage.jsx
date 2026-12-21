import { Link } from 'react-router';
import { PageMain } from '../components/layout/PageMain.jsx';
import { ProductGrid } from '../components/products/ProductGrid.jsx';
import { CtaSection } from '../components/sections/CtaSection.jsx';
import { IconList } from '../components/sections/IconList.jsx';
import { PageHero } from '../components/sections/PageHero.jsx';
import { PageSection } from '../components/sections/PageSection.jsx';
import { SplitSection } from '../components/sections/SplitSection.jsx';
import { findRoute } from '../config/routes.js';

/** Banner text, also the page's search engine fallback. */
const HERO = findRoute('/commercial-ac');

const FEATURES = [
  { icon: 'fa-leaf', title: 'Superior Energy Efficiency', text: 'Reduce operational costs with advanced systems designed for optimal energy consumption.' },
  { icon: 'fa-temperature-high', title: 'Precise Zone Control', text: 'Maintain different temperatures in various areas for tailored comfort and energy saving.' },
  { icon: 'fa-chart-line', title: 'Scalable & Flexible Solutions', text: 'Systems designed to grow with your business, offering flexibility for future expansions.' },
  { icon: 'fa-toolbox', title: 'Expert Installation & Support', text: 'Professional installation and comprehensive after-sales service from certified technicians.' },
  { icon: 'fa-lock', title: 'Uninterrupted Operation', text: 'Robust and reliable systems built to ensure continuous, trouble-free performance.' },
  { icon: 'fa-cogs', title: 'Customised Design & Integration', text: "Solutions tailored to your building's architecture and operational requirements." },
];

export default function CommercialAcPage() {
  return (
    <PageMain name="commercial-ac">
      <PageHero title={HERO.heading} text={HERO.text} image="/img/products/commercial-ac-hero.jpg" />
      <SplitSection id="commercial-ac-intro" title="Tailored Cooling for Your Business Needs" image="/img/products/commercial-ac-intro.jpg" alt="Modern office building with commercial AC units">
        <p>In commercial environments, effective and reliable air conditioning is crucial for employee comfort, productivity, and the protection of sensitive equipment. Airoaab Technologies specialises in designing, installing, and maintaining high-performance commercial AC systems for a diverse range of sectors.</p>
        <p>We understand that every business has unique requirements. Our experts work closely with you to assess your space, identify your specific cooling loads, and recommend the most energy-efficient and cost-effective solutions that guarantee optimal climate control and operational continuity.</p>
        <Link to="/contact" className="btn btn-primary mt-3">Request a Site Assessment</Link>
      </SplitSection>
      <PageSection id="system-types" title="Explore Our Commercial AC System Types" tinted>
        <ProductGrid category="commercial-ac" />
      </PageSection>
      <PageSection id="commercial-ac-benefits" title="Key Benefits for Your Business">
        <IconList items={FEATURES} columns />
      </PageSection>
      <CtaSection title="Optimise Your Business Climate Today" text="Contact Airoaab Technologies for a custom commercial AC solution." label="Request a Custom Quote" />
    </PageMain>
  );
}
