import Carousel from 'bootstrap/js/dist/carousel.js';
import { useEffect } from 'react';
import { useTestimonials } from '../../hooks/queries.js';
import { PageSection } from './PageSection.jsx';

const ID = 'testimonialCarousel';
const INTERVAL_MS = 6000;

function TestimonialCarousel({ items }) {
  const many = items.length > 1;
  // Started here, once the quotes have loaded.
  useEffect(() => {
    if (!many) return undefined;
    const carousel = new Carousel(`#${ID}`, { ride: 'carousel', interval: INTERVAL_MS, pause: 'hover' });
    return () => carousel.dispose();
  }, [many]);

  return (
    <div id={ID} className={`testimonials carousel slide${many ? ' testimonials--many' : ''}`} aria-roledescription="carousel" aria-label="Customer testimonials">
      <div className="carousel-inner">
        {items.map(({ _id, name, role, quote }, i) => (
          <div className={`carousel-item${i ? '' : ' active'}`} key={_id} aria-roledescription="slide" aria-label={`${i + 1} of ${items.length}`}>
            <figure className="testimonial">
              <i className="fas fa-quote-left testimonial__mark" aria-hidden="true"></i>
              <blockquote className="testimonial__quote">
                <p>&ldquo;{quote}&rdquo;</p>
              </blockquote>
              <figcaption className="testimonial__author">
                &mdash; {name}
                {role && <>, <cite>{role}</cite></>}
              </figcaption>
            </figure>
          </div>
        ))}
      </div>
      {many && (
        <>
          <button className="carousel-control-prev testimonials__control" type="button" data-bs-target={`#${ID}`} data-bs-slide="prev">
            <i className="fas fa-chevron-left" aria-hidden="true"></i>
            <span className="visually-hidden">Previous testimonial</span>
          </button>
          <button className="carousel-control-next testimonials__control" type="button" data-bs-target={`#${ID}`} data-bs-slide="next">
            <i className="fas fa-chevron-right" aria-hidden="true"></i>
            <span className="visually-hidden">Next testimonial</span>
          </button>
        </>
      )}
    </div>
  );
}

/** "What Our Customers Say". Quotes are managed in the admin panel; hidden when there are none. */
export function Testimonials({ id = 'testimonials', title = 'What Our Customers Say', tinted = false }) {
  const { data } = useTestimonials();
  if (!data?.length) return null;
  return (
    <PageSection id={id} title={title} tinted={tinted}>
      {/* A new set of quotes restarts the carousel. */}
      <TestimonialCarousel key={data.map((t) => t._id).join()} items={data} />
    </PageSection>
  );
}
