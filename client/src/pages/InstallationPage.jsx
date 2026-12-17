import { Link } from 'react-router';
import { PageMain } from '../components/layout/PageMain.jsx';
import { CardGrid } from '../components/sections/CardGrid.jsx';
import { CtaSection } from '../components/sections/CtaSection.jsx';
import { IconList } from '../components/sections/IconList.jsx';
import { PageHero } from '../components/sections/PageHero.jsx';
import { PageSection } from '../components/sections/PageSection.jsx';
import { SplitSection } from '../components/sections/SplitSection.jsx';

const STEPS = [
  { number: 1, icon: 'fa-clipboard-check', title: 'Site Assessment & Planning', text: 'Thorough evaluation of your space and requirements to design the perfect system layout.' },
  { number: 2, icon: 'fa-truck-loading', title: 'Equipment Delivery & Preparation', text: 'Safe and timely delivery of high-quality units, prepared for precise installation.' },
  { number: 3, icon: 'fa-cogs', title: 'Professional Installation', text: 'Expert setup by certified technicians, adhering to all safety and efficiency protocols.' },
  { number: 4, icon: 'fa-check-circle', title: 'Testing & Commissioning', text: 'Rigorous testing to ensure optimal performance, efficiency, and your complete satisfaction.' },
];
const BENEFITS = [
  { icon: 'fa-certificate', title: 'Certified & Experienced Technicians', text: 'Our team is highly trained and experienced in all types of installations.' },
  { icon: 'fa-shield-alt', title: 'Guaranteed Workmanship', text: 'We stand behind our installations with a commitment to quality and lasting performance.' },
  { icon: 'fa-bolt', title: 'Maximised Efficiency', text: 'Proper installation ensures your system runs at peak energy efficiency, saving you money.' },
  { icon: 'fa-handshake', title: 'Customer Satisfaction', text: 'We ensure a clean work area and clear communication throughout the process.' },
  { icon: 'fa-headset', title: 'Post-Installation Support', text: 'Ongoing support and advice to help you get the most out of your new system.' },
];

export default function InstallationPage() {
  return (
    <PageMain name="installation">
      <PageHero title="Professional Installation Services" text="Precise, Efficient, and Reliable Setup for Optimal Performance." image="/img/installation-banner.jpg" />
      <SplitSection id="installation-intro" title="Seamless Setup for Your Comfort" image="/img/installation-intro.jpg" alt="Technician installing an AC unit">
        <p>At Airoaab Technologies, we understand that a proper installation is crucial for the longevity, efficiency, and optimal performance of any air conditioning or refrigeration system. Our certified technicians specialise in seamless, professional installations that adhere to the highest industry standards.</p>
        <p>Whether it's a new residential AC unit, a complex commercial VRV system, or essential cold room equipment, we ensure every component is perfectly integrated for maximum comfort and reliability.</p>
        <Link to="/contact" className="btn btn-primary mt-3">Request an Installation Quote</Link>
      </SplitSection>
      <PageSection id="installation-process" title="Our 4-Step Installation Process" tinted>
        <CardGrid items={STEPS} />
      </PageSection>
      <SplitSection id="why-install-us" title="Benefits of Airoaab Installation" image="/img/installation-benefits.jpg" alt="Happy customers with their new AC" reverse>
        <IconList items={BENEFITS} />
        <Link to="/contact" className="btn btn-primary">Schedule Your Installation</Link>
      </SplitSection>
      <CtaSection title="Ready for a Flawless Installation?" text="Contact Airoaab Technologies for expert setup of your AC & refrigeration systems." label="Get a Free Quote" />
    </PageMain>
  );
}
