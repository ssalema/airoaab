import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { hasIcon } from 'virtual:icons';
import { Link } from 'react-router';
import { useProducts } from '../../hooks/queries.js';
import { imageUrl } from '../../lib/api.js';
import { LoadError } from '../common/LoadError.jsx';
import { Skeleton } from '../common/Skeleton.jsx';
import { cardColumn, InfoCard } from '../sections/CardGrid.jsx';

/** Downloaded only when a visitor is about to open a product. */
const loadModal = () => import('./ProductModal.jsx').then((m) => ({ default: m.ProductModal }));
const ProductModal = lazy(loadModal);

const SKELETONS = 4;

/** Product cards keep one width on every page, whatever the count: a short last row is centred. */
const COLUMN = cardColumn(4);

/** Only products with more to show open the details window. */
const hasDetails = (p) => Boolean(p.modelNumber || p.specifications.length || p.images.length > 1);

function ProductCard({ product, onOpen, link }) {
  const { name, description, images, icon } = product;
  const button = 'btn btn-outline-primary';
  // Load the full icon set if a product uses an icon the website does not have.
  useEffect(() => {
    if (!images[0] && icon && !hasIcon(icon)) import('@fortawesome/fontawesome-free/css/all.css');
  }, [images, icon]);
  return (
    <InfoCard icon={icon} image={images[0] && imageUrl(images[0].url, 600)} alt={name} title={name} text={description}>
      {link ? (
        <Link to={link.to} className={button}>{link.label}</Link>
      ) : hasDetails(product) ? (
        <button type="button" className={button} onPointerEnter={preload} onFocus={preload} onClick={() => onOpen(product)} aria-label={`View details of ${name}`}>View Details</button>
      ) : (
        <Link to="/contact" className={button} aria-label={`Enquire about ${name}`}>Enquire Now</Link>
      )}
    </InfoCard>
  );
}

/** Ignore errors: they show when the window opens. */
const preload = () => loadModal().catch(() => {});

/**
 * Products of a category. `filter` limits the list.
 * `linkOf` links a card to a page ({ to, label }) instead of its details.
 * `actions` add buttons to the details window ({ to, title, icon }).
 */
export function ProductGrid({ category, filter, linkOf, actions, empty = 'Products will be added here soon.' }) {
  const { data, isPending, isError, error, refetch } = useProducts(category);
  const [selected, setSelected] = useState(null);
  const [opened, setOpened] = useState(false);
  const [failed, setFailed] = useState(false);
  const close = useCallback(() => setSelected(null), []);
  const open = async (product) => {
    try {
      await loadModal();
      setFailed(false);
      setOpened(true);
      setSelected(product);
    } catch {
      setFailed(true);
    }
  };

  if (isError && !data) return <LoadError what="Products" error={error} onRetry={refetch} />;
  if (isPending) {
    return (
      <div className="row g-4 justify-content-center" aria-busy="true" aria-label="Loading products">
        {Array.from({ length: SKELETONS }, (_, i) => (
          <div className={COLUMN} key={i}>
            <div className="surface info-card">
              <Skeleton height={160} />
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
  if (!products.length) return <p className="lead text-muted text-center mb-0">{empty}</p>;
  return (
    <>
      <div className="row g-4 justify-content-center">
        {products.map((product) => (
          <div className={COLUMN} key={product._id}>
            <ProductCard product={product} onOpen={open} link={linkOf?.(product)} />
          </div>
        ))}
      </div>
      {failed && <p className="text-danger text-center mt-4 mb-0" role="alert">The details could not be loaded. Please check your connection and try again.</p>}
      {opened && (
        <Suspense fallback={null}>
          <ProductModal product={selected} onClose={close} actions={actions} />
        </Suspense>
      )}
    </>
  );
}
