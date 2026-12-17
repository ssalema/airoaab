import { Link } from 'react-router';
import { PageMain } from '../components/layout/PageMain.jsx';
import { ProductGrid } from '../components/products/ProductGrid.jsx';
import '../styles/pages/deep-freezers.css';

export default function DeepFreezersPage() {
  return (
    <PageMain name="deep-freezers">
      <section className="deep-freezers-hero-banner text-center d-flex align-items-center justify-content-center">
        <div className="container">
          <h1 className="display-4 fw-bold animate__animated animate__fadeInDown">Reliable Deep Freezing Solutions</h1>
          <p className="lead mt-3 animate__animated animate__fadeInUp">Preserving Perishables with Precision and Power.</p>
        </div>
      </section>
      <section id="deep-freezers-intro" className="product-section">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <img src="/img/deep-freezers-intro.jpg" className="img-fluid rounded shadow-lg deep-freezer-intro-image" alt="Commercial kitchen with deep freezers" />
            </div>
            <div className="col-lg-6">
              <h2 className="section-title text-start">Powerful Freezing for Every Demand</h2>
              <p>Whether for commercial kitchens, retail stores, laboratories, or industrial storage, reliable deep freezing is paramount for preserving product quality, extending shelf life, and meeting stringent health standards. Airoaab Technologies offers a robust selection of deep freezers engineered for consistent performance and optimal temperature management.</p>
              <p>Our deep freezers are designed to handle demanding usage, offering excellent insulation, energy efficiency, and a range of capacities to suit diverse requirements. From compact chest freezers to large-scale upright models, we provide solutions that ensure your valuable inventory remains perfectly frozen.</p>
              <Link to="/contact" className="btn btn-primary mt-3">Request a Consultation</Link>
            </div>
          </div>
        </div>
      </section>
      <section id="freezer-types" className="product-section bg-light-gray">
        <div className="container text-center">
          <h2 className="section-title mb-5">Our Range of Deep Freezers</h2>
          <ProductGrid category="deep-freezers" />
        </div>
      </section>
      <section id="deep-freezer-features" className="product-section">
        <div className="container">
          <h2 className="section-title text-center mb-5">Key Features for Reliable Freezing</h2>
          <div className="row g-4">
            <div className="col-lg-6">
              <div className="feature-item">
                <i className="fas fa-snowflake"></i>
                <div className="content">
                  <h5>Precise Temperature Control</h5>
                  <p>Maintain consistent, ultra-low temperatures essential for product integrity.</p>
                </div>
              </div>
              <div className="feature-item">
                <i className="fas fa-bolt"></i>
                <div className="content">
                  <h5>Energy Efficient Operation</h5>
                  <p>Advanced insulation and efficient compressors minimize power consumption.</p>
                </div>
              </div>
              <div className="feature-item">
                <i className="fas fa-lock"></i>
                <div className="content">
                  <h5>Robust & Secure Construction</h5>
                  <p>Built with high-quality materials for durability and security of stored items.</p>
                </div>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="feature-item">
                <i className="fas fa-expand-alt"></i>
                <div className="content">
                  <h5>Optimized Storage Capacity</h5>
                  <p>Variety of sizes and configurations to maximize your freezing and storage space.</p>
                </div>
              </div>
              <div className="feature-item">
                <i className="fas fa-circle-check"></i>
                <div className="content">
                  <h5>Advanced Alarms & Safety</h5>
                  <p>Temperature alarms and safety features protect contents from power outages or malfunctions.</p>
                </div>
              </div>
              <div className="feature-item">
                <i className="fas fa-hand-sparkles"></i>
                <div className="content">
                  <h5>Easy to Clean & Maintain</h5>
                  <p>Designed for hygienic operation and straightforward cleaning processes.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="cta" className="cta-section py-5 text-white text-center">
        <div className="container">
          <h2 className="display-4 fw-bold mb-3">Ensure Perfect Preservation with Airoaab Deep Freezers!</h2>
          <p className="lead mb-4">Contact us for custom deep freezing solutions tailored to your needs.</p>
          <Link to="/contact" className="btn btn-lg btn-warning animate__animated animate__pulse animate__infinite">Get Your Deep Freezer Quote!</Link>
        </div>
      </section>
    </PageMain>
  );
}
