import { Link } from 'react-router';
import { formatPhone, phoneLink } from '../../config/site.js';
import { useSite } from '../../hooks/queries.js';
import { SocialIcons } from '../common/SocialIcons.jsx';

const LINKS = [
  ['/', 'Home'],
  ['/about', 'About Us'],
  ['/#services-overview', 'Services'],
  ['/#product-categories', 'Products'],
  ['/portfolio', 'Portfolio'],
  ['/blog', 'Blog'],
  ['/blueaab', 'BlueAab'],
  ['/contact', 'Contact Us'],
  ['/privacy-policy', 'Privacy Policy'],
];

export function Footer() {
  const { businessName, tagline, address, contactNumber, email } = useSite();
  return (
    <footer className="site-footer on-dark">
      <div className="container">
        <div className="row g-4">
          <div className="col-md-4">
            <h2>{businessName}</h2>
            {tagline && <p>{tagline}</p>}
            {address && <p>{address}</p>}
            {contactNumber && <p>Contact Number: <a href={phoneLink(contactNumber)}>{formatPhone(contactNumber)}</a></p>}
            {email && <p>Email: <a href={`mailto:${email}`}>{email}</a></p>}
          </div>
          <div className="col-md-4">
            <h2>Quick Links</h2>
            <ul className="list-unstyled mb-0">
              {LINKS.map(([to, text]) => (
                <li key={to}>
                  <Link to={to}>{text}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="col-md-4">
            <h2>Follow Us</h2>
            <SocialIcons />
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
