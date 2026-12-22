import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Picture } from '../components/common/Picture.jsx';
import { PageMain } from '../components/layout/PageMain.jsx';
import { CARD_SIZES, cardColumn } from '../components/sections/CardGrid.jsx';
import { CtaSection } from '../components/sections/CtaSection.jsx';
import { PageSection } from '../components/sections/PageSection.jsx';
import { Strengths } from '../components/sections/Strengths.jsx';
import { Testimonials } from '../components/sections/Testimonials.jsx';
import { useCarousels } from '../hooks/useCarousels.js';

const SLIDES = [
  { image: '/img/home/hero-slide-1.jpg', alt: 'Modern AC in a clean home setting', title: 'Experience Unmatched Comfort with Airoaab Technologies', text: 'Expert Air Conditioning & Refrigeration Solutions.', to: '/contact', label: 'Get a Free Quote' },
  { image: '/img/home/hero-slide-3-desktop.jpg', mobileImage: '/img/home/hero-slide-3-mobile.jpg', alt: 'BlueAab water purifier range', title: 'Pure, Safe Water with BlueAab', text: 'Explore the BlueAab Range from Airoaab Technologies.', to: '/blueaab', label: 'Explore BlueAab Products' },
  { image: '/img/home/hero-slide-2.jpg', alt: 'Technician working on commercial refrigeration', title: 'Reliable Solutions for Your Business', text: 'Keeping Your Operations Running Smoothly.', to: '/contact', label: 'Get a Free Consultation' },
  { image: '/img/home/vrv-system-hero.jpg', alt: 'Modern VRV system outdoor unit with cityscape in background', title: 'Advanced Climate Control with VRV Systems', text: 'Efficient and Flexible Solutions for Large-Scale Buildings.', to: '/vrf-systems', label: 'Explore VRV Systems' },
];
const SERVICES = [
  { to: '/installation', image: '/img/home/ac-installation.jpg', title: 'Installation', text: 'Professional installation of all AC and refrigeration systems.' },
  { to: '/maintenance', image: '/img/home/ac-maintenance.jpg', title: 'Maintenance', text: 'Regular maintenance to ensure optimal performance and longevity.' },
  { to: '/repair', image: '/img/home/ac-repair.jpg', title: 'Repair', text: 'Fast and reliable repair services for all your cooling needs.' },
];
const PRODUCTS = [
  { to: '/split-ac', image: '/img/home/split-ac.jpg', title: 'Split AC' },
  { to: '/commercial-ac', image: '/img/home/commercial-ac.jpg', title: 'Commercial AC' },
  { to: '/vrf-systems', image: '/img/home/vrv-systems.jpg', title: 'VRV Systems' },
  { to: '/water-coolers', image: '/img/products/water-cooler-hero.jpg', title: 'Water Coolers' },
  { to: '/deep-freezers', image: '/img/home/deep-freezer.jpg', title: 'Deep Freezers' },
  { to: '/cold-rooms', image: '/img/home/cold-room.jpg', title: 'Cold Rooms' },
  { to: '/ice-machines', image: '/img/home/ice-machine.jpg', title: 'Ice Machines' },
  { to: '/purifier', image: '/img/home/water-purifier.jpg', title: 'Purifier' },
];

function Hero() {
  useCarousels('heroCarousel');
  // Load the other slides after the first one.
  const [loadAll, setLoadAll] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setLoadAll(true), 1500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <section id="heroCarousel" className="hero-carousel on-dark carousel slide carousel-fade" data-bs-ride="carousel" aria-label="Highlights">
      <div className="carousel-indicators">
        {SLIDES.map((slide, i) => (
          <button key={slide.image} type="button" data-bs-target="#heroCarousel" data-bs-slide-to={i} className={i ? undefined : 'active'} aria-current={i ? undefined : 'true'} aria-label={`Slide ${i + 1}`}></button>
        ))}
      </div>
      <div className="carousel-inner">
        {SLIDES.map(({ image, mobileImage, alt, title, text, to, label }, i) => {
          // Only one h1 per page.
          const Title = i ? 'h2' : 'h1';
          return (
            <div className={`carousel-item${i ? '' : ' active'}`} key={image}>
              <Picture src={image} mobileSrc={mobileImage} alt={alt} sizes="max(100vw, 80vh)" loading={i && !loadAll ? 'lazy' : 'eager'} fetchPriority={i ? 'low' : 'high'} />
              <div className="carousel-caption">
                <Title className="hero-title animate__animated animate__fadeInDown">{title}</Title>
                <p className="lead animate__animated animate__fadeInUp">{text}</p>
                <Link to={to} className="btn btn-lg btn-primary">{label}</Link>
              </div>
            </div>
          );
        })}
      </div>
      <button className="carousel-control-prev" type="button" data-bs-target="#heroCarousel" data-bs-slide="prev"><span className="carousel-control-prev-icon" aria-hidden="true"></span> <span className="visually-hidden">Previous</span></button>
      <button className="carousel-control-next" type="button" data-bs-target="#heroCarousel" data-bs-slide="next"><span className="carousel-control-next-icon" aria-hidden="true"></span> <span className="visually-hidden">Next</span></button>
    </section>
  );
}

export default function HomePage() {
  return (
    <PageMain name="home">
      <Hero />
      <Strengths id="why-choose-us" title="Why Choose Us" />
      <PageSection id="services-overview" title="Our Professional Services">
        <div className="row g-4 justify-content-center">
          {SERVICES.map(({ to, image, title, text }) => (
            <div className={cardColumn(SERVICES.length)} key={to}>
              <div className="surface media-card">
                <Picture src={image} className="media-card__image" alt={`AC ${title}`} sizes={CARD_SIZES} loading="lazy" />
                <div className="media-card__body">
                  <h3 className="media-card__title">{title}</h3>
                  <p>{text}</p>
                  <Link to={to} className="btn btn-outline-primary" aria-label={`Learn more about ${title}`}>Learn More</Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </PageSection>
      <PageSection id="product-categories" title="Our Product Range" tinted>
        <div className="row g-4 justify-content-center">
          {PRODUCTS.map(({ to, image, title }, index) => (
            <div className={cardColumn(PRODUCTS.length)} key={to}>
              <Link to={to} className="surface surface--link media-card">
                <Picture src={image} className="media-card__image" sizes={CARD_SIZES} loading="lazy" />
                <h3 className={`media-card__label on-dark${index % 2 ? ' media-card__label--green' : ''}`}>{title}</h3>
              </Link>
            </div>
          ))}
        </div>
      </PageSection>
      <Testimonials />
      <CtaSection title="Ready to Enhance Your Comfort & Efficiency?" text="Contact us today for a free consultation and personalised solutions." label="Get a Free Consultation Today!" />
    </PageMain>
  );
}
