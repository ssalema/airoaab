import { Link } from 'react-router';
import { PageMain } from '../components/layout/PageMain.jsx';
import '../styles/pages/repair.css';

export default function RepairPage() {
  return (
    <PageMain name="repair">
      <section className="repair-hero-banner text-center d-flex align-items-center justify-content-center">
        <div className="container">
          <h1 className="display-4 fw-bold animate__animated animate__fadeInDown">Fast & Reliable Repair Services</h1>
          <p className="lead mt-3 animate__animated animate__fadeInUp">Expert Diagnostics and Solutions for All Your Cooling Needs.</p>
        </div>
      </section>
      <section id="repair-intro" className="service-section">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <img src="/img/repair-intro.jpg" className="img-fluid about-image" alt="Technician diagnosing a faulty AC unit" />
            </div>
            <div className="col-lg-6">
              <h2 className="section-title text-start">When Your Comfort is Compromised, We Respond.</h2>
              <p>A malfunctioning AC or refrigeration unit can disrupt your daily life or business operations. At Airoaab Technologies, we provide prompt, efficient, and reliable repair services to get your systems back up and running with minimal downtime.</p>
              <p>Our experienced and certified technicians are equipped with advanced diagnostic tools to quickly identify issues and implement lasting solutions, using only genuine parts for all repairs.</p>
              <a href="tel:+919820122088" className="btn btn-danger mt-3 me-3"><i className="fas fa-phone-alt me-2"></i>Emergency Service</a>
              <Link to="/contact" className="btn btn-outline-primary mt-3">Request a Quote</Link>
            </div>
          </div>
        </div>
      </section>
      <section id="common-issues" className="service-section bg-light-gray">
        <div className="container text-center">
          <h2 className="section-title mb-5">Common Issues We Fix</h2>
          <p className="lead mb-5">From minor glitches to major breakdowns, our team handles it all with expertise.</p>
          <div className="row g-4">
            <div className="col-md-4 col-lg-3">
              <div className="issue-card">
                <i className="fas fa-temperature-low"></i>
                <h4 className="fw-bold">No Cooling / Insufficient Cooling</h4>
                <p>Diagnosing refrigerant leaks, compressor issues, or thermostat malfunctions.</p>
              </div>
            </div>
            <div className="col-md-4 col-lg-3">
              <div className="issue-card">
                <i className="fas fa-water"></i>
                <h4 className="fw-bold">Water Leaks & Drainage Issues</h4>
                <p>Fixing clogged drain lines, frozen evaporator coils, or faulty condensate pumps.</p>
              </div>
            </div>
            <div className="col-md-4 col-lg-3">
              <div className="issue-card">
                <i className="fas fa-bolt"></i>
                <h4 className="fw-bold">Electrical & Wiring Problems</h4>
                <p>Addressing tripped breakers, faulty wiring, or sensor issues in your system.</p>
              </div>
            </div>
            <div className="col-md-4 col-lg-3">
              <div className="issue-card">
                <i className="fas fa-volume-up"></i>
                <h4 className="fw-bold">Strange Noises & Odors</h4>
                <p>Investigating unusual sounds (grinding, banging) or foul smells from your unit.</p>
              </div>
            </div>
            <div className="col-md-4 col-lg-3">
              <div className="issue-card">
                <i className="fas fa-thermometer-half"></i>
                <h4 className="fw-bold">Thermostat Malfunctions</h4>
                <p>Repairing or replacing faulty thermostats for accurate temperature control.</p>
              </div>
            </div>
            <div className="col-md-4 col-lg-3">
              <div className="issue-card">
                <i className="fas fa-battery-empty"></i>
                <h4 className="fw-bold">Refrigerant Leaks & Recharging</h4>
                <p>Detecting and repairing leaks, then safely recharging your system.</p>
              </div>
            </div>
            <div className="col-md-4 col-lg-3">
              <div className="issue-card">
                <i className="fas fa-times-circle"></i>
                <h4 className="fw-bold">System Not Turning On</h4>
                <p>Troubleshooting power issues, control board failures, or motor problems.</p>
              </div>
            </div>
            <div className="col-md-4 col-lg-3">
              <div className="issue-card">
                <i className="fas fa-wind"></i>
                <h4 className="fw-bold">Fan Motor & Blower Issues</h4>
                <p>Repairing or replacing fan motors for proper airflow and cooling distribution.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="repair-process-benefits" className="service-section">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <h2 className="section-title text-start">Our Efficient Repair Process</h2>
              <div className="repair-process-item">
                <div className="step-icon">
                  <i className="fas fa-search-plus"></i>
                </div>
                <div className="step-content">
                  <h4>Rapid Diagnosis</h4>
                  <p>Our technicians quickly identify the root cause of the problem using advanced tools.</p>
                </div>
              </div>
              <div className="repair-process-item">
                <div className="step-icon">
                  <i className="fas fa-file-invoice-dollar"></i>
                </div>
                <div className="step-content">
                  <h4>Transparent Quote</h4>
                  <p>You receive a clear, upfront estimate before any work begins.</p>
                </div>
              </div>
              <div className="repair-process-item">
                <div className="step-icon">
                  <i className="fas fa-screwdriver-wrench"></i>
                </div>
                <div className="step-content">
                  <h4>Expert Repair</h4>
                  <p>Skilled technicians perform the repair with precision and genuine parts.</p>
                </div>
              </div>
              <div className="repair-process-item">
                <div className="step-icon">
                  <i className="fas fa-cogs"></i>
                </div>
                <div className="step-content">
                  <h4>Post-Repair Testing</h4>
                  <p>Thorough testing ensures your system is fully functional and optimized.</p>
                </div>
              </div>
            </div>
            <div className="col-lg-6">
              <h2 className="section-title text-start">Why Choose Airoaab for Repairs?</h2>
              <ul className="repair-benefits-list">
                <li><i className="fas fa-clock"></i>Prompt Response & Scheduling</li>
                <li><i className="fas fa-user-shield"></i>Certified & Experienced Technicians</li>
                <li><i className="fas fa-handshake-alt-slash"></i>Transparent Pricing, No Hidden Fees</li>
                <li><i className="fas fa-certificate"></i>Use of Genuine & Quality Parts</li>
                <li><i className="fas fa-headset"></i>Excellent Customer Support</li>
                <li><i className="fas fa-check-double"></i>Guaranteed Workmanship</li>
              </ul>
              <Link to="/contact" className="btn btn-primary mt-4">Get Your System Repaired</Link>
            </div>
          </div>
        </div>
      </section>
      <section id="cta" className="cta-section py-5 text-white text-center">
        <div className="container">
          <h2 className="display-4 fw-bold mb-3">Facing an AC or Refrigeration Emergency?</h2>
          <p className="lead mb-4">Don't suffer in discomfort. Contact us now for rapid repair solutions!</p>
          <a href="tel:+919820122088" className="btn btn-lg btn-warning animate__animated animate__pulse animate__infinite"><i className="fas fa-phone-alt me-2"></i>Call for Immediate Assistance!</a>
        </div>
      </section>
    </PageMain>
  );
}
