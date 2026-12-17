import { Link } from 'react-router';
import { PageMain } from '../components/layout/PageMain.jsx';
import { ProductGrid } from '../components/products/ProductGrid.jsx';
import '../styles/pages/water-coolers.css';

export default function WaterCoolersPage() {
  return (
    <PageMain name="water-coolers">
      <section className="water-coolers-hero-banner text-center d-flex align-items-center justify-content-center">
        <div className="container">
          <h1 className="display-4 fw-bold animate__animated animate__fadeInDown">Refreshingly Cool Water Solutions</h1>
          <p className="lead mt-3 animate__animated animate__fadeInUp">Healthy Hydration for Homes, Offices & Industries.</p>
        </div>
      </section>
      <section id="water-coolers-intro" className="product-section">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <img src="/img/water-cooler-intro.jpg" className="img-fluid rounded shadow-lg water-cooler-intro-image" alt="Family drinking water from a modern water cooler" />
            </div>
            <div className="col-lg-6">
              <h2 className="section-title text-start">Clean, Chilled Water at Your Fingertips</h2>
              <p>Access to clean and refreshing drinking water is essential for health, productivity, and comfort in any environment. Airoaab Technologies offers a comprehensive range of water coolers designed to provide instant access to perfectly chilled water for homes, offices, schools, and industrial facilities.</p>
              <p>Our selection includes various models, from compact bottled water dispensers to heavy-duty plumbed-in units, all built with hygiene, efficiency, and durability in mind. Ensure your space always has a reliable source of hydration with our trusted water cooler solutions.</p>
              <Link to="/contact" className="btn btn-primary mt-3">Find Your Ideal Water Cooler</Link>
            </div>
          </div>
        </div>
      </section>
      <section id="cooler-types" className="product-section bg-light-gray">
        <div className="container text-center">
          <h2 className="section-title mb-5">Our Range of Water Coolers</h2>
          <ProductGrid category="water-coolers" />
        </div>
      </section>
      <section id="water-cooler-features" className="product-section">
        <div className="container">
          <h2 className="section-title text-center mb-5">Features & Benefits</h2>
          <div className="row g-4">
            <div className="col-lg-6">
              <div className="feature-item">
                <i className="fas fa-hand-holding-water"></i>
                <div className="content">
                  <h5>Pure & Hygienic Water</h5>
                  <p>Advanced filtration systems (for Platinum Series models) ensure safe, great-tasting water.</p>
                </div>
              </div>
              <div className="feature-item">
                <i className="fas fa-tint"></i>
                <div className="content">
                  <h5>Instant Hot & Cold Water</h5>
                  <p>Enjoy refreshing chilled water or steaming hot water for beverages, instantly.</p>
                </div>
              </div>
              <div className="feature-item">
                <i className="fas fa-plug"></i>
                <div className="content">
                  <h5>Energy Efficient Operation</h5>
                  <p>Designed to provide optimal cooling with minimal power consumption.</p>
                </div>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="feature-item">
                <i className="fas fa-screwdriver-wrench"></i>
                <div className="content">
                  <h5>Durable & Low Maintenance</h5>
                  <p>Robust construction for long-lasting performance and easy upkeep.</p>
                </div>
              </div>
              <div className="feature-item">
                <i className="fas fa-tools"></i>
                <div className="content">
                  <h5>Easy Installation & Service</h5>
                  <p>Hassle-free setup and reliable support from our expert technicians.</p>
                </div>
              </div>
              <div className="feature-item">
                <i className="fas fa-cubes"></i>
                <div className="content">
                  <h5>Variety of Designs & Capacities</h5>
                  <p>Choose from compact, stylish models to high-capacity units for any requirement.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="cta" className="cta-section py-5 text-white text-center">
        <div className="container">
          <h2 className="display-4 fw-bold mb-3">Stay Hydrated with Airoaab Water Coolers!</h2>
          <p className="lead mb-4">contact us today to find the perfect water cooler for your needs.</p>
          <Link to="/contact" className="btn btn-lg btn-warning animate__animated animate__pulse animate__infinite">Get a Quote for Water Coolers!</Link>
        </div>
      </section>
    </PageMain>
  );
}
