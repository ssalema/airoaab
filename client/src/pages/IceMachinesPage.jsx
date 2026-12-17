import { Link } from 'react-router';
import { PageMain } from '../components/layout/PageMain.jsx';
import { ProductGrid } from '../components/products/ProductGrid.jsx';
import '../styles/pages/ice-machines.css';

export default function IceMachinesPage() {
  return (
    <PageMain name="ice-machines">
      <section className="ice-machines-hero-banner text-center d-flex align-items-center justify-content-center">
        <div className="container">
          <h1 className="display-4 fw-bold animate__animated animate__fadeInDown">High-Performance Ice Machines</h1>
          <p className="lead mt-3 animate__animated animate__fadeInUp">Efficient & Hygienic Ice Production for Every Need.</p>
        </div>
      </section>
      <section id="ice-machines-intro" className="product-section">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <img src="/img/ice-machines-intro.jpg" className="img-fluid rounded shadow-lg ice-machine-intro-image" alt="Commercial ice machine producing ice cubes" />
            </div>
            <div className="col-lg-6">
              <h2 className="section-title text-start">Fresh Ice, Whenever You Need It</h2>
              <p>For restaurants, bars, hotels, healthcare facilities, or industrial applications, a consistent supply of quality ice is essential. Airoaab Technologies offers a comprehensive range of commercial and industrial ice machines designed for efficiency, reliability, and hygiene.</p>
              <p>Our ice makers produce various types of ice, from clear, solid cubes to flaked and nugget ice, catering to diverse requirements for drinks, food preservation, medical applications, and more. With robust construction and advanced features, our machines ensure a dependable ice supply while minimizing operational costs.</p>
              <Link to="/contact" className="btn btn-primary mt-3">Inquire About Our Ice Solutions</Link>
            </div>
          </div>
        </div>
      </section>
      <section id="ice-types" className="product-section bg-light-gray">
        <div className="container text-center">
          <h2 className="section-title mb-5">Explore Our Ice Machine Range & Ice Types</h2>
          <ProductGrid category="ice-machines" />
        </div>
      </section>
      <section id="ice-machine-features" className="product-section">
        <div className="container">
          <h2 className="section-title text-center mb-5">Key Features of Our Ice Machines</h2>
          <div className="row g-4">
            <div className="col-lg-6">
              <div className="feature-item">
                <i className="fas fa-cubes"></i>
                <div className="content">
                  <h5>High Production Capacity</h5>
                  <p>Consistent ice supply to meet demand, from small businesses to large operations.</p>
                </div>
              </div>
              <div className="feature-item">
                <i className="fas fa-hand-sparkles"></i>
                <div className="content">
                  <h5>Superior Hygiene & Filtration</h5>
                  <p>Built-in features and materials ensure clean, safe ice production.</p>
                </div>
              </div>
              <div className="feature-item">
                <i className="fas fa-lightbulb"></i>
                <div className="content">
                  <h5>Energy & Water Efficiency</h5>
                  <p>Designed to minimize utility consumption without compromising output.</p>
                </div>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="feature-item">
                <i className="fas fa-cog"></i>
                <div className="content">
                  <h5>Reliable & Durable Construction</h5>
                  <p>Robust components for long-lasting performance and reduced downtime.</p>
                </div>
              </div>
              <div className="feature-item">
                <i className="fas fa-chart-bar"></i>
                <div className="content">
                  <h5>Flexible Storage Options</h5>
                  <p>Integrated or separate storage bins available to match your volume needs.</p>
                </div>
              </div>
              <div className="feature-item">
                <i className="fas fa-tachometer-alt"></i>
                <div className="content">
                  <h5>User-Friendly Operation</h5>
                  <p>Intuitive controls and easy maintenance for hassle-free daily use.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="cta" className="cta-section py-5 text-white text-center">
        <div className="container">
          <h2 className="display-4 fw-bold mb-3">Never Run Out of Ice Again!</h2>
          <p className="lead mb-4">Discover the perfect ice machine for your business needs.</p>
          <Link to="/contact" className="btn btn-lg btn-warning animate__animated animate__pulse animate__infinite">Get an Ice Machine Quote!</Link>
        </div>
      </section>
    </PageMain>
  );
}
