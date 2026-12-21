import { useState } from 'react';
import { LoadError } from '../components/common/LoadError.jsx';
import { Skeleton } from '../components/common/Skeleton.jsx';
import { PageMain } from '../components/layout/PageMain.jsx';
import { CtaSection } from '../components/sections/CtaSection.jsx';
import { FilterPills } from '../components/sections/FilterPills.jsx';
import { PageHero } from '../components/sections/PageHero.jsx';
import { PageSection } from '../components/sections/PageSection.jsx';
import { usePortfolio } from '../hooks/queries.js';
import { imageUrl } from '../lib/api.js';
import '../styles/pages/portfolio.css';

function Projects({ filter }) {
  const { data, isPending, isError, error, refetch } = usePortfolio();
  if (isError && !data) return <LoadError what="Projects" error={error} onRetry={refetch} />;
  if (isPending) {
    return (
      <div className="row g-4" aria-busy="true" aria-label="Loading projects">
        {Array.from({ length: 6 }, (_, i) => (
          <div className="col-md-6 col-lg-4" key={i}>
            <Skeleton height={300} />
          </div>
        ))}
      </div>
    );
  }
  const projects = filter ? data.projects.filter((p) => p.categories.includes(filter)) : data.projects;
  if (!projects.length) return <p className="lead text-muted text-center mb-0">No projects to show here yet.</p>;
  return (
    <div className="row g-4 justify-content-center">
      {projects.map((project) => (
        <div className="col-md-6 col-lg-4 animate__animated animate__fadeIn" key={`${filter}${project._id}`}>
          <div className="surface project-card">
            <img src={imageUrl(project.image.url, 800)} alt={project.imageAlt || project.title} loading="lazy" />
            <div className="project-card__text on-dark">
              <h3>{project.title}</h3>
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
  const options = [['', 'All Projects'], ...(data?.categories ?? []).map((name) => [name, name])];

  return (
    <PageMain name="portfolio">
      <PageHero title="Our Successful Projects" text="Showcasing Expertise in Every Installation." image="/img/pages/portfolio-hero.jpg" />
      <PageSection id="portfolio-grid" title="Discover Our Diverse Work">
        {options.length > 1 && <FilterPills label="Filter projects" options={options} value={filter} onChange={setFilter} />}
        <Projects filter={filter} />
      </PageSection>
      <CtaSection title="Inspired by Our Work?" text="Let's discuss how we can bring your project to life." label="Get a Free Consultation" />
    </PageMain>
  );
}
