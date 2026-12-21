import 'bootstrap/js/dist/dropdown.js';
import Collapse from 'bootstrap/js/dist/collapse.js';
import { useEffect, useRef } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { DEFAULT_LOGO } from '../../config/site.js';
import { useSite } from '../../hooks/queries.js';
import { imageUrl } from '../../lib/api.js';
import { Picture } from '../common/Picture.jsx';

const SERVICES = [['/installation', 'Installation'], ['/maintenance', 'Maintenance'], ['/repair', 'Repair']];
const PRODUCTS = [
  ['/split-ac', 'Split AC'],
  ['/commercial-ac', 'Commercial AC'],
  ['/vrf-systems', 'VRV Systems'],
  ['/water-coolers', 'Water Coolers'],
  ['/deep-freezers', 'Deep Freezers'],
  ['/cold-rooms', 'Cold Rooms'],
  ['/ice-machines', 'Ice Machines'],
  ['/purifier', 'Purifier'],
];

const Item = ({ to, children }) => (
  <li className="nav-item">
    <NavLink className="nav-link" to={to}>
      {children}
    </NavLink>
  </li>
);

function Dropdown({ id, label, items }) {
  const { pathname } = useLocation();
  const active = items.some(([to]) => to === pathname);
  return (
    <li className="nav-item dropdown">
      <a className={`nav-link dropdown-toggle${active ? ' active' : ''}`} href="#" id={id} role="button" data-bs-toggle="dropdown" aria-expanded="false" onClick={(e) => e.preventDefault()}>
        {label}
      </a>
      <ul className="dropdown-menu" aria-labelledby={id}>
        {items.map(([to, text]) => (
          <li key={to}>
            <NavLink className="dropdown-item" to={to}>
              {text}
            </NavLink>
          </li>
        ))}
      </ul>
    </li>
  );
}

export function Header() {
  const { logo, businessName } = useSite();
  const { pathname } = useLocation();
  const menu = useRef(null);

  // Close the mobile menu when a page opens.
  useEffect(() => {
    if (menu.current?.classList.contains('show')) Collapse.getOrCreateInstance(menu.current, { toggle: false }).hide();
  }, [pathname]);

  return (
    <header className="site-header fixed-top">
      <nav className="navbar navbar-expand-lg navbar-light py-0">
        <div className="container">
          <Link className="navbar-brand" to="/">
            <Picture src={logo ? imageUrl(logo, 400) : DEFAULT_LOGO} sizes="192px" alt={`${businessName} Logo`} className="img-fluid logo" />
          </Link>
          <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav" aria-controls="navbarNav" aria-expanded="false" aria-label="Toggle navigation">
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="collapse navbar-collapse justify-content-end" id="navbarNav" ref={menu}>
            <ul className="navbar-nav me-auto mb-2 mb-lg-0">
              <Item to="/">Home</Item>
              <Item to="/about">About Us</Item>
              <Dropdown id="servicesDropdown" label="Services" items={SERVICES} />
              <Dropdown id="productsDropdown" label="Products" items={PRODUCTS} />
              <Item to="/portfolio">Portfolio</Item>
              <Item to="/blog">Blog</Item>
              <Item to="/contact">Contact Us</Item>
            </ul>
            <NavLink to="/blueaab" className="blueaab-link ms-lg-3">
              <Picture src="/img/brand/blueaab-logo.png" sizes="134px" alt="BlueAab" />
            </NavLink>
            <Link to="/contact" className="btn btn-primary ms-lg-3">
              Get a Free Quote
            </Link>
          </div>
        </div>
      </nav>
    </header>
  );
}
