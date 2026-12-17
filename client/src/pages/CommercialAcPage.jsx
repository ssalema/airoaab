import { Link } from 'react-router';
import { PageMain } from '../components/layout/PageMain.jsx';
import { ProductGrid } from '../components/products/ProductGrid.jsx';
import '../styles/pages/commercial-ac.css';

export default function CommercialAcPage() {
  return (
    <PageMain name="commercial-ac">
      <section className="commercial-ac-hero-banner text-center d-flex align-items-center justify-content-center">
        <div className="container">
          <h1 className="display-4 fw-bold animate__animated animate__fadeInDown">Advanced Commercial AC Solutions</h1>
          <p className="lead mt-3 animate__animated animate__fadeInUp">Efficient and Reliable Climate Control for Businesses of All Sizes.</p>
        </div>
      </section>
      <section id="commercial-ac-intro" className="product-section">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <img src="/img/commercial-ac-intro.jpg" className="img-fluid rounded shadow-lg" alt="Modern office building with commercial AC units" />
            </div>
            <div className="col-lg-6">
              <h2 className="section-title text-start">Tailored Cooling for Your Business Needs</h2>
              <p>In commercial environments, effective and reliable air conditioning is crucial for employee comfort, productivity, and the protection of sensitive equipment. Airoaab Technologies specializes in designing, installing, and maintaining high-performance commercial AC systems for a diverse range of sectors.</p>
              <p>We understand that every business has unique requirements. Our experts work closely with you to assess your space, identify your specific cooling loads, and recommend the most energy-efficient and cost-effective solutions that guarantee optimal climate control and operational continuity.</p>
              <Link to="/contact" className="btn btn-primary mt-3">Request a Site Assessment</Link>
            </div>
          </div>
        </div>
      </section>
      <section id="system-types" className="product-section bg-light-gray">
        <div className="container text-center">
          <h2 className="section-title mb-5">Explore Our Commercial AC System Types</h2>
          <ProductGrid category="commercial-ac" />
        </div>
      </section>
      <section id="commercial-ac-benefits" className="product-section">
        <div className="container">
          <h2 className="section-title text-center mb-5">Key Benefits for Your Business</h2>
          <div className="row g-4">
            <div className="col-lg-6">
              <div className="benefit-item">
                <i className="fas fa-leaf"></i>
                <div className="content">
                  <h5>Superior Energy Efficiency</h5>
                  <p>Reduce operational costs with advanced systems designed for optimal energy consumption.</p>
                </div>
              </div>
              <div className="benefit-item">
                <i className="fas fa-chart-line"></i>
                <div className="content">
                  <h5>Scalable & Flexible Solutions</h5>
                  <p>Systems designed to grow with your business, offering flexibility for future expansions.</p>
                </div>
              </div>
              <div className="benefit-item">
                <i className="fas fa-lock"></i>
                <div className="content">
                  <h5>Uninterrupted Operation</h5>
                  <p>Robust and reliable systems built to ensure continuous, trouble-free performance.</p>
                </div>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="benefit-item">
                <i className="fas fa-temperature-up"></i>
                <div className="content">
                  <h5>Precise Zone Control</h5>
                  <p>Maintain different temperatures in various areas for tailored comfort and energy saving.</p>
                </div>
              </div>
              <div className="benefit-item">
                <i className="fas fa-toolbox"></i>
                <div className="content">
                  <h5>Expert Installation & Support</h5>
                  <p>Professional installation and comprehensive after-sales service from certified technicians.</p>
                </div>
              </div>
              <div className="benefit-item">
                <i className="fas fa-cogs"></i>
                <div className="content">
                  <h5>Customized Design & Integration</h5>
                  <p>Solutions tailored to your building's architecture and operational requirements.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="cta" className="cta-section py-5 text-white text-center">
        <div className="container">
          <h2 className="display-4 fw-bold mb-3">Optimize Your Business Climate Today!</h2>
          <p className="lead mb-4">Contact Airoaab Technologies for a custom commercial AC solution.</p>
          <Link to="/contact" className="btn btn-lg btn-warning animate__animated animate__pulse animate__infinite">Request a Custom Quote!</Link>
        </div>
      </section>
    </PageMain>
  );
}
