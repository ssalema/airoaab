import { Link } from 'react-router';
import { PageMain } from '../components/layout/PageMain.jsx';
import '../styles/pages/vrf-systems.css';

export default function VrfSystemsPage() {
  return (
    <PageMain name="vrf-systems">
      <section className="vrf-systems-hero-banner text-center d-flex align-items-center justify-content-center">
        <div className="container">
          <h1 className="display-4 fw-bold animate__animated animate__fadeInDown">Advanced VRF/VRV Systems</h1>
          <p className="lead mt-3 animate__animated animate__fadeInUp">Ultimate Climate Control with Unmatched Efficiency and Flexibility.</p>
        </div>
      </section>
      <section id="vrf-intro" className="product-section">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <img src="/img/vrf-intro.jpg" className="img-fluid rounded shadow-lg vrf-intro-image" alt="VRF Outdoor Units on a rooftop" />
            </div>
            <div className="col-lg-6">
              <h2 className="section-title text-start">What are VRF/VRV Systems?</h2>
              <p>Variable Refrigerant Flow (VRF), often referred to as Variable Refrigerant Volume (VRV), is a highly advanced HVAC technology that provides simultaneous heating and cooling to different zones within a building. Unlike traditional systems, VRF allows multiple indoor units to connect to a single outdoor unit, offering unprecedented flexibility and energy efficiency.</p>
              <p>These systems precisely control the amount of refrigerant flowing to each indoor unit, meeting the exact heating or cooling demand of individual spaces. This results in significant energy savings, superior comfort, and quieter operation, making them ideal for commercial buildings, hotels, offices, and large residential complexes.</p>
              <Link to="/contact" className="btn btn-primary mt-3">Learn More & Get a Consultation</Link>
            </div>
          </div>
        </div>
      </section>
      <section id="vrf-features" className="product-section bg-light-gray">
        <div className="container text-center">
          <h2 className="section-title mb-5">Why Choose VRF/VRV Systems?</h2>
          <div className="row g-4 justify-content-center">
            <div className="col-md-6 col-lg-4">
              <div className="vrf-feature-card">
                <i className="fas fa-bolt"></i>
                <h4 className="fw-bold">Exceptional Energy Efficiency</h4>
                <p>Intelligent control and variable compressor speeds lead to significant energy savings and lower operating costs.</p>
              </div>
            </div>
            <div className="col-md-6 col-lg-4">
              <div className="vrf-feature-card">
                <i className="fas fa-temperature-three-quarters"></i>
                <h4 className="fw-bold">Independent Zone Control</h4>
                <p>Each indoor unit can be controlled individually, allowing different temperatures in different rooms or zones.</p>
              </div>
            </div>
            <div className="col-md-6 col-lg-4">
              <div className="vrf-feature-card">
                <i className="fas fa-brush"></i>
                <h4 className="fw-bold">Flexible Design & Installation</h4>
                <p>Compact outdoor units and a wide range of indoor unit styles offer versatile installation options.</p>
              </div>
            </div>
            <div className="col-md-6 col-lg-4">
              <div className="vrf-feature-card">
                <i className="fas fa-wind"></i>
                <h4 className="fw-bold">Simultaneous Heating & Cooling</h4>
                <p>Heat Recovery VRF systems can provide heating in one zone and cooling in another simultaneously.</p>
              </div>
            </div>
            <div className="col-md-6 col-lg-4">
              <div className="vrf-feature-card">
                <i className="fas fa-volume-mute"></i>
                <h4 className="fw-bold">Quiet Operation</h4>
                <p>Outdoor units can be placed away from occupied spaces, and indoor units operate very quietly.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="vrf-components" className="product-section">
        <div className="container text-center">
          <h2 className="section-title mb-5">Key Components of a VRF System</h2>
          <div className="row g-4 justify-content-center">
            <div className="col-md-4 col-lg-3">
              <div className="system-component-card">
                <img src="/img/vrf-outdoor-unit.png" alt="VRF Outdoor Unit" className="img-fluid" />
                <h5>Outdoor Units</h5>
                <p className="small">The heart of the system, housing compressors and heat exchangers.</p>
              </div>
            </div>
            <div className="col-md-4 col-lg-3">
              <div className="system-component-card">
                <img src="/img/vrf-cassette.png" alt="VRF Cassette Indoor Unit" className="img-fluid" />
                <h5>Cassette Indoor Units</h5>
                <p className="small">Ceiling-mounted units for discreet integration and multi-directional airflow.</p>
              </div>
            </div>
            <div className="col-md-4 col-lg-3">
              <div className="system-component-card">
                <img src="/img/vrf-ductable.png" alt="VRF Ductable Indoor Unit" className="img-fluid" />
                <h5>Ductable Indoor Units</h5>
                <p className="small">Concealed units providing uniform air distribution through ducts.</p>
              </div>
            </div>
            <div className="col-md-4 col-lg-3">
              <div className="system-component-card">
                <img src="/img/vrf-wall-mounted.png" alt="VRF Wall-Mounted Indoor Unit" className="img-fluid" />
                <h5>Wall-Mounted Units</h5>
                <p className="small">Versatile and easy to install for individual zone comfort.</p>
              </div>
            </div>
            <div className="col-md-4 col-lg-3">
              <div className="system-component-card">
                <img src="/img/vrf-controller.png" alt="VRF Central Controller" className="img-fluid" />
                <h5>Centralized Controllers</h5>
                <p className="small">Smart controls for managing multiple indoor units and optimizing performance.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="cta" className="cta-section py-5 text-white text-center">
        <div className="container">
          <h2 className="display-4 fw-bold mb-3">Elevate Your Building's Climate with VRF!</h2>
          <p className="lead mb-4">Contact Airoaab Technologies for a specialized VRF/VRV system design and quote.</p>
          <Link to="/contact" className="btn btn-lg btn-warning animate__animated animate__pulse animate__infinite">Get a Free Consultation Today!</Link>
        </div>
      </section>
    </PageMain>
  );
}
