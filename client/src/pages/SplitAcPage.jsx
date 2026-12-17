import { Link } from 'react-router';
import { PageMain } from '../components/layout/PageMain.jsx';
import { ProductGrid } from '../components/products/ProductGrid.jsx';
import '../styles/pages/split-ac.css';

export default function SplitAcPage() {
  return (
    <PageMain name="split-ac">
      <section className="split-ac-hero-banner text-center d-flex align-items-center justify-content-center">
        <div className="container">
          <h1 className="display-4 fw-bold animate__animated animate__fadeInDown">Optimal Comfort with Split AC Systems</h1>
          <p className="lead mt-3 animate__animated animate__fadeInUp">Quiet, Efficient, and Powerful Cooling Solutions for Your Home or Office.</p>
        </div>
      </section>
      <section id="split-ac-intro" className="product-section">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6 order-lg-2">
              <img src="/img/split-ac-intro.jpg" className="img-fluid rounded shadow-lg" alt="Modern split AC unit installed in a living room" />
            </div>
            <div className="col-lg-6 order-lg-1">
              <h2 className="section-title text-start">Discover the Versatility of Split ACs</h2>
              <p>Split Air Conditioning systems are a popular choice for residential and commercial spaces due to their efficiency, quiet operation, and sleek design. Unlike window units, split ACs have two main components: an outdoor compressor unit and an indoor air handling unit, connected by a conduit.</p>
              <p>This design allows for significantly quieter indoor operation and flexible installation options. Airoaab Technologies offers a wide range of split AC units from leading brands, ensuring you find the perfect match for your cooling needs and aesthetic preferences.</p>
              <Link to="/contact" className="btn btn-primary mt-3">Request a Consultation</Link>
            </div>
          </div>
        </div>
      </section>
      <section id="split-ac-features" className="product-section bg-light-gray">
        <div className="container text-center">
          <h2 className="section-title mb-5">Why Choose a Split AC?</h2>
          <div className="row g-4">
            <div className="col-md-4">
              <div className="feature-card">
                <i className="fas fa-fan"></i>
                <h4 className="fw-bold">Quiet Operation</h4>
                <p>The noisier compressor unit is located outside, ensuring peaceful indoor environments.</p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="feature-card">
                <i className="fas fa-bolt"></i>
                <h4 className="fw-bold">Energy Efficiency</h4>
                <p>Many models feature inverter technology for significant energy savings and lower bills.</p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="feature-card">
                <i className="fas fa-tint"></i>
                <h4 className="fw-bold">Enhanced Air Quality</h4>
                <p>Advanced filtration systems clean the air, reducing allergens and pollutants.</p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="feature-card">
                <i className="fas fa-temperature-high"></i>
                <h4 className="fw-bold">Precise Temperature Control</h4>
                <p>Maintain desired temperatures with greater accuracy and comfort.</p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="feature-card">
                <i className="fas fa-palette"></i>
                <h4 className="fw-bold">Aesthetic Design</h4>
                <p>Sleek and modern indoor units blend seamlessly with any interior decor.</p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="feature-card">
                <i className="fas fa-wifi"></i>
                <h4 className="fw-bold">Smart Features</h4>
                <p>Control your AC remotely via Wi-Fi, schedule operations, and monitor usage.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="popular-models" className="product-section">
        <div className="container text-center">
          <h2 className="section-title mb-5">Our Popular Split AC Models & Brands</h2>
          <ProductGrid category="split-ac" />
        </div>
      </section>
      <section id="cta" className="cta-section py-5 text-white text-center">
        <div className="container">
          <h2 className="display-4 fw-bold mb-3">Find Your Perfect Split AC Today!</h2>
          <p className="lead mb-4">Contact Airoaab Technologies for expert advice and seamless installation.</p>
          <Link to="/contact" className="btn btn-lg btn-warning animate__animated animate__pulse animate__infinite">Get a Free Quote!</Link>
        </div>
      </section>
    </PageMain>
  );
}
