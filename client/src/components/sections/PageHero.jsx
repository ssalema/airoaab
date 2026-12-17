import { Picture } from '../common/Picture.jsx';

/** Page title banner. `compact` is for reading and form pages. */
export function PageHero({ title, text, image, compact = false }) {
  return (
    <section className={`page-hero on-dark${compact ? ' page-hero--compact' : ''}`}>
      {image && <Picture src={image} className="page-hero__image" sizes="max(100vw, 50vh)" fetchPriority="high" />}
      <div className="container">
        <h1 className="animate__animated animate__fadeInDown">{title}</h1>
        {text && <p className="lead animate__animated animate__fadeInUp">{text}</p>}
      </div>
    </section>
  );
}
