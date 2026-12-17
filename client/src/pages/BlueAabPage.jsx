import { ClipboardCheck, Wrench } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { PageMain } from '../components/layout/PageMain.jsx';
import { ProductGrid } from '../components/products/ProductGrid.jsx';
import { useProducts } from '../hooks/queries.js';
import '../styles/pages/blueaab.css';

const ACTIONS = [
  { to: '/blueaab/product-registration', label: 'Product Registration', text: 'Register your product warranty', Icon: ClipboardCheck },
  { to: '/blueaab/requests', label: 'Installation / Service Requests', text: 'For a registered product', Icon: Wrench },
];

export default function BlueAabPage() {
  const { data } = useProducts('blueaab');
  const [selected, setSelected] = useState('');
  // Only categories that have something to show.
  const categories = (data?.subCategories ?? []).filter((c) => data.products.some((p) => p.subCategory === c._id));
  const category = categories.find((c) => c._id === selected);

  return (
    <PageMain name="blueaab">
      <section className="blueaab-hero-banner text-center d-flex align-items-center justify-content-center">
        <div className="container">
          <h1 className="display-4 fw-bold animate__animated animate__fadeInDown">BlueAab</h1>
          <p className="lead mt-3 animate__animated animate__fadeInUp">Explore the BlueAab Range from Airoaab Technologies.</p>
        </div>
      </section>
      <section id="blueaab-products" className="product-section bg-light-gray">
        <div className="container text-center">
          <h2 className="section-title mb-5">Our BlueAab Products</h2>
          {categories.length > 0 && (
            <div className="category-filter">
              {[{ _id: '', name: 'All Products' }, ...categories].map(({ _id, name }) => (
                <button key={_id} type="button" className={`btn btn-outline-primary${(category?._id ?? '') === _id ? ' active' : ''}`} onClick={() => setSelected(_id)}>
                  {name}
                </button>
              ))}
            </div>
          )}
          {category?.description && <p className="lead mb-5">{category.description}</p>}
          <ProductGrid category="blueaab" filter={category && ((p) => p.subCategory === category._id)} empty="BlueAab products will be added here soon." />
        </div>
      </section>
      <section id="blueaab-support" className="cta-section py-5 text-white text-center">
        <div className="container">
          <h2 className="display-5 fw-bold mb-3">Already Own a BlueAab Product?</h2>
          <p className="lead mb-5">Register it, then request installation or service online.</p>
          <div className="row g-4 justify-content-center">
            {ACTIONS.map(({ to, label, text, Icon }) => (
              <div className="col-md-4" key={to}>
                <Link to={to} className="action-button">
                  <Icon size={40} aria-hidden="true" />
                  {label}
                  <small>{text}</small>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>
    </PageMain>
  );
}
