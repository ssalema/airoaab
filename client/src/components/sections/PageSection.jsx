/** Page section. `tinted` adds a light blue background. */
export function PageSection({ id, title, text, tinted = false, children }) {
  return (
    <section id={id} className={`page-section${tinted ? ' bg-light-gray' : ''}`}>
      <div className="container">
        {title && (
          <div className="section-head">
            <h2 className="section-title">{title}</h2>
            {text && <p className="lead">{text}</p>}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}
