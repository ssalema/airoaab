import { useState } from 'react';
import { PageMain } from '../components/layout/PageMain.jsx';
import { ProductGrid } from '../components/products/ProductGrid.jsx';
import { InfoCard } from '../components/sections/CardGrid.jsx';
import { CtaSection } from '../components/sections/CtaSection.jsx';
import { FilterPills } from '../components/sections/FilterPills.jsx';
import { PageHero } from '../components/sections/PageHero.jsx';
import { PageSection } from '../components/sections/PageSection.jsx';
import { useProducts } from '../hooks/queries.js';
import { BLUEAAB_ACTIONS as ACTIONS, blueAabProductPath } from '../config/blueaab.js';
import { findRoute } from '../config/routes.js';

/** Banner text, also the page's search engine fallback. */
const HERO = findRoute('/blueaab');

/** Each product has its own page. */
const linkOf = (p) => p.slug && { to: blueAabProductPath(p.slug), label: 'View Details' };

export default function BlueAabPage() {
  const { data } = useProducts('blueaab');
  const [selected, setSelected] = useState('');
  // Hide empty categories.
  const categories = (data?.subCategories ?? []).filter((c) => data.products.some((p) => p.subCategory === c._id));
  const category = categories.find((c) => c._id === selected);
  const options = [['', 'All Products'], ...categories.map(({ _id, name }) => [_id, name])];

  return (
    <PageMain name="blueaab">
      <PageHero title={HERO.heading} text={HERO.text} image="/img/products/water-cooler-hero.jpg" />
      <PageSection id="blueaab-products" title="Our BlueAab Products" tinted>
        {categories.length > 0 && <FilterPills label="Filter products" options={options} value={category?._id ?? ''} onChange={setSelected} />}
        {category?.description && <p className="lead text-center mb-5">{category.description}</p>}
        <ProductGrid category="blueaab" filter={category && ((p) => p.subCategory === category._id)} linkOf={linkOf} actions={ACTIONS} empty="BlueAab products will be added here soon." />
      </PageSection>
      <CtaSection id="blueaab-support" title="Already Own a BlueAab Product?" text="Register it, then request installation or service online.">
        <div className="row g-4 justify-content-center mt-2">
          {ACTIONS.map((action) => (
            <div className="col-md-6 col-lg-4" key={action.to}>
              <InfoCard {...action} />
            </div>
          ))}
        </div>
      </CtaSection>
    </PageMain>
  );
}
