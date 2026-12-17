import { Picture } from '../common/Picture.jsx';
import { PageSection } from './PageSection.jsx';

/** Picture beside text. `reverse` puts the picture on the right. */
export function SplitSection({ id, title, image, alt, reverse = false, tinted, children }) {
  return (
    <PageSection id={id} tinted={tinted}>
      <div className="row align-items-center g-5">
        <div className={`col-lg-6${reverse ? ' order-lg-2' : ''}`}>
          <Picture src={image} className="content-image" alt={alt} sizes="(min-width: 992px) 50vw, 100vw" loading="lazy" />
        </div>
        <div className={`col-lg-6${reverse ? ' order-lg-1' : ''}`}>
          <h2 className="section-title">{title}</h2>
          {children}
        </div>
      </div>
    </PageSection>
  );
}
