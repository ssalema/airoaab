import { Link } from 'react-router';
import { PageMain } from '../components/layout/PageMain.jsx';
import '../styles/pages/about.css';

export default function AboutPage() {
  return (
    <PageMain name="about">
      <section className="about-hero-banner text-center d-flex align-items-center justify-content-center">
        <div className="container">
          <h1 className="display-4 fw-bold animate__animated animate__fadeInDown">About Airoaab Technologies</h1>
          <p className="lead mt-3 animate__animated animate__fadeInUp">Your Partner in Health & Comfort through Advanced Cooling Solutions.</p>
        </div>
      </section>
      <section id="our-story" className="about-section">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <img src="/img/about-story.jpg" className="img-fluid about-image" alt="Airoaab Technologies Office/Team" />
            </div>
            <div className="col-lg-6">
              <h2 className="section-title text-start">Our Story & Commitment</h2>
              <p>Established with a vision to revolutionize the air conditioning and refrigeration industry, Airoaab Technologies has grown into a trusted name known for quality, reliability, and innovation.</p>
              <p>We believe that true comfort extends beyond just temperature control – it's about creating healthy, efficient, and sustainable environments for both homes and businesses. Our journey is marked by a relentless pursuit of excellence and a deep commitment to our clients' well-being.</p>
              <Link to="/contact" className="btn btn-primary mt-3">Talk to an Expert</Link>
            </div>
          </div>
        </div>
      </section>
      <section id="mvv" className="about-section bg-light-gray">
        <div className="container">
          <div className="row text-center g-4">
            <div className="col-md-4">
              <div className="value-card">
                <i className="fas fa-bullseye text-primary"></i>
                <h4 className="fw-bold">Our Mission</h4>
                <p>To deliver superior air conditioning and refrigeration solutions that enhance health, comfort, and operational efficiency for our customers.</p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="value-card">
                <i className="fas fa-eye text-success"></i>
                <h4 className="fw-bold">Our Vision</h4>
                <p>To be the leading innovator in sustainable cooling technologies, setting industry standards for performance and customer satisfaction.</p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="value-card">
                <i className="fas fa-hand-holding-heart text-primary"></i>
                <h4 className="fw-bold">Our Values</h4>
                <p>Integrity, Excellence, Customer Focus, Innovation, and Teamwork drive every aspect of our business.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="our-team" className="about-section">
        <div className="container text-center">
          <h2 className="section-title mb-5">Meet Our Experts</h2>
          <p className="lead mb-5">Our dedicated team of certified professionals is the backbone of Airoaab Technologies. With extensive experience and a passion for cooling solutions, we ensure every project is handled with precision and care.</p>
          <div className="row g-4 justify-content-center">
            <div className="col-md-4 col-lg-3">
              <div className="team-member-card">
                <img src="/img/team-member-1.jpg" alt="Team Member 1" />
                <h5>Naseem Khan</h5>
                <p>Founder & CEO</p>
                <a href="#" className="text-primary">
                  <i className="fab fa-linkedin fa-lg"></i>
                </a>
              </div>
            </div>
            <div className="col-md-4 col-lg-3">
              <div className="team-member-card">
                <img src="/img/team-member-2.jpg" alt="Team Member 2" />
                <h5>Abdullah</h5>
                <p>Manager-Sales</p>
                <a href="#" className="text-primary">
                  <i className="fab fa-linkedin fa-lg"></i>
                </a>
              </div>
            </div>
            <div className="col-md-4 col-lg-3">
              <div className="team-member-card">
                <img src="/img/team-member-3.jpg" alt="Team Member 3" />
                <h5>Zaid Shaikh</h5>
                <p>Manager-Service</p>
                <a href="#" className="text-primary">
                  <i className="fab fa-linkedin fa-lg"></i>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="why-choose-us-recap" className="py-5 bg-light-gray">
        <div className="container text-center">
          <h2 className="section-title mb-5">Our Strengths at a Glance</h2>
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
      <section id="cta" className="cta-section py-5 text-white text-center">
        <div className="container">
          <h2 className="display-4 fw-bold mb-3">Ready to Experience the Airoaab Difference?</h2>
          <p className="lead mb-4">Let's discuss your cooling needs. We're just a message away.</p>
          <Link to="/contact" className="btn btn-lg btn-warning animate__animated animate__pulse animate__infinite">Get a Free Consultation Today!</Link>
        </div>
      </section>
    </PageMain>
  );
}
