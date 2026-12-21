import { Link } from 'react-router';

/** Call-to-action band. `href` is for phone links; `children` replace the button. */
export function CtaSection({ id = 'cta', title, text, label, to = '/contact', href, icon, children }) {
  const content = (
    <>
      {icon && <i className={`fas ${icon} me-2`} aria-hidden="true"></i>}
      {label}
    </>
  );
  return (
    <section id={id} className="cta-section on-dark">
      <div className="container">
        <h2>{title}</h2>
        <p className="lead">{text}</p>
        {children ?? (href ? <a href={href} className="btn btn-lg btn-warning cta-pulse">{content}</a> : <Link to={to} className="btn btn-lg btn-warning cta-pulse">{content}</Link>)}
      </div>
    </section>
  );
}
