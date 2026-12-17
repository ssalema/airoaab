import { useCallback, useState } from 'react';
import { Link } from 'react-router';
import { useProducts } from '../../hooks/queries.js';
import { imageUrl } from '../../lib/api.js';
import { LoadError } from '../common/LoadError.jsx';
import { Skeleton } from '../common/Skeleton.jsx';
import { ProductModal } from './ProductModal.jsx';

/** Card style of each product page. `skeletons` is how many placeholders to show while loading. */
const STYLES = {
  'split-ac': { card: 'model-card', col: 'col-md-4 col-lg-3', row: 'row g-4', skeletons: 4, withButton: true },
  'commercial-ac': { card: 'system-type-card', skeletons: 5 },
  'water-coolers': { card: 'cooler-type-card', skeletons: 4 },
  'deep-freezers': { card: 'freezer-type-card', skeletons: 4 },
  'ice-machines': { card: 'ice-type-card', skeletons: 4 },
  purifier: { card: 'purifier-type-card', skeletons: 4 },
  blueaab: { card: 'model-card', col: 'col-md-4 col-lg-3', row: 'row g-4 justify-content-center', skeletons: 4, withButton: true },
};
const DEFAULTS = { col: 'col-md-6 col-lg-4', row: 'row g-4 justify-content-center' };

/** A product with a model number, specifications or several photographs opens a details window. */
const hasDetails = (p) => Boolean(p.modelNumber || p.specifications.length || p.images.length > 1);

function ModelCard({ product, card, onOpen }) {
  const { name, description, images, imageAlt } = product;
  return (
    <div className={card}>
      {images[0] && <img src={imageUrl(images[0].url, 600)} className="card-img-top" alt={imageAlt || name} loading="lazy" />}
      <div className="card-body">
        <h5 className="card-title">{name}</h5>
        <p className="card-text text-muted">{description}</p>
        {hasDetails(product) ? (
          <button type="button" className="btn btn-outline-primary mt-2" onClick={() => onOpen(product)}>
            View Details
          </button>
        ) : (
          <Link to="/contact" className="btn btn-outline-primary mt-2">
            Enquire Now
          </Link>
        )}
      </div>
    </div>
  );
}

function TypeCard({ product, card, onOpen, link }) {
  const { name, description, images, imageAlt, icon } = product;
  const content = (
    <div className={card}>
      {images[0] ? <img src={imageUrl(images[0].url, 600)} alt={imageAlt || name} className="img-fluid" loading="lazy" /> : icon && <i className={`fas ${icon}`}></i>}
      <h4 className="fw-bold">{name}</h4>
      <p>{description}</p>
    </div>
  );
  return hasDetails(product) && !link ? (
    <button type="button" className="card-button" onClick={() => onOpen(product)}>
      {content}
    </button>
  ) : (
    <Link to={link ?? '/contact'} className="text-decoration-none">
      {content}
    </Link>
  );
}

/**
 * Products of a category, managed in the admin panel. `filter` limits the list (BlueAab categories).
 * `linkOf` sends a product's card to another page instead of its details.
 */
export function ProductGrid({ category, filter, linkOf, empty = 'Products will be added here soon.' }) {
  const { data, isPending, isError, refetch } = useProducts(category);
  const [selected, setSelected] = useState(null);
  const close = useCallback(() => setSelected(null), []);
  const style = { ...DEFAULTS, ...STYLES[category] };
  const Card = style.withButton ? ModelCard : TypeCard;

  if (isError && !data) return <LoadError what="Products" onRetry={refetch} />;
  if (isPending) {
    return (
      <div className={style.row} aria-busy="true" aria-label="Loading products">
        {Array.from({ length: style.skeletons }, (_, i) => (
          <div className={style.col} key={i}>
            <div className={style.card}>
              <Skeleton height={180} />
              <Skeleton height={22} width="70%" className="mt-3" />
              <Skeleton height={14} width="90%" className="mt-3" />
              <Skeleton height={14} width="80%" className="mt-2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  const products = filter ? data.products.filter(filter) : data.products;
  if (!products.length) return <p className="lead text-muted py-4 mb-0">{empty}</p>;
  return (
    <>
      <div className={style.row}>
        {products.map((product) => (
          <div className={style.col} key={product._id}>
            <Card product={product} card={style.card} onOpen={setSelected} link={linkOf?.(product)} />
          </div>
        ))}
      </div>
      <ProductModal product={selected} onClose={close} />
    </>
  );
}
