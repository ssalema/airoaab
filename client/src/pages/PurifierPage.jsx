import { Link } from 'react-router';
import { PageMain } from '../components/layout/PageMain.jsx';
import { CardGrid } from '../components/sections/CardGrid.jsx';
import { CtaSection } from '../components/sections/CtaSection.jsx';
import { IconList } from '../components/sections/IconList.jsx';
import { PageHero } from '../components/sections/PageHero.jsx';
import { PageSection } from '../components/sections/PageSection.jsx';
import { SplitSection } from '../components/sections/SplitSection.jsx';

const button = (to, label, aria) => <Link to={to} className="btn btn-outline-primary" aria-label={aria}>{label}</Link>;
const enquire = (title) => button('/contact', 'Enquire Now', `Enquire about ${title}`);

/** Purifier types. Water purifiers open the BlueAab range. */
const TYPES = [
  { icon: 'fa-wind', title: 'Air Purifiers', text: 'Remove airborne allergens, dust, smoke, odors, and harmful particles for cleaner air.' },
  { icon: 'fa-faucet', title: 'Water Purifiers (RO & UV)', text: 'Deliver safe, great-tasting drinking water by eliminating impurities and microbes.', to: '/blueaab', label: 'See the BlueAab Range' },
  { icon: 'fa-house-chimney-medical', title: 'Whole-House Filtration', text: 'Comprehensive systems for purified water throughout your entire home.' },
  { icon: 'fa-industry', title: 'Commercial & Industrial Purifiers', text: 'Heavy-duty systems for large spaces and specialized industrial needs.' },
].map(({ to, label, ...card }) => ({ ...card, children: to ? button(to, label) : enquire(card.title) }));

const FEATURES = [
  { icon: 'fa-filter', title: 'Multi-Stage Filtration', text: 'Comprehensive removal of impurities, chemicals, bacteria, and viruses.' },
  { icon: 'fa-plug', title: 'Energy & Cost Efficiency', text: 'Designed for optimal performance with minimal power and maintenance costs.' },
  { icon: 'fa-heart-pulse', title: 'Enhanced Health & Well-being', text: 'Reduce allergies, respiratory issues, and ensure safe consumption.' },
  { icon: 'fa-palette', title: 'Sleek & Modern Designs', text: 'Purifiers that seamlessly blend into your home or office aesthetics.' },
  { icon: 'fa-microchip', title: 'Smart Technology & Monitoring', text: 'Features like filter change indicators, intelligent sensors, and auto-clean functions.' },
  { icon: 'fa-handshake-angle', title: 'Expert Installation & Support', text: 'Professional setup and reliable after-sales service for peace of mind.' },
];

export default function PurifierPage() {
  return (
    <PageMain name="purifier">
      <PageHero title="Advanced Air & Water Purifier Solutions" text="Ensuring Health & Well-being with Pristine Environments." image="/img/products/purifier-hero.jpg" />
      <SplitSection id="purifier-intro" title="Breathe Easy, Drink Pure" image="/img/products/purifier-intro.jpg" alt="Clean drinking water being poured, with an air purifier in the background" reverse>
        <p>In today's world, the quality of the air we breathe and the water we drink directly impacts our health and comfort. Airoaab Technologies provides cutting-edge air and water purification systems designed to eliminate contaminants, allergens, and pollutants, creating healthier indoor environments and ensuring access to safe, clean drinking water.</p>
        <p>Our range of purifiers utilises advanced filtration technologies, including HEPA filters, activated carbon, UV sterilisation, and reverse osmosis, to deliver exceptional purity. Whether for your home, office, or commercial space, we offer tailored solutions that enhance well-being and productivity.</p>
        <Link to="#purifier-types" className="btn btn-primary mt-3">Explore Purification Solutions</Link>
      </SplitSection>
      <PageSection id="purifier-types" title="Our Diverse Range of Purifier Systems" tinted>
        <CardGrid items={TYPES} accent />
      </PageSection>
      <PageSection id="purifier-features" title="Benefits of Airoaab Purification Systems">
        <IconList items={FEATURES} columns />
      </PageSection>
      <CtaSection title="Experience True Purity for Your Space" text="Invest in your health and comfort with Airoaab Technologies' purification systems." label="Get a Free Purification Assessment" />
    </PageMain>
  );
}
