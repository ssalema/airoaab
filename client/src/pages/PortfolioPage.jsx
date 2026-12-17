import { useState } from 'react';
import { Link } from 'react-router';
import { LoadError } from '../components/common/LoadError.jsx';
import { Skeleton } from '../components/common/Skeleton.jsx';
import { PageMain } from '../components/layout/PageMain.jsx';
import { usePortfolio } from '../hooks/queries.js';
import { imageUrl } from '../lib/api.js';
import '../styles/pages/portfolio.css';

function Projects({ filter }) {
  const { data, isPending, isError, refetch } = usePortfolio();
  if (isError && !data) return <LoadError what="Projects" onRetry={refetch} />;
  if (isPending) {
    return (
      <div className="row g-4" aria-busy="true">
        {Array.from({ length: 6 }, (_, i) => (
          <div className="col-md-6 col-lg-4" key={i}>
            <Skeleton height={280} />
          </div>
        ))}
      </div>
    );
  }
  const projects = filter ? data.projects.filter((p) => p.categories.includes(filter)) : data.projects;
  if (!projects.length) return <p className="lead text-muted">No projects to show here yet.</p>;
  return (
    <div className="row g-4 portfolio-container">
      {projects.map((project) => (
        <div className="col-md-6 col-lg-4 portfolio-item animate__animated animate__fadeIn" key={`${filter}${project._id}`}>
          <div className="portfolio-item-card">
            <img src={imageUrl(project.image.url, 800)} alt={project.imageAlt || project.title} className="img-fluid" loading="lazy" />
            <div className="portfolio-info">
              <h4>{project.title}</h4>
              <p>{project.description}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function PortfolioPage() {
  const { data } = usePortfolio();
  const [filter, setFilter] = useState('');

  return (
    <PageMain name="portfolio">
      <section className="portfolio-hero-banner text-center d-flex align-items-center justify-content-center">
        <div className="container">
          <h1 className="display-4 fw-bold animate__animated animate__fadeInDown">Our Successful Projects</h1>
          <p className="lead mt-3 animate__animated animate__fadeInUp">Showcasing Expertise in Every Installation.</p>
        </div>
      </section>
      <section id="portfolio-grid" className="portfolio-section">
        <div className="container text-center">
          <h2 className="section-title mb-5">Discover Our Diverse Work</h2>
          <div className="portfolio-filter mb-5">
            {['', ...(data?.categories ?? [])].map((name) => (
              <button key={name} type="button" className={`btn btn-outline-primary${filter === name ? ' active' : ''}`} aria-pressed={filter === name} onClick={() => setFilter(name)}>
                {name || 'All Projects'}
              </button>
            ))}
          </div>
          <Projects filter={filter} />
        </div>
      </section>
      <section id="cta" className="cta-section py-5 text-white text-center">
        <div className="container">
          <h2 className="display-4 fw-bold mb-3">Inspired by Our Work?</h2>
          <p className="lead mb-4">Let's discuss how we can bring your project to life!</p>
          <Link to="/contact" className="btn btn-lg btn-warning animate__animated animate__pulse animate__infinite">Get a Free Consultation Today!</Link>
        </div>
      </section>
    </PageMain>
  );
}
