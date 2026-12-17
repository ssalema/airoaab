import { whatsappLink } from '../../config/site.js';
import { useSite } from '../../hooks/queries.js';

/** Social links from the admin Settings. Empty ones are hidden. */
export function SocialIcons() {
  const site = useSite();
  const links = [
    ['fa-facebook-f', 'Facebook', site.facebook],
    ['fa-instagram', 'Instagram', site.instagram],
    ['fa-linkedin-in', 'LinkedIn', site.linkedin],
    ['fa-twitter', 'X (Twitter)', site.twitter],
    ['fa-whatsapp', 'WhatsApp', site.whatsapp && whatsappLink(site.whatsapp)],
  ].filter(([, , url]) => url);
  return (
    <div className="social-icons">
      {links.map(([icon, label, url]) => (
        <a key={icon} href={url} target="_blank" rel="noopener noreferrer" aria-label={label}>
          <i className={`fab ${icon}`} aria-hidden="true"></i>
        </a>
      ))}
    </div>
  );
}
