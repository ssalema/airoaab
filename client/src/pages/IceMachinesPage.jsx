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
const HERO = findRoute('/ice-machines');

const FEATURES = [
  { icon: 'fa-cubes', title: 'High Production Capacity', text: 'Consistent ice supply to meet demand, from small businesses to large operations.' },
  { icon: 'fa-cog', title: 'Reliable & Durable Construction', text: 'Robust components for long-lasting performance and reduced downtime.' },
  { icon: 'fa-hand-sparkles', title: 'Superior Hygiene & Filtration', text: 'Built-in features and materials ensure clean, safe ice production.' },
  { icon: 'fa-chart-bar', title: 'Flexible Storage Options', text: 'Integrated or separate storage bins available to match your volume needs.' },
  { icon: 'fa-lightbulb', title: 'Energy & Water Efficiency', text: 'Designed to minimise utility consumption without compromising output.' },
  { icon: 'fa-tachometer-alt', title: 'User-Friendly Operation', text: 'Intuitive controls and easy maintenance for hassle-free daily use.' },
];

export default function IceMachinesPage() {
  return (
    <PageMain name="ice-machines">
      <PageHero title={HERO.heading} text={HERO.text} image="/img/products/ice-machines-hero.jpg" />
      <SplitSection id="ice-machines-intro" title="Fresh Ice, Whenever You Need It" image="/img/products/ice-machines-intro.jpg" alt="Commercial ice machine producing ice cubes">
        <p>For restaurants, bars, hotels, healthcare facilities, or industrial applications, a consistent supply of quality ice is essential. Airoaab Technologies offers a comprehensive range of commercial and industrial ice machines designed for efficiency, reliability, and hygiene.</p>
        <p>Our ice makers produce various types of ice, from clear, solid cubes to flaked and nugget ice, catering to diverse requirements for drinks, food preservation, medical applications, and more. With robust construction and advanced features, our machines ensure a dependable ice supply while minimising operational costs.</p>
        <Link to="/contact" className="btn btn-primary mt-3">Enquire About Our Ice Solutions</Link>
      </SplitSection>
      <PageSection id="ice-types" title="Explore Our Ice Machine Range & Ice Types" tinted>
        <ProductGrid category="ice-machines" />
      </PageSection>
      <PageSection id="ice-machine-features" title="Key Features of Our Ice Machines">
        <IconList items={FEATURES} columns />
      </PageSection>
      <CtaSection title="Never Run Out of Ice Again" text="Discover the perfect ice machine for your business needs." label="Get an Ice Machine Quote" />
    </PageMain>
  );
}
