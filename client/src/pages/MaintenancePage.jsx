import { Link } from 'react-router';
import { PageMain } from '../components/layout/PageMain.jsx';
import '../styles/pages/maintenance.css';

export default function MaintenancePage() {
  return (
    <PageMain name="maintenance">
      <section className="maintenance-hero-banner text-center d-flex align-items-center justify-content-center">
        <div className="container">
          <h1 className="display-4 fw-bold animate__animated animate__fadeInDown">Expert Maintenance Services</h1>
          <p className="lead mt-3 animate__animated animate__fadeInUp">Keep Your Systems Running Smoothly, Efficiently, and Reliably.</p>
        </div>
      </section>
      <section id="maintenance-intro" className="service-section">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <img src="/img/maintenance-intro.jpg" className="img-fluid about-image" alt="Technician performing AC maintenance" />
            </div>
            <div className="col-lg-6">
              <h2 className="section-title text-start">Protect Your Investment with Regular Care</h2>
              <p>Regular maintenance is key to extending the life of your air conditioning and refrigeration systems, preventing costly breakdowns, and ensuring optimal energy efficiency. At Airoaab Technologies, our comprehensive maintenance services are designed to keep your equipment in peak condition, year-round.</p>
              <p>From routine check-ups for residential ACs to detailed preventative programs for complex commercial refrigeration, we provide tailored solutions that ensure your comfort and operational continuity.</p>
              <Link to="/contact" className="btn btn-primary mt-3">Schedule Your Maintenance</Link>
            </div>
          </div>
        </div>
      </section>
      <section id="maintenance-plans" className="service-section bg-light-gray">
        <div className="container text-center">
          <h2 className="section-title mb-5">Our Flexible Maintenance Plans</h2>
          <p className="lead mb-5">Choose the plan that best suits your needs, ensuring long-term performance and peace of mind.</p>
          <div className="row g-4 justify-content-center">
            <div className="col-md-6 col-lg-4">
              <div className="maintenance-plan-card">
                <i className="fas fa-home"></i>
                <h4 className="fw-bold">Residential AC Care</h4>
                <p className="text-muted mb-3">Ideal for homeowners seeking comfort and efficiency.</p>
                <ul>
                  <li><i className="fas fa-check-circle"></i> Seasonal Check-ups (2x/year)</li>
                  <li><i className="fas fa-check-circle"></i> Filter Cleaning/Replacement</li>
                  <li><i className="fas fa-check-circle"></i> Basic System Tune-up</li>
                  <li><i className="fas fa-check-circle"></i> Priority Scheduling</li>
                </ul>
                <Link to="/contact" className="btn btn-primary mt-3">Learn More</Link>
              </div>
            </div>
            <div className="col-md-6 col-lg-4">
              <div className="maintenance-plan-card" style={{ borderTopColor: 'var(--success-green)' }}>
                <i className="fas fa-industry" style={{ color: 'var(--primary-blue)' }}></i>
                <h4 className="fw-bold">Commercial & Industrial</h4>
                <p className="text-muted mb-3">Tailored solutions for businesses of all sizes.</p>
                <ul>
                  <li><i className="fas fa-check-circle"></i> Quarterly/Monthly Inspections</li>
                  <li><i className="fas fa-check-circle"></i> Advanced System Diagnostics</li>
                  <li><i className="fas fa-check-circle"></i> Energy Optimization</li>
                  <li><i className="fas fa-check-circle"></i> Emergency Service Discounts</li>
                </ul>
                <Link to="/contact" className="btn btn-success mt-3">Get a Custom Quote</Link>
              </div>
            </div>
            <div className="col-md-6 col-lg-4">
              <div className="maintenance-plan-card">
                <i className="fas fa-hands-helping"></i>
                <h4 className="fw-bold">Custom Service Agreements</h4>
                <p className="text-muted mb-3">For specific needs or multi-unit installations.</p>
                <ul>
                  <li><i className="fas fa-check-circle"></i> Fully Customizable Plans</li>
                  <li><i className="fas fa-check-circle"></i> Dedicated Account Manager</li>
                  <li><i className="fas fa-check-circle"></i> On-Demand Support</li>
                  <li><i className="fas fa-check-circle"></i> Comprehensive Reporting</li>
                </ul>
                <Link to="/contact" className="btn btn-primary mt-3">Inquire Now</Link>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="maintenance-checklist" className="service-section">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <h2 className="section-title text-start">Comprehensive Checks for Peak Performance</h2>
              <p className="mb-4">Our skilled technicians perform a thorough multi-point inspection and tune-up during every maintenance visit, including:</p>
              <div className="maintenance-checklist-item">
                <i className="fas fa-fan"></i>
                <p><strong>Clean or Replace Air Filters:</strong> Improve air quality and system efficiency.</p>
              </div>
              <div className="maintenance-checklist-item">
                <i className="fas fa-water"></i>
                <p><strong>Check and Clear Drain Lines:</strong> Prevent water leaks and microbial growth.</p>
              </div>
              <div className="maintenance-checklist-item">
                <i className="fas fa-leaf"></i>
                <p><strong>Inspect Coils & Fins:</strong> Clean evaporator and condenser coils for optimal heat exchange.</p>
              </div>
              <div className="maintenance-checklist-item">
                <i className="fas fa-temperature-low"></i>
                <p><strong>Verify Refrigerant Levels:</strong> Ensure proper charge for efficient cooling.</p>
              </div>
              <div className="maintenance-checklist-item">
                <i className="fas fa-plug"></i>
                <p><strong>Inspect Electrical Connections:</strong> Tighten and check for wear to prevent hazards.</p>
              </div>
              <div className="maintenance-checklist-item">
                <i className="fas fa-wrench"></i>
                <p><strong>Lubricate Moving Parts:</strong> Reduce friction and wear on motors and bearings.</p>
              </div>
              <Link to="/contact" className="btn btn-primary mt-4">See Full Checklist</Link>
            </div>
            <div className="col-lg-6">
              <img src="/img/maintenance-checklist.jpg" className="img-fluid about-image" alt="Maintenance checklist items" />
            </div>
          </div>
        </div>
      </section>
      <section id="cta" className="cta-section py-5 text-white text-center">
        <div className="container">
          <h2 className="display-4 fw-bold mb-3">Ready to Safeguard Your Comfort?</h2>
          <p className="lead mb-4">Don't wait for issues. Schedule your preventative maintenance today!</p>
          <Link to="/contact" className="btn btn-lg btn-warning animate__animated animate__pulse animate__infinite">Book Maintenance Now!</Link>
        </div>
      </section>
    </PageMain>
  );
}
