import { Link } from 'react-router';
import { PageMain } from '../components/layout/PageMain.jsx';
import { useCarousels } from '../hooks/useCarousels.js';

export default function HomePage() {
  useCarousels('heroCarousel', 'testimonialCarousel');

  return (
    <PageMain name="home">
      <section id="hero" className="hero-section d-flex align-items-center">
        <div id="heroCarousel" className="carousel slide carousel-fade" data-bs-ride="carousel">
          <div className="carousel-indicators">
            <button type="button" data-bs-target="#heroCarousel" data-bs-slide-to="0" className="active" aria-current="true" aria-label="Slide 1"></button>
            <button type="button" data-bs-target="#heroCarousel" data-bs-slide-to="1" aria-label="Slide 2"></button>
            <button type="button" data-bs-target="#heroCarousel" data-bs-slide-to="2" aria-label="Slide 3"></button>
          </div>
          <div className="carousel-inner">
            <div className="carousel-item active">
              <img src="/img/hero-slide-1.jpg" className="d-block w-100" alt="Modern AC in a clean home setting" />
              <div className="carousel-caption d-flex flex-column justify-content-center align-items-center h-100">
                <h1 className="display-3 fw-bold animate__animated animate__fadeInDown">Experience Unmatched Comfort with Airoaab Technologies</h1>
                <p className="lead animate__animated animate__fadeInUp">Expert Air Conditioning & Refrigeration Solutions.</p>
                <Link to="/contact" className="btn btn-lg btn-secondary mt-3 animate__animated animate__zoomIn">Learn More</Link>
              </div>
            </div>
            <div className="carousel-item">
              <img src="/img/hero-slide-2.jpg" className="d-block w-100" alt="Technician working on commercial refrigeration" />
              <div className="carousel-caption d-flex flex-column justify-content-center align-items-center h-100">
                <h1 className="display-3 fw-bold animate__animated animate__fadeInDown">Reliable Solutions for Your Business</h1>
                <p className="lead animate__animated animate__fadeInUp">Keeping Your Operations Running Smoothly.</p>
                <Link to="/contact" className="btn btn-lg btn-secondary mt-3 animate__animated animate__zoomIn">Get a Consultation</Link>
              </div>
            </div>
            <div className="carousel-item">
              <img src="/img/vrv-system-hero.jpg" className="d-block w-100" alt="Modern VRV system outdoor unit with cityscape in background" />
              <div className="carousel-caption d-flex flex-column justify-content-center align-items-center h-100">
                <h1 className="display-3 fw-bold animate__animated animate__fadeInDown">Advanced Climate Control with VRV Systems</h1>
                <p className="lead animate__animated animate__fadeInUp">Efficient and Flexible Solutions for Large-Scale Buildings.</p>
                <Link to="/vrf-systems" className="btn btn-lg btn-secondary mt-3 animate__animated animate__zoomIn">Explore VRV Solutions</Link>
              </div>
            </div>
          </div>
          <button className="carousel-control-prev" type="button" data-bs-target="#heroCarousel" data-bs-slide="prev"><span className="carousel-control-prev-icon" aria-hidden="true"></span> <span className="visually-hidden">Previous</span></button>
          <button className="carousel-control-next" type="button" data-bs-target="#heroCarousel" data-bs-slide="next"><span className="carousel-control-next-icon" aria-hidden="true"></span> <span className="visually-hidden">Next</span></button>
        </div>
      </section>
      <section id="why-choose-us" className="py-5 bg-light-gray">
        <div className="container text-center">
          <h2 className="section-title mb-5">Why Choose Us</h2>
          <div className="row g-4">
            <div className="col-md-3">
              <div className="icon-box p-4 rounded shadow-sm hover-grow">
                <i className="fas fa-tools fa-3x mb-3 text-primary"></i>
                <h5 className="fw-bold">Expertise</h5>
                <p>Years of industry experience delivering top-notch solutions.</p>
              </div>
            </div>
            <div className="col-md-3">
              <div className="icon-box p-4 rounded shadow-sm hover-grow">
                <i className="fas fa-shield-alt fa-3x mb-3 text-success"></i>
                <h5 className="fw-bold">Reliability</h5>
                <p>Trusted and certified technicians for dependable service.</p>
              </div>
            </div>
            <div className="col-md-3">
              <div className="icon-box p-4 rounded shadow-sm hover-grow">
                <i className="fas fa-handshake fa-3x mb-3 text-primary"></i>
                <h5 className="fw-bold">Customer Focus</h5>
                <p>Dedicated to your satisfaction and comfort.</p>
              </div>
            </div>
            <div className="col-md-3">
              <div className="icon-box p-4 rounded shadow-sm hover-grow">
                <i className="fas fa-lightbulb fa-3x mb-3 text-success"></i>
                <h5 className="fw-bold">Innovation</h5>
                <p>Utilizing cutting-edge technology and smart solutions.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="services-overview" className="py-5">
        <div className="container text-center">
          <h2 className="section-title mb-5">Our Professional Services</h2>
          <div className="row g-4">
            <div className="col-md-4">
              <div className="service-card card shadow-sm hover-shadow-lg">
                <img src="/img/ac-installation.jpg" className="card-img-top" alt="AC Installation" />
                <div className="card-body">
                  <h5 className="card-title fw-bold">Installation</h5>
                  <p className="card-text">Professional installation of all AC and refrigeration systems.</p>
                  <Link to="/installation" className="btn btn-outline-primary">Learn More</Link>
                </div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="service-card card shadow-sm hover-shadow-lg">
                <img src="/img/ac-maintenance.jpg" className="card-img-top" alt="AC Maintenance" />
                <div className="card-body">
                  <h5 className="card-title fw-bold">Maintenance</h5>
                  <p className="card-text">Regular maintenance to ensure optimal performance and longevity.</p>
                  <Link to="/maintenance" className="btn btn-outline-primary">Learn More</Link>
                </div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="service-card card shadow-sm hover-shadow-lg">
                <img src="/img/ac-repair.jpg" className="card-img-top" alt="AC Repair" />
                <div className="card-body">
                  <h5 className="card-title fw-bold">Repair</h5>
                  <p className="card-text">Fast and reliable repair services for all your cooling needs.</p>
                  <Link to="/repair" className="btn btn-outline-primary">Learn More</Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="product-categories" className="py-5 bg-light-gray">
        <div className="container text-center">
          <h2 className="section-title mb-5">Our Product Range</h2>
          <div className="row g-4">
            <div className="col-md-4 col-lg-3">
              <Link to="/split-ac" className="product-category-card d-block text-decoration-none text-dark hover-shadow-lg">
                <img src="/img/split-ac.jpg" className="img-fluid rounded-top" alt="Split AC" />
                <div className="card-body text-center bg-primary text-white rounded-bottom py-3">
                  <h5 className="mb-0 fw-bold">Split AC</h5>
                </div>
              </Link>
            </div>
            <div className="col-md-4 col-lg-3">
              <Link to="/commercial-ac" className="product-category-card d-block text-decoration-none text-dark hover-shadow-lg">
                <img src="/img/commercial-ac.jpg" className="img-fluid rounded-top" alt="Commercial AC" />
                <div className="card-body text-center bg-success text-white rounded-bottom py-3">
                  <h5 className="mb-0 fw-bold">Commercial AC</h5>
                </div>
              </Link>
            </div>
            <div className="col-md-4 col-lg-3">
              <Link to="/vrf-systems" className="product-category-card d-block text-decoration-none text-dark hover-shadow-lg">
                <img src="/img/vrv-systems.jpg" className="img-fluid rounded-top" alt="VRV Systems" />
                <div className="card-body text-center bg-primary text-white rounded-bottom py-3">
                  <h5 className="mb-0 fw-bold">VRV Systems</h5>
                </div>
              </Link>
            </div>
            <div className="col-md-4 col-lg-3">
              <Link to="/deep-freezers" className="product-category-card d-block text-decoration-none text-dark hover-shadow-lg">
                <img src="/img/deep-freezer.jpg" className="img-fluid rounded-top" alt="Deep Freezers" />
                <div className="card-body text-center bg-success text-white rounded-bottom py-3">
                  <h5 className="mb-0 fw-bold">Deep Freezers</h5>
                </div>
              </Link>
            </div>
            <div className="col-md-4 col-lg-3">
              <Link to="/cold-rooms" className="product-category-card d-block text-decoration-none text-dark hover-shadow-lg">
                <img src="/img/cold-room.jpg" className="img-fluid rounded-top" alt="Cold Rooms" />
                <div className="card-body text-center bg-primary text-white rounded-bottom py-3">
                  <h5 className="mb-0 fw-bold">Cold Rooms</h5>
                </div>
              </Link>
            </div>
            <div className="col-md-4 col-lg-3">
              <Link to="/water-coolers" className="product-category-card d-block text-decoration-none text-dark hover-shadow-lg">
                <img src="/img/water-cooler.jpg" className="img-fluid rounded-top" alt="Water Coolers" />
                <div className="card-body text-center bg-success text-white rounded-bottom py-3">
                  <h5 className="mb-0 fw-bold">Water Coolers</h5>
                </div>
              </Link>
            </div>
            <div className="col-md-4 col-lg-3">
              <Link to="/purifier" className="product-category-card d-block text-decoration-none text-dark hover-shadow-lg">
                <img src="/img/water-purifier.jpg" className="img-fluid rounded-top" alt="Water Purifiers" />
                <div className="card-body text-center bg-primary text-white rounded-bottom py-3">
                  <h5 className="mb-0 fw-bold">Water Purifiers</h5>
                </div>
              </Link>
            </div>
            <div className="col-md-4 col-lg-3">
              <Link to="/ice-machines" className="product-category-card d-block text-decoration-none text-dark hover-shadow-lg">
                <img src="/img/ice-machine.jpg" className="img-fluid rounded-top" alt="Ice Machines" />
                <div className="card-body text-center bg-success text-white rounded-bottom py-3">
                  <h5 className="mb-0 fw-bold">Ice Machines</h5>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>
      <section id="testimonials" className="py-5">
        <div className="container text-center">
          <h2 className="section-title mb-5">What Our Customers Say</h2>
          <div id="testimonialCarousel" className="carousel slide" data-bs-ride="carousel">
            <div className="carousel-inner">
              <div className="carousel-item active">
                <p className="lead fst-italic">"Airoaab Technologies delivered exceptional service. Our new AC system is perfect!"</p>
                <footer className="blockquote-footer mt-2 text-dark">John Doe, <cite title="Source Title">Homeowner</cite></footer>
              </div>
              <div className="carousel-item">
                <p className="lead fst-italic">"Reliable and efficient, they keep our commercial freezers running flawlessly."</p>
                <footer className="blockquote-footer mt-2 text-dark">Jane Smith, <cite title="Source Title">Restaurant Owner</cite></footer>
              </div>
            </div>
            <button className="carousel-control-prev" type="button" data-bs-target="#testimonialCarousel" data-bs-slide="prev"><span className="carousel-control-prev-icon" aria-hidden="true"></span> <span className="visually-hidden">Previous</span></button>
            <button className="carousel-control-next" type="button" data-bs-target="#testimonialCarousel" data-bs-slide="next"><span className="carousel-control-next-icon" aria-hidden="true"></span> <span className="visually-hidden">Next</span></button>
          </div>
        </div>
      </section>
      <section id="cta" className="cta-section py-5 text-white text-center">
        <div className="container">
          <h2 className="display-4 fw-bold mb-3">Ready to Enhance Your Comfort & Efficiency?</h2>
          <p className="lead mb-4">Contact us today for a free consultation and personalized solutions.</p>
          <Link to="/contact" className="btn btn-lg btn-warning animate__animated animate__pulse animate__infinite">Get a Free Consultation Today!</Link>
        </div>
      </section>
    </PageMain>
  );
}
