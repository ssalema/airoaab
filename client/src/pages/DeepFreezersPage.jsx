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
const HERO = findRoute('/deep-freezers');

const FEATURES = [
  { icon: 'fa-snowflake', title: 'Precise Temperature Control', text: 'Maintain consistent, ultra-low temperatures essential for product integrity.' },
  { icon: 'fa-expand-alt', title: 'Optimised Storage Capacity', text: 'Variety of sizes and configurations to maximise your freezing and storage space.' },
  { icon: 'fa-bolt', title: 'Energy Efficient Operation', text: 'Advanced insulation and efficient compressors minimise power consumption.' },
  { icon: 'fa-circle-check', title: 'Advanced Alarms & Safety', text: 'Temperature alarms and safety features protect contents from power outages or malfunctions.' },
  { icon: 'fa-lock', title: 'Robust & Secure Construction', text: 'Built with high-quality materials for durability and security of stored items.' },
  { icon: 'fa-hand-sparkles', title: 'Easy to Clean & Maintain', text: 'Designed for hygienic operation and straightforward cleaning processes.' },
];

export default function DeepFreezersPage() {
  return (
    <PageMain name="deep-freezers">
      <PageHero title={HERO.heading} text={HERO.text} image="/img/products/deep-freezers-hero.jpg" />
      <SplitSection id="deep-freezers-intro" title="Powerful Freezing for Every Demand" image="/img/products/deep-freezers-intro.jpg" alt="Commercial kitchen with deep freezers">
        <p>Whether for commercial kitchens, retail stores, laboratories, or industrial storage, reliable deep freezing is paramount for preserving product quality, extending shelf life, and meeting stringent health standards. Airoaab Technologies offers a robust selection of deep freezers engineered for consistent performance and optimal temperature management.</p>
        <p>Our deep freezers are designed to handle demanding usage, offering excellent insulation, energy efficiency, and a range of capacities to suit diverse requirements. From compact chest freezers to large-scale upright models, we provide solutions that ensure your valuable inventory remains perfectly frozen.</p>
        <Link to="/contact" className="btn btn-primary mt-3">Request a Consultation</Link>
      </SplitSection>
      <PageSection id="freezer-types" title="Our Range of Deep Freezers" tinted>
        <ProductGrid category="deep-freezers" />
      </PageSection>
      <PageSection id="deep-freezer-features" title="Key Features for Reliable Freezing">
        <IconList items={FEATURES} columns />
      </PageSection>
      <CtaSection title="Ensure Perfect Preservation with Airoaab Deep Freezers" text="Contact us for custom deep freezing solutions tailored to your needs." label="Get Your Deep Freezer Quote" />
    </PageMain>
  );
}
