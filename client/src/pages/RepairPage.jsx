import { Link } from 'react-router';
import { PageMain } from '../components/layout/PageMain.jsx';
import { CardGrid } from '../components/sections/CardGrid.jsx';
import { CtaSection } from '../components/sections/CtaSection.jsx';
import { IconList } from '../components/sections/IconList.jsx';
import { PageHero } from '../components/sections/PageHero.jsx';
import { PageSection } from '../components/sections/PageSection.jsx';
import { SplitSection } from '../components/sections/SplitSection.jsx';
import { phoneLink } from '../config/site.js';
import { useSite } from '../hooks/queries.js';

const ISSUES = [
  { icon: 'fa-temperature-low', title: 'No Cooling / Insufficient Cooling', text: 'Diagnosing refrigerant leaks, compressor issues, or thermostat malfunctions.' },
  { icon: 'fa-water', title: 'Water Leaks & Drainage Issues', text: 'Fixing clogged drain lines, frozen evaporator coils, or faulty condensate pumps.' },
  { icon: 'fa-bolt', title: 'Electrical & Wiring Problems', text: 'Addressing tripped breakers, faulty wiring, or sensor issues in your system.' },
  { icon: 'fa-volume-up', title: 'Strange Noises & Odours', text: 'Investigating unusual sounds (grinding, banging) or foul smells from your unit.' },
  { icon: 'fa-thermometer-half', title: 'Thermostat Malfunctions', text: 'Repairing or replacing faulty thermostats for accurate temperature control.' },
  { icon: 'fa-snowflake', title: 'Refrigerant Leaks & Recharging', text: 'Detecting and repairing leaks, then safely recharging your system.' },
  { icon: 'fa-times-circle', title: 'System Not Turning On', text: 'Troubleshooting power issues, control board failures, or motor problems.' },
  { icon: 'fa-wind', title: 'Fan Motor & Blower Issues', text: 'Repairing or replacing fan motors for proper airflow and cooling distribution.' },
];
const STEPS = [
  { icon: 'fa-search-plus', title: 'Rapid Diagnosis', text: 'Our technicians quickly identify the root cause of the problem using advanced tools.' },
  { icon: 'fa-file-invoice-dollar', title: 'Transparent Quote', text: 'You receive a clear, upfront estimate before any work begins.' },
  { icon: 'fa-tools', title: 'Expert Repair', text: 'Skilled technicians perform the repair with precision and genuine parts.' },
  { icon: 'fa-cogs', title: 'Post-Repair Testing', text: 'Thorough testing ensures your system is fully functional and optimised.' },
];
const BENEFITS = [
  { icon: 'fa-clock', title: 'Prompt Response & Scheduling' },
  { icon: 'fa-user-shield', title: 'Certified & Experienced Technicians' },
  { icon: 'fa-handshake', title: 'Transparent Pricing, No Hidden Fees' },
  { icon: 'fa-certificate', title: 'Use of Genuine & Quality Parts' },
  { icon: 'fa-headset', title: 'Excellent Customer Support' },
  { icon: 'fa-check-double', title: 'Guaranteed Workmanship' },
];

export default function RepairPage() {
  const { contactNumber } = useSite();
  const call = contactNumber ? { href: phoneLink(contactNumber), icon: 'fa-phone-alt', label: 'Call for Immediate Assistance' } : { label: 'Contact Us Now' };
  return (
    <PageMain name="repair">
      <PageHero title="Fast & Reliable Repair Services" text="Expert Diagnostics and Solutions for All Your Cooling Needs." image="/img/repair-banner.jpg" />
      <SplitSection id="repair-intro" title="When Your Comfort Is Compromised, We Respond" image="/img/repair-intro.jpg" alt="Technician diagnosing a faulty AC unit">
        <p>A malfunctioning AC or refrigeration unit can disrupt your daily life or business operations. At Airoaab Technologies, we provide prompt, efficient, and reliable repair services to get your systems back up and running with minimal downtime.</p>
        <p>Our experienced and certified technicians are equipped with advanced diagnostic tools to quickly identify issues and implement lasting solutions, using only genuine parts for all repairs.</p>
        <div className="d-flex flex-wrap gap-3 mt-4">
          {contactNumber && <a href={phoneLink(contactNumber)} className="btn btn-primary"><i className="fas fa-phone-alt me-2" aria-hidden="true"></i>Emergency Service</a>}
          <Link to="/contact" className="btn btn-outline-primary">Request a Quote</Link>
        </div>
      </SplitSection>
      <PageSection id="common-issues" title="Common Issues We Fix" text="From minor glitches to major breakdowns, our team handles it all with expertise." tinted>
        <CardGrid items={ISSUES} />
      </PageSection>
      <PageSection id="repair-process-benefits">
        <div className="row g-5">
          <div className="col-lg-6">
            <h2 className="section-title">Our Efficient Repair Process</h2>
            <IconList items={STEPS} />
          </div>
          <div className="col-lg-6">
            <h2 className="section-title">Why Choose Airoaab for Repairs?</h2>
            <IconList items={BENEFITS} />
            <Link to="/contact" className="btn btn-primary">Get Your System Repaired</Link>
          </div>
        </div>
      </PageSection>
      <CtaSection title="Facing an AC or Refrigeration Emergency?" text="Don't suffer in discomfort. Contact us now for rapid repair solutions." {...call} />
    </PageMain>
  );
}
