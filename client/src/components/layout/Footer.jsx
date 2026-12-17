import { Link } from 'react-router';
import { formatPhone } from '../../config/site.js';
import { useSite } from '../../hooks/queries.js';
import { SocialIcons } from '../common/SocialIcons.jsx';

const LINKS = [
  ['/', 'Home'],
  ['/about', 'About Us'],
  ['/#services-overview', 'Services'],
  ['/#product-categories', 'Products'],
  ['/contact', 'Contact Us'],
  ['/privacy-policy', 'Privacy Policy'],
];

export function Footer() {
  const { businessName, tagline, address, contactNumber, email } = useSite();
  return (
    <footer className="bg-dark text-white py-5">
      <div className="container">
        <div className="row">
          <div className="col-md-4 mb-4 mb-md-0">
            <h5 className="fw-bold mb-3">{businessName}</h5>
            {tagline && <p>{tagline}</p>}
            {address && <p>{address}</p>}
            {contactNumber && <p>Phone: {formatPhone(contactNumber)}</p>}
            {email && <p>Email: {email}</p>}
          </div>
          <div className="col-md-4 mb-4 mb-md-0">
            <h5 className="fw-bold mb-3">Quick Links</h5>
            <ul className="list-unstyled">
              {LINKS.map(([to, text]) => (
                <li key={to}>
                  <Link to={to} className="text-white text-decoration-none">
                    {text}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="col-md-4">
            <h5 className="fw-bold mb-3">Follow Us</h5>
            <SocialIcons size="fa-lg" color="text-white" />
          </div>
        </div>
        <div className="text-center mt-4 pt-3 border-top border-secondary">
          <p className="mb-0">
            &copy; {new Date().getFullYear()} {businessName}. All Rights Reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
