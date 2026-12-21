import { Link } from 'react-router';
import { PageMain } from '../components/layout/PageMain.jsx';
import { ProductGrid } from '../components/products/ProductGrid.jsx';
import { CardGrid } from '../components/sections/CardGrid.jsx';
import { CtaSection } from '../components/sections/CtaSection.jsx';
import { PageHero } from '../components/sections/PageHero.jsx';
import { PageSection } from '../components/sections/PageSection.jsx';
import { SplitSection } from '../components/sections/SplitSection.jsx';
import { findRoute } from '../config/routes.js';

/** Banner text, also the page's search engine fallback. */
const HERO = findRoute('/split-ac');

const FEATURES = [
  { icon: 'fa-fan', title: 'Quiet Operation', text: 'The noisier compressor unit is located outside, ensuring peaceful indoor environments.' },
  { icon: 'fa-bolt', title: 'Energy Efficiency', text: 'Many models feature inverter technology for significant energy savings and lower bills.' },
  { icon: 'fa-tint', title: 'Enhanced Air Quality', text: 'Advanced filtration systems clean the air, reducing allergens and pollutants.' },
  { icon: 'fa-temperature-high', title: 'Precise Temperature Control', text: 'Maintain desired temperatures with greater accuracy and comfort.' },
  { icon: 'fa-palette', title: 'Aesthetic Design', text: 'Sleek and modern indoor units blend seamlessly with any interior decor.' },
  { icon: 'fa-wifi', title: 'Smart Features', text: 'Control your AC remotely via Wi-Fi, schedule operations, and monitor usage.' },
];

export default function SplitAcPage() {
  return (
    <PageMain name="split-ac">
      <PageHero title={HERO.heading} text={HERO.text} image="/img/products/split-ac-hero.jpg" />
      <SplitSection id="split-ac-intro" title="Discover the Versatility of Split ACs" image="/img/products/split-ac-intro.jpg" alt="Modern split AC unit installed in a living room" reverse>
        <p>Split Air Conditioning systems are a popular choice for residential and commercial spaces due to their efficiency, quiet operation, and sleek design. Unlike window units, split ACs have two main components: an outdoor compressor unit and an indoor air handling unit, connected by a conduit.</p>
        <p>This design allows for significantly quieter indoor operation and flexible installation options. Airoaab Technologies offers a wide range of split AC units from leading brands, ensuring you find the perfect match for your cooling needs and aesthetic preferences.</p>
        <Link to="/contact" className="btn btn-primary mt-3">Request a Consultation</Link>
      </SplitSection>
      <PageSection id="split-ac-features" title="Why Choose a Split AC?" tinted>
        <CardGrid items={FEATURES} accent />
      </PageSection>
      <PageSection id="popular-models" title="Our Popular Split AC Models & Brands">
        <ProductGrid category="split-ac" />
      </PageSection>
      <CtaSection title="Find Your Perfect Split AC Today" text="Contact Airoaab Technologies for expert advice and seamless installation." label="Get a Free Quote" />
    </PageMain>
  );
}
