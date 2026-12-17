import { Link } from 'react-router';
import { PageMain } from '../components/layout/PageMain.jsx';
import '../styles/pages/installation.css';

export default function InstallationPage() {
  return (
    <PageMain name="installation">
      <section className="installation-hero-banner text-center d-flex align-items-center justify-content-center">
        <div className="container">
          <h1 className="display-4 fw-bold animate__animated animate__fadeInDown">Professional Installation Services</h1>
          <p className="lead mt-3 animate__animated animate__fadeInUp">Precise, Efficient, and Reliable Setup for Optimal Performance.</p>
        </div>
      </section>
      <section id="installation-intro" className="service-section">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <img src="/img/installation-intro.jpg" className="img-fluid about-image" alt="Technician installing an AC unit" />
            </div>
            <div className="col-lg-6">
              <h2 className="section-title text-start">Seamless Setup for Your Comfort</h2>
              <p>At Airoaab Technologies, we understand that a proper installation is crucial for the longevity, efficiency, and optimal performance of any air conditioning or refrigeration system. Our certified technicians specialize in seamless, professional installations that adhere to the highest industry standards.</p>
              <p>Whether it's a new residential AC unit, a complex commercial VRV system, or essential cold room equipment, we ensure every component is perfectly integrated for maximum comfort and reliability.</p>
              <Link to="/contact" className="btn btn-primary mt-3">Request an Installation Quote</Link>
            </div>
          </div>
        </div>
      </section>
      <section id="installation-process" className="service-section bg-light-gray">
        <div className="container text-center">
          <h2 className="section-title mb-5">Our 4-Step Installation Process</h2>
          <div className="row g-4">
            <div className="col-md-6 col-lg-3">
              <div className="process-step">
                <span className="step-number">1</span>
                <i className="fas fa-clipboard-check"></i>
                <h4 className="fw-bold">Site Assessment & Planning</h4>
                <p>Thorough evaluation of your space and requirements to design the perfect system layout.</p>
              </div>
            </div>
            <div className="col-md-6 col-lg-3">
              <div className="process-step">
                <span className="step-number">2</span>
                <i className="fas fa-truck-loading"></i>
                <h4 className="fw-bold">Equipment Delivery & Preparation</h4>
                <p>Safe and timely delivery of high-quality units, prepared for precise installation.</p>
              </div>
            </div>
            <div className="col-md-6 col-lg-3">
              <div className="process-step">
                <span className="step-number">3</span>
                <i className="fas fa-cogs"></i>
                <h4 className="fw-bold">Professional Installation</h4>
                <p>Expert setup by certified technicians, adhering to all safety and efficiency protocols.</p>
              </div>
            </div>
            <div className="col-md-6 col-lg-3">
              <div className="process-step">
                <span className="step-number">4</span>
                <i className="fas fa-check-circle"></i>
                <h4 className="fw-bold">Testing & Commissioning</h4>
                <p>Rigorous testing to ensure optimal performance, efficiency, and your complete satisfaction.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="why-install-us" className="service-section">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6 order-lg-2">
              <img src="/img/installation-benefits.jpg" className="img-fluid about-image" alt="Happy customer with new AC" />
            </div>
            <div className="col-lg-6 order-lg-1">
              <h2 className="section-title text-start">Benefits of Airoaab Installation</h2>
              <div className="feature-item">
                <i className="fas fa-star-of-life"></i>
                <p><strong>Certified & Experienced Technicians:</strong> Our team is highly trained and experienced in all types of installations.</p>
              </div>
              <div className="feature-item">
                <i className="fas fa-shield-alt"></i>
                <p><strong>Guaranteed Workmanship:</strong> We stand behind our installations with a commitment to quality and lasting performance.</p>
              </div>
              <div className="feature-item">
                <i className="fas fa-bolt"></i>
                <p><strong>Maximized Efficiency:</strong> Proper installation ensures your system runs at peak energy efficiency, saving you money.</p>
              </div>
              <div className="feature-item">
                <i className="fas fa-handshake"></i>
                <p><strong>Customer Satisfaction:</strong> We ensure a clean work area and clear communication throughout the process.</p>
              </div>
              <div className="feature-item">
                <i className="fas fa-headset"></i>
                <p><strong>Post-Installation Support:</strong> Ongoing support and advice to help you get the most out of your new system.</p>
              </div>
              <Link to="/contact" className="btn btn-primary mt-4">Schedule Your Installation</Link>
            </div>
          </div>
        </div>
      </section>
      <section id="cta" className="cta-section py-5 text-white text-center">
        <div className="container">
          <h2 className="display-4 fw-bold mb-3">Ready for a Flawless Installation?</h2>
          <p className="lead mb-4">Contact Airoaab Technologies for expert setup of your AC & Refrigeration systems.</p>
          <Link to="/contact" className="btn btn-lg btn-warning animate__animated animate__pulse animate__infinite">Get a Free Quote Today!</Link>
        </div>
      </section>
    </PageMain>
  );
}
