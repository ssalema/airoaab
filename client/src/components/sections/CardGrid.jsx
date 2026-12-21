import { Link } from 'react-router';
import { Picture } from '../common/Picture.jsx';

/** Four cards per row when they fill it, otherwise three. */
export const cardColumn = (count) => (count % 4 === 0 ? 'col-md-6 col-lg-3' : 'col-md-6 col-lg-4');

/** Picture width in those columns. */
export const CARD_SIZES = '(min-width: 992px) 33vw, (min-width: 768px) 50vw, 100vw';

/** Card with an icon or picture, title and text. `to` makes the whole card a link. */
export function InfoCard({ icon, image, alt, number, title, text, to, className = '', children }) {
  const content = (
    <>
      {number && <span className="info-card__number">{number}</span>}
      {image ? <Picture src={image} alt={alt} className="info-card__image" sizes={CARD_SIZES} loading="lazy" /> : icon && <i className={`fas ${icon} info-card__icon`} aria-hidden="true"></i>}
      <h3 className="info-card__title">{title}</h3>
      {text && <p>{text}</p>}
      {children}
    </>
  );
  const style = `surface info-card ${className}`.trim();
  return to ? <Link to={to} className={`${style} surface--link`}>{content}</Link> : <div className={style}>{content}</div>;
}

/** `accent` alternates the cards between brand blue and green. */
export function CardGrid({ items, accent = false }) {
  return (
    <div className="row g-4 justify-content-center">
      {items.map((item, index) => (
        <div className={cardColumn(items.length)} key={item.title}>
          <InfoCard {...item} className={accent ? `info-card--accent${index % 2 ? ' info-card--green' : ''}` : item.className} />
        </div>
      ))}
    </div>
  );
}
