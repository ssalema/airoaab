import { Link } from 'react-router';
import { PageMain } from '../components/layout/PageMain.jsx';
import '../styles/pages/cold-rooms.css';

export default function ColdRoomsPage() {
  return (
    <PageMain name="cold-rooms">
      <section className="cold-rooms-hero-banner text-center d-flex align-items-center justify-content-center">
        <div className="container">
          <h1 className="display-4 fw-bold animate__animated animate__fadeInDown">Custom Cold Room Solutions</h1>
          <p className="lead mt-3 animate__animated animate__fadeInUp">Precision Temperature Control for Large-Scale Storage.</p>
        </div>
      </section>
      <section id="cold-rooms-intro" className="product-section">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6 order-lg-2">
              <img src="/img/cold-rooms-intro.jpg" className="img-fluid rounded shadow-lg cold-room-intro-image" alt="Inside of a large, well-organized cold room" />
            </div>
            <div className="col-lg-6 order-lg-1">
              <h2 className="section-title text-start">Engineered for Optimal Preservation</h2>
              <p>Airoaab Technologies specializes in the design, installation, and maintenance of high-performance cold rooms tailored for a wide range of industries including food processing, pharmaceuticals, hospitality, and logistics.</p>
              <p>Our custom cold rooms provide consistent, controlled environments essential for preserving perishable goods, sensitive materials, and valuable inventory. We focus on energy efficiency, robust construction, and precise temperature management to ensure your products maintain their quality and extend their shelf life.</p>
              <p>From walk-in chillers to deep freeze storage, we build solutions that integrate seamlessly with your operations, offering scalability and reliability for your critical storage needs.</p>
              <Link to="/contact" className="btn btn-primary mt-3">Discuss Your Cold Room Project</Link>
            </div>
          </div>
        </div>
      </section>
      <section id="cold-room-applications" className="product-section bg-light-gray">
        <div className="container text-center">
          <h2 className="section-title mb-5">Applications & Types of Cold Rooms</h2>
          <div className="row g-4 justify-content-center">
            <div className="col-md-6 col-lg-4">
              <Link to="/contact" className="text-decoration-none">
                <div className="cold-room-type-card">
                  <i className="fas fa-temperature-low"></i>
                  <h4 className="fw-bold">Chiller Rooms (+0°C to +10°C)</h4>
                  <p>Ideal for fresh produce, dairy, beverages, and general refrigerated storage.</p>
                </div>
              </Link>
            </div>
            <div className="col-md-6 col-lg-4">
              <Link to="/contact" className="text-decoration-none">
                <div className="cold-room-type-card">
                  <i className="fas fa-snowflake"></i>
                  <h4 className="fw-bold">Freezer Rooms (-18°C to -25°C)</h4>
                  <p>Perfect for long-term storage of meats, frozen foods, and other deep-freeze items.</p>
                </div>
              </Link>
            </div>
            <div className="col-md-6 col-lg-4">
              <Link to="/contact" className="text-decoration-none">
                <div className="cold-room-type-card">
                  <i className="fas fa-flask"></i>
                  <h4 className="fw-bold">Controlled Atmosphere (CA) Rooms</h4>
                  <p>Specialized for fruit and vegetable storage, extending freshness with gas control.</p>
                </div>
              </Link>
            </div>
            <div className="col-md-6 col-lg-4">
              <Link to="/contact" className="text-decoration-none">
                <div className="cold-room-type-card">
                  <i className="fas fa-cloud-meatball"></i>
                  <h4 className="fw-bold">Blast Freezers/Chillers</h4>
                  <p>Rapid cooling/freezing for quick preservation of food products and minimizing bacterial growth.</p>
                </div>
              </Link>
            </div>
            <div className="col-md-6 col-lg-4">
              <Link to="/contact" className="text-decoration-none">
                <div className="cold-room-type-card">
                  <i className="fas fa-box-open"></i>
                  <h4 className="fw-bold">Modular Cold Rooms</h4>
                  <p>Flexible, customizable solutions that can be easily expanded or relocated.</p>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>
      <section id="cold-room-features" className="product-section">
        <div className="container">
          <h2 className="section-title text-center mb-5">Why Choose Airoaab for Your Cold Room?</h2>
          <div className="row g-4">
            <div className="col-lg-6">
              <div className="feature-item">
                <i className="fas fa-hand-holding-box"></i>
                <div className="content">
                  <h5>Custom Design & Engineering</h5>
                  <p>Tailored solutions that fit your specific space, capacity, and temperature requirements.</p>
                </div>
              </div>
              <div className="feature-item">
                <i className="fas fa-leaf"></i>
                <div className="content">
                  <h5>Energy Efficiency</h5>
                  <p>Advanced insulation and refrigeration systems to reduce operational costs.</p>
                </div>
              </div>
              <div className="feature-item">
                <i className="fas fa-hard-hat"></i>
                <div className="content">
                  <h5>Robust Construction</h5>
                  <p>Durable panels, flooring, and doors built for heavy-duty commercial and industrial use.</p>
                </div>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="feature-item">
                <i className="fas fa-chart-line"></i>
                <div className="content">
                  <h5>Precise Temperature & Humidity Control</h5>
                  <p>Maintain ideal conditions for delicate or critical goods with advanced controls.</p>
                </div>
              </div>
              <div className="feature-item">
                <i className="fas fa-screwdriver-wrench"></i>
                <div className="content">
                  <h5>Expert Installation & Service</h5>
                  <p>Professional installation and reliable ongoing maintenance for peak performance.</p>
                </div>
              </div>
              <div className="feature-item">
                <i className="fas fa-shield-alt"></i>
                <div className="content">
                  <h5>Safety & Compliance</h5>
                  <p>Designed and built to meet industry standards and safety regulations.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="cta" className="cta-section py-5 text-white text-center">
        <div className="container">
          <h2 className="display-4 fw-bold mb-3">Optimize Your Storage with a Custom Cold Room!</h2>
          <p className="lead mb-4">Partner with Airoaab Technologies for superior cold storage solutions.</p>
          <Link to="/contact" className="btn btn-lg btn-warning animate__animated animate__pulse animate__infinite">Start Your Cold Room Project!</Link>
        </div>
      </section>
    </PageMain>
  );
}
