import { Link } from 'react-router';
import { PageMain } from '../components/layout/PageMain.jsx';
import { CardGrid } from '../components/sections/CardGrid.jsx';
import { CtaSection } from '../components/sections/CtaSection.jsx';
import { PageHero } from '../components/sections/PageHero.jsx';
import { PageSection } from '../components/sections/PageSection.jsx';
import { SplitSection } from '../components/sections/SplitSection.jsx';

const FEATURES = [
  { icon: 'fa-bolt', title: 'Exceptional Energy Efficiency', text: 'Intelligent control and variable compressor speeds lead to significant energy savings and lower operating costs.' },
  { icon: 'fa-temperature-three-quarters', title: 'Independent Zone Control', text: 'Each indoor unit can be controlled individually, allowing different temperatures in different rooms or zones.' },
  { icon: 'fa-brush', title: 'Flexible Design & Installation', text: 'Compact outdoor units and a wide range of indoor unit styles offer versatile installation options.' },
  { icon: 'fa-wind', title: 'Simultaneous Heating & Cooling', text: 'Heat Recovery VRV systems can provide heating in one zone and cooling in another simultaneously.' },
  { icon: 'fa-volume-mute', title: 'Quiet Operation', text: 'Outdoor units can be placed away from occupied spaces, and indoor units operate very quietly.' },
];
const COMPONENTS = [
  { image: '/img/products/vrf-outdoor-unit.png', alt: 'VRV Outdoor Unit', title: 'Outdoor Units', text: 'The heart of the system, housing compressors and heat exchangers.' },
  { image: '/img/products/vrf-cassette.png', alt: 'VRV Cassette Indoor Unit', title: 'Cassette Indoor Units', text: 'Ceiling-mounted units for discreet integration and multi-directional airflow.' },
  { image: '/img/products/vrf-ductable.png', alt: 'VRV Ductable Indoor Unit', title: 'Ductable Indoor Units', text: 'Concealed units providing uniform air distribution through ducts.' },
  { image: '/img/products/vrf-wall-mounted.png', alt: 'VRV Wall-Mounted Indoor Unit', title: 'Wall-Mounted Units', text: 'Versatile and easy to install for individual zone comfort.' },
  { image: '/img/products/vrf-controller.png', alt: 'VRV Central Controller', title: 'Centralised Controllers', text: 'Smart controls for managing multiple indoor units and optimising performance.' },
];

export default function VrfSystemsPage() {
  return (
    <PageMain name="vrf-systems">
      <PageHero title="Advanced VRV Systems" text="Ultimate Climate Control with Unmatched Efficiency and Flexibility." image="/img/products/vrf-hero.jpg" />
      <SplitSection id="vrf-intro" title="What are VRV Systems?" image="/img/products/vrf-intro.jpg" alt="VRV Outdoor Units on a rooftop">
        <p>Variable Refrigerant Volume (VRV), also known as Variable Refrigerant Flow (VRF), is a highly advanced HVAC technology that provides simultaneous heating and cooling to different zones within a building. Unlike traditional systems, VRV allows multiple indoor units to connect to a single outdoor unit, offering unprecedented flexibility and energy efficiency.</p>
        <p>These systems precisely control the amount of refrigerant flowing to each indoor unit, meeting the exact heating or cooling demand of individual spaces. This results in significant energy savings, superior comfort, and quieter operation, making them ideal for commercial buildings, hotels, offices, and large residential complexes.</p>
        <Link to="/contact" className="btn btn-primary mt-3">Get a Consultation</Link>
      </SplitSection>
      <PageSection id="vrf-features" title="Why Choose VRV Systems?" tinted>
        <CardGrid items={FEATURES} accent />
      </PageSection>
      <PageSection id="vrf-components" title="Key Components of a VRV System">
        <CardGrid items={COMPONENTS} />
      </PageSection>
      <CtaSection title="Elevate Your Building's Climate with VRV" text="Contact Airoaab Technologies for a specialised VRV system design and quote." label="Get a Free Consultation" />
    </PageMain>
  );
}
