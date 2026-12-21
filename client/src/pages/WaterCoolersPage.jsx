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
const HERO = findRoute('/water-coolers');

const FEATURES = [
  { icon: 'fa-hand-holding-water', title: 'Pure & Hygienic Water', text: 'Advanced filtration systems (for Platinum Series models) ensure safe, great-tasting water.' },
  { icon: 'fa-tools', title: 'Durable & Low Maintenance', text: 'Robust construction for long-lasting performance and easy upkeep.' },
  { icon: 'fa-tint', title: 'Instant Hot & Cold Water', text: 'Enjoy refreshing chilled water or steaming hot water for beverages, instantly.' },
  { icon: 'fa-tools', title: 'Easy Installation & Service', text: 'Hassle-free setup and reliable support from our expert technicians.' },
  { icon: 'fa-plug', title: 'Energy Efficient Operation', text: 'Designed to provide optimal cooling with minimal power consumption.' },
  { icon: 'fa-cubes', title: 'Variety of Designs & Capacities', text: 'Choose from compact, stylish models to high-capacity units for any requirement.' },
];

export default function WaterCoolersPage() {
  return (
    <PageMain name="water-coolers">
      <PageHero title={HERO.heading} text={HERO.text} image="/img/products/water-cooler-hero.jpg" />
      <SplitSection id="water-coolers-intro" title="Clean, Chilled Water at Your Fingertips" image="/img/products/water-cooler-intro.jpg" alt="Family drinking water from a modern water cooler">
        <p>Access to clean and refreshing drinking water is essential for health, productivity, and comfort in any environment. Airoaab Technologies offers a comprehensive range of water coolers designed to provide instant access to perfectly chilled water for homes, offices, schools, and industrial facilities.</p>
        <p>Our selection includes various models, from compact bottled water dispensers to heavy-duty plumbed-in units, all built with hygiene, efficiency, and durability in mind. Ensure your space always has a reliable source of hydration with our trusted water cooler solutions.</p>
        <Link to="/contact" className="btn btn-primary mt-3">Find Your Ideal Water Cooler</Link>
      </SplitSection>
      <PageSection id="cooler-types" title="Our Range of Water Coolers" tinted>
        <ProductGrid category="water-coolers" />
      </PageSection>
      <PageSection id="water-cooler-features" title="Features & Benefits">
        <IconList items={FEATURES} columns />
      </PageSection>
      <CtaSection title="Stay Hydrated with Airoaab Water Coolers" text="Contact us today to find the perfect water cooler for your needs." label="Get a Quote for Water Coolers" />
    </PageMain>
  );
}
