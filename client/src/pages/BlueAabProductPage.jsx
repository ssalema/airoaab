import { Link, useParams } from 'react-router';
import { LoadError } from '../components/common/LoadError.jsx';
import { Skeleton } from '../components/common/Skeleton.jsx';
import { PageMain } from '../components/layout/PageMain.jsx';
import { ProductDetails } from '../components/products/ProductDetails.jsx';
import { PageHero } from '../components/sections/PageHero.jsx';
import { PageSection } from '../components/sections/PageSection.jsx';
import { BLUEAAB_ACTIONS, blueAabProductPath } from '../config/blueaab.js';
import { SITE_NAME } from '../config/routes.js';
import { useBlueAabProduct } from '../hooks/queries.js';
import { SITE_URL } from '../hooks/useSeo.js';
import { imageUrl } from '../lib/api.js';
import NotFoundPage from './NotFoundPage.jsx';

const shorten = (text, max = 155) => (text.length > max ? `${text.slice(0, max - 3).replace(/\s+\S*$/, '')}…` : text);

/** Set in the admin panel; left blank, the product's name and description. */
function productSeo(p) {
  const images = p.images.map((image) => new URL(imageUrl(image.url, 1200), window.location.origin).href);
  const description = p.seo.description || shorten(p.description.replace(/\s+/g, ' ').trim()) || `${p.name} from the BlueAab range by ${SITE_NAME}.`;
  return {
    title: p.seo.title || `${p.name} | ${SITE_NAME}`,
    description,
    image: images[0],
    schema: {
      '@type': 'Product',
      name: p.name,
      description,
      image: images.length ? images : undefined,
      model: p.modelNumber || undefined,
      category: p.subCategory || undefined,
      brand: { '@type': 'Brand', name: 'BlueAab' },
      url: `${SITE_URL}${blueAabProductPath(p.slug)}`,
      additionalProperty: p.specifications.map(({ label, value }) => ({ '@type': 'PropertyValue', name: label, value })),
    },
  };
}

export default function BlueAabProductPage() {
  const { slug } = useParams();
  const { data: product, isPending, error, refetch } = useBlueAabProduct(slug);

  if (error?.status === 404 || error?.status === 400) return <NotFoundPage />;
  return (
    <PageMain name="blueaab" seo={product && productSeo(product)}>
      <PageHero title={product?.name ?? 'BlueAab'} text={product?.subCategory || undefined} image="/img/products/water-cooler-hero.jpg" compact />
      <PageSection tinted>
        {/* Same layout as a blog article: content card, then the way back inside it. */}
        <div className="surface surface--padded">
          {product ? (
            <>
              <ProductDetails product={product} actions={BLUEAAB_ACTIONS} showName={false} />
              <Link to="/blueaab" className="btn btn-outline-primary mt-4">
                <i className="fas fa-arrow-left me-2" aria-hidden="true"></i> All BlueAab Products
              </Link>
            </>
          ) : isPending ? (
            <div className="row g-4" aria-busy="true" aria-label="Loading product">
              <div className="col-md-6"><Skeleton height={320} /></div>
              <div className="col-md-6">
                <Skeleton height={18} width="40%" />
                <Skeleton height={120} className="mt-3" />
                <Skeleton height={160} className="mt-3" />
              </div>
            </div>
          ) : (
            <LoadError what="This product" error={error} onRetry={refetch} />
          )}
        </div>
      </PageSection>
    </PageMain>
  );
}
