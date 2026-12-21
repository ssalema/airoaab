import { Link } from 'react-router';
import { Picture } from '../components/common/Picture.jsx';
import { PageMain } from '../components/layout/PageMain.jsx';
import { CardGrid } from '../components/sections/CardGrid.jsx';
import { CtaSection } from '../components/sections/CtaSection.jsx';
import { PageHero } from '../components/sections/PageHero.jsx';
import { PageSection } from '../components/sections/PageSection.jsx';
import { SplitSection } from '../components/sections/SplitSection.jsx';
import { Strengths } from '../components/sections/Strengths.jsx';
import { useSite } from '../hooks/queries.js';
import '../styles/pages/about.css';

const VALUES = [
  { icon: 'fa-bullseye', title: 'Our Mission', text: 'To deliver superior air conditioning and refrigeration solutions that enhance health, comfort, and operational efficiency for our customers.' },
  { icon: 'fa-eye', title: 'Our Vision', text: 'To be the leading innovator in sustainable cooling technologies, setting industry standards for performance and customer satisfaction.' },
  { icon: 'fa-hand-holding-heart', title: 'Our Values', text: 'Integrity, Excellence, Customer Focus, Innovation, and Teamwork drive every aspect of our business.' },
];
/** LinkedIn people search for a team member, used until their profile URL is filled in. */
const linkedinSearch = (name) => `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(`${name} Airoaab`)}`;

/** `linkedin`: the person's profile URL. Empty falls back to the company page from admin Settings, then a LinkedIn search. */
const TEAM = [
  { image: '/img/about/team-member-1.jpg', name: 'Naseem Khan', role: 'Founder & CEO', linkedin: '' },
  { image: '/img/about/team-member-2.jpg', name: 'Abdullah', role: 'Manager-Sales', linkedin: '' },
  { image: '/img/about/team-member-3.jpg', name: 'Zaid Shaikh', role: 'Manager-Service', linkedin: '' },
];

export default function AboutPage() {
  const { linkedin: companyLinkedin } = useSite();
  return (
    <PageMain name="about">
      <PageHero title="About Airoaab Technologies" text="Your Partner in Health & Comfort through Advanced Cooling Solutions." image="/img/about/about-story.jpg" />
      <SplitSection id="our-story" title="Our Story & Commitment" image="/img/about/about-banner.jpg" alt="Family enjoying a comfortable, air-conditioned home">
        <p>Established with a vision to revolutionise the air conditioning and refrigeration industry, Airoaab Technologies has grown into a trusted name known for quality, reliability, and innovation.</p>
        <p>We believe that true comfort extends beyond just temperature control – it's about creating healthy, efficient, and sustainable environments for both homes and businesses. Our journey is marked by a relentless pursuit of excellence and a deep commitment to our clients' well-being.</p>
        <Link to="/contact" className="btn btn-primary mt-3">Talk to an Expert</Link>
      </SplitSection>
      <PageSection id="mvv" title="What Drives Us" tinted>
        <CardGrid items={VALUES} accent />
      </PageSection>
      <PageSection id="our-team" title="Meet Our Experts" text="Our dedicated team of certified professionals is the backbone of Airoaab Technologies. With extensive experience and a passion for cooling solutions, we ensure every project is handled with precision and care.">
        <div className="row g-4 justify-content-center">
          {TEAM.map(({ image, name, role, linkedin }, index) => (
            <div className="col-md-6 col-lg-4" key={name}>
              <div className={`surface info-card info-card--accent${index % 2 ? ' info-card--green' : ''}`}>
                <Picture src={image} alt={name} className="team-photo" sizes="180px" loading="lazy" />
                <h3 className="info-card__title">{name}</h3>
                <p className="text-muted">{role}</p>
                <a href={linkedin || companyLinkedin || linkedinSearch(name)} className="team-linkedin" target="_blank" rel="noopener noreferrer" aria-label={`${name} on LinkedIn`}>
                  <i className="fab fa-linkedin" aria-hidden="true"></i>
                </a>
              </div>
            </div>
          ))}
        </div>
      </PageSection>
      <Strengths id="why-choose-us-recap" title="Our Strengths at a Glance" />
      <CtaSection title="Ready to Experience the Airoaab Difference?" text="Let's discuss your cooling needs. We're just a message away." label="Get a Free Consultation" />
    </PageMain>
  );
}
