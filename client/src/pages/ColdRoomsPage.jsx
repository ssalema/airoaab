import { Link } from 'react-router';
import { PageMain } from '../components/layout/PageMain.jsx';
import { CardGrid } from '../components/sections/CardGrid.jsx';
import { CtaSection } from '../components/sections/CtaSection.jsx';
import { IconList } from '../components/sections/IconList.jsx';
import { PageHero } from '../components/sections/PageHero.jsx';
import { PageSection } from '../components/sections/PageSection.jsx';
import { SplitSection } from '../components/sections/SplitSection.jsx';

const TYPES = [
  { to: '/contact', icon: 'fa-temperature-low', title: 'Chiller Rooms (+0°C to +10°C)', text: 'Ideal for fresh produce, dairy, beverages, and general refrigerated storage.' },
  { to: '/contact', icon: 'fa-snowflake', title: 'Freezer Rooms (-18°C to -25°C)', text: 'Perfect for long-term storage of meats, frozen foods, and other deep-freeze items.' },
  { to: '/contact', icon: 'fa-flask', title: 'Controlled Atmosphere (CA) Rooms', text: 'Specialised for fruit and vegetable storage, extending freshness with gas control.' },
  { to: '/contact', icon: 'fa-cloud-meatball', title: 'Blast Freezers/Chillers', text: 'Rapid cooling/freezing for quick preservation of food products and minimising bacterial growth.' },
  { to: '/contact', icon: 'fa-box-open', title: 'Modular Cold Rooms', text: 'Flexible, customisable solutions that can be easily expanded or relocated.' },
];
const FEATURES = [
  { icon: 'fa-pencil-ruler', title: 'Custom Design & Engineering', text: 'Tailored solutions that fit your specific space, capacity, and temperature requirements.' },
  { icon: 'fa-chart-line', title: 'Precise Temperature & Humidity Control', text: 'Maintain ideal conditions for delicate or critical goods with advanced controls.' },
  { icon: 'fa-leaf', title: 'Energy Efficiency', text: 'Advanced insulation and refrigeration systems to reduce operational costs.' },
  { icon: 'fa-tools', title: 'Expert Installation & Service', text: 'Professional installation and reliable ongoing maintenance for peak performance.' },
  { icon: 'fa-hard-hat', title: 'Robust Construction', text: 'Durable panels, flooring, and doors built for heavy-duty commercial and industrial use.' },
  { icon: 'fa-shield-alt', title: 'Safety & Compliance', text: 'Designed and built to meet industry standards and safety regulations.' },
];

export default function ColdRoomsPage() {
  return (
    <PageMain name="cold-rooms">
      <PageHero title="Custom Cold Room Solutions" text="Precision Temperature Control for Large-Scale Storage." image="/img/cold-rooms-hero.jpg" />
      <SplitSection id="cold-rooms-intro" title="Engineered for Optimal Preservation" image="/img/cold-rooms-intro.jpg" alt="Inside of a large, well-organized cold room" reverse>
        <p>Airoaab Technologies specialises in the design, installation, and maintenance of high-performance cold rooms tailored for a wide range of industries including food processing, pharmaceuticals, hospitality, and logistics.</p>
        <p>Our custom cold rooms provide consistent, controlled environments essential for preserving perishable goods, sensitive materials, and valuable inventory. We focus on energy efficiency, robust construction, and precise temperature management to ensure your products maintain their quality and extend their shelf life.</p>
        <p>From walk-in chillers to deep freeze storage, we build solutions that integrate seamlessly with your operations, offering scalability and reliability for your critical storage needs.</p>
        <Link to="/contact" className="btn btn-primary mt-3">Discuss Your Cold Room Project</Link>
      </SplitSection>
      <PageSection id="cold-room-applications" title="Applications & Types of Cold Rooms" tinted>
        <CardGrid items={TYPES} />
      </PageSection>
      <PageSection id="cold-room-features" title="Why Choose Airoaab for Your Cold Room?">
        <IconList items={FEATURES} columns />
      </PageSection>
      <CtaSection title="Optimise Your Storage with a Custom Cold Room" text="Partner with Airoaab Technologies for superior cold storage solutions." label="Start Your Cold Room Project" />
    </PageMain>
  );
}
