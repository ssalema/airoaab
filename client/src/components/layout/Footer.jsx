import { Link } from 'react-router';
import { DEFAULT_LOGO, formatPhone, phoneLink } from '../../config/site.js';
import { useSite } from '../../hooks/queries.js';
import { imageUrl } from '../../lib/api.js';
import { Picture } from '../common/Picture.jsx';
import { SocialIcons } from '../common/SocialIcons.jsx';

const LINKS = [
  ['/', 'Home'],
  ['/about', 'About Us'],
  ['/#services-overview', 'Services'],
  ['/#product-categories', 'Products'],
  ['/portfolio', 'Portfolio'],
  ['/blog', 'Blog'],
  ['/blueaab', 'BlueAab'],
  ['/blueaab/warranty', 'Warranty'],
  ['/privacy-policy', 'Privacy Policy'],
];

export function Footer() {
  const { logo, businessName, address, contactNumber, email, mapEmbedUrl } = useSite();
  return (
    <footer className="site-footer on-dark">
      <div className="container">
        <div className="row g-4">
          <div className="col-md-6 col-lg-4">
            <Link to="/" className="footer-logo" aria-label={`${businessName} home`}>
              {/* The logo's dark text needs a light tile on the dark footer. */}
              <Picture src={logo ? imageUrl(logo, 400) : DEFAULT_LOGO} sizes="180px" alt={`${businessName} Logo`} className="img-fluid" />
            </Link>
            {address && <p>{address}</p>}
            {contactNumber && <p>Contact Number: <a href={phoneLink(contactNumber)}>{formatPhone(contactNumber)}</a></p>}
            {email && <p>Email: <a href={`mailto:${email}`}>{email}</a></p>}
            <h2 className="mt-4">Follow Us</h2>
            <SocialIcons />
          </div>
          <div className="col-md-6 col-lg-5">
            {mapEmbedUrl && (
              <>
                <h2>Find Us on the Map</h2>
                <iframe
                  src={mapEmbedUrl}
                  title={`${businessName} on Google Maps`}
                  className="footer-map"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                ></iframe>
              </>
            )}
          </div>
          <div className="col-md-12 col-lg-3">
            <h2>Quick Links</h2>
            <ul className="list-unstyled mb-0">
              {LINKS.map(([to, text]) => (
                <li key={to}>
                  <Link to={to}>{text}</Link>
                </li>
              ))}
            </ul>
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
