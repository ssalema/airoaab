import { Link } from 'react-router';
import { PageMain } from '../components/layout/PageMain.jsx';
import { cardColumn, InfoCard } from '../components/sections/CardGrid.jsx';
import { CtaSection } from '../components/sections/CtaSection.jsx';
import { IconList } from '../components/sections/IconList.jsx';
import { PageHero } from '../components/sections/PageHero.jsx';
import { PageSection } from '../components/sections/PageSection.jsx';
import { SplitSection } from '../components/sections/SplitSection.jsx';

const PLANS = [
  { icon: 'fa-home', title: 'Residential AC Care', text: 'Ideal for homeowners seeking comfort and efficiency.', points: ['Seasonal Check-ups (2x/year)', 'Filter Cleaning/Replacement', 'Basic System Tune-up', 'Priority Scheduling'] },
  { icon: 'fa-industry', title: 'Commercial & Industrial', text: 'Tailored solutions for businesses of all sizes.', points: ['Quarterly/Monthly Inspections', 'Advanced System Diagnostics', 'Energy Optimisation', 'Emergency Service Discounts'] },
  { icon: 'fa-hands-helping', title: 'Custom Service Agreements', text: 'For specific needs or multi-unit installations.', points: ['Fully Customisable Plans', 'Dedicated Account Manager', 'On-Demand Support', 'Comprehensive Reporting'] },
];
const CHECKS = [
  { icon: 'fa-fan', title: 'Clean or Replace Air Filters', text: 'Improve air quality and system efficiency.' },
  { icon: 'fa-water', title: 'Check and Clear Drain Lines', text: 'Prevent water leaks and microbial growth.' },
  { icon: 'fa-leaf', title: 'Inspect Coils & Fins', text: 'Clean evaporator and condenser coils for optimal heat exchange.' },
  { icon: 'fa-temperature-low', title: 'Verify Refrigerant Levels', text: 'Ensure proper charge for efficient cooling.' },
  { icon: 'fa-plug', title: 'Inspect Electrical Connections', text: 'Tighten and check for wear to prevent hazards.' },
  { icon: 'fa-wrench', title: 'Lubricate Moving Parts', text: 'Reduce friction and wear on motors and bearings.' },
];

export default function MaintenancePage() {
  return (
    <PageMain name="maintenance">
      <PageHero title="Expert Maintenance Services" text="Keep Your Systems Running Smoothly, Efficiently, and Reliably." image="/img/services/maintenance-banner.jpg" />
      <SplitSection id="maintenance-intro" title="Protect Your Investment with Regular Care" image="/img/services/maintenance-intro.jpg" alt="Technician performing AC maintenance">
        <p>Regular maintenance is key to extending the life of your air conditioning and refrigeration systems, preventing costly breakdowns, and ensuring optimal energy efficiency. At Airoaab Technologies, our comprehensive maintenance services are designed to keep your equipment in peak condition, year-round.</p>
        <p>From routine check-ups for residential ACs to detailed preventative programs for complex commercial refrigeration, we provide tailored solutions that ensure your comfort and operational continuity.</p>
        <Link to="/contact" className="btn btn-primary mt-3">Schedule Your Maintenance</Link>
      </SplitSection>
      <PageSection id="maintenance-plans" title="Our Flexible Maintenance Plans" text="Choose the plan that best suits your needs, ensuring long-term performance and peace of mind." tinted>
        <div className="row g-4 justify-content-center">
          {PLANS.map(({ points, ...plan }, index) => (
            <div className={cardColumn(PLANS.length)} key={plan.title}>
              <InfoCard {...plan} className={`info-card--accent${index % 2 ? ' info-card--green' : ''}`}>
                <ul className="check-list">
                  {points.map((point) => (
                    <li key={point}><i className="fas fa-check-circle" aria-hidden="true"></i> {point}</li>
                  ))}
                </ul>
                <Link to="/contact" className="btn btn-outline-primary" aria-label={`Enquire about ${plan.title}`}>Enquire Now</Link>
              </InfoCard>
            </div>
          ))}
        </div>
      </PageSection>
      <SplitSection id="maintenance-checklist" title="Comprehensive Checks for Peak Performance" image="/img/services/maintenance-checklist.jpg" alt="Technician testing an AC unit during a maintenance visit" reverse>
        <p className="mb-4">Our skilled technicians perform a thorough multi-point inspection and tune-up during every maintenance visit, including:</p>
        <IconList items={CHECKS} />
      </SplitSection>
      <CtaSection title="Ready to Safeguard Your Comfort?" text="Don't wait for issues. Schedule your preventative maintenance today." label="Book Maintenance Now" />
    </PageMain>
  );
}
