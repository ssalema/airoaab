import { Link } from 'react-router';
import { PageMain } from '../components/layout/PageMain.jsx';
import { ProductGrid } from '../components/products/ProductGrid.jsx';
import '../styles/pages/purifier.css';

/** Our water purifiers are the BlueAab range: the "Water Purifiers (RO & UV)" card opens its page. */
const toBlueAab = ({ name }) => (/^water purifiers?\b/i.test(name.trim()) ? '/blueaab' : undefined);

export default function PurifierPage() {
  return (
    <PageMain name="purifier">
      <section className="purifier-hero-banner text-center d-flex align-items-center justify-content-center">
        <div className="container">
          <h1 className="display-4 fw-bold animate__animated animate__fadeInDown">Advanced Air & Water Purifier Solutions</h1>
          <p className="lead mt-3 animate__animated animate__fadeInUp">Ensuring Health & Well-being with Pristine Environments.</p>
        </div>
      </section>
      <section id="purifier-intro" className="product-section">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6 order-lg-2">
              <img src="/img/purifier-intro.jpg" className="img-fluid rounded shadow-lg purifier-intro-image" alt="Clean drinking water being poured, with an air purifier in the background" />
            </div>
            <div className="col-lg-6 order-lg-1">
              <h2 className="section-title text-start">Breathe Easy, Drink Pure</h2>
              <p>In today's world, the quality of the air we breathe and the water we drink directly impacts our health and comfort. Airoaab Technologies provides cutting-edge air and water purification systems designed to eliminate contaminants, allergens, and pollutants, creating healthier indoor environments and ensuring access to safe, clean drinking water.</p>
              <p>Our range of purifiers utilizes advanced filtration technologies, including HEPA filters, activated carbon, UV sterilization, and reverse osmosis, to deliver exceptional purity. Whether for your home, office, or commercial space, we offer tailored solutions that enhance well-being and productivity.</p>
              <Link to="/contact" className="btn btn-primary mt-3">Explore Purification Solutions</Link>
            </div>
          </div>
        </div>
      </section>
      <section id="purifier-types" className="product-section bg-light-gray">
        <div className="container text-center">
          <h2 className="section-title mb-5">Our Diverse Range of Purifier Systems</h2>
          <ProductGrid category="purifier" linkOf={toBlueAab} />
        </div>
      </section>
      <section id="purifier-features" className="product-section">
        <div className="container">
          <h2 className="section-title text-center mb-5">Benefits of Airoaab Purification Systems</h2>
          <div className="row g-4">
            <div className="col-lg-6">
              <div className="feature-item">
                <i className="fas fa-filter"></i>
                <div className="content">
                  <h5>Multi-Stage Filtration</h5>
                  <p>Comprehensive removal of impurities, chemicals, bacteria, and viruses.</p>
                </div>
              </div>
              <div className="feature-item">
                <i className="fas fa-heart-pulse"></i>
                <div className="content">
                  <h5>Enhanced Health & Well-being</h5>
                  <p>Reduce allergies, respiratory issues, and ensure safe consumption.</p>
                </div>
              </div>
              <div className="feature-item">
                <i className="fas fa-microchip"></i>
                <div className="content">
                  <h5>Smart Technology & Monitoring</h5>
                  <p>Features like filter change indicators, intelligent sensors, and auto-clean functions.</p>
                </div>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="feature-item">
                <i className="fas fa-plug"></i>
                <div className="content">
                  <h5>Energy & Cost Efficiency</h5>
                  <p>Designed for optimal performance with minimal power and maintenance costs.</p>
                </div>
              </div>
              <div className="feature-item">
                <i className="fas fa-palette"></i>
                <div className="content">
                  <h5>Sleek & Modern Designs</h5>
                  <p>Purifiers that seamlessly blend into your home or office aesthetics.</p>
                </div>
              </div>
              <div className="feature-item">
                <i className="fas fa-handshake-angle"></i>
                <div className="content">
                  <h5>Expert Installation & Support</h5>
                  <p>Professional setup and reliable after-sales service for peace of mind.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="cta" className="cta-section py-5 text-white text-center">
        <div className="container">
          <h2 className="display-4 fw-bold mb-3">Experience True Purity for Your Space!</h2>
          <p className="lead mb-4">Invest in your health and comfort with Airoaab Technologies' purification systems.</p>
          <Link to="/contact" className="btn btn-lg btn-warning animate__animated animate__pulse animate__infinite">Get a Free Purification Assessment!</Link>
        </div>
      </section>
    </PageMain>
  );
}
