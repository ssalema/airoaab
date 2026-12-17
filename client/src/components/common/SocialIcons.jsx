import { whatsappLink } from '../../config/site.js';
import { useSite } from '../../hooks/queries.js';

/** Social links from the admin Settings. Only profiles that have a link are shown. */
export function SocialIcons({ size, color }) {
  const site = useSite();
  const links = [
    ['facebook-f', 'Facebook', site.facebook],
    ['instagram', 'Instagram', site.instagram],
    ['linkedin-in', 'LinkedIn', site.linkedin],
    ['twitter', 'X (Twitter)', site.twitter],
    ['whatsapp', 'WhatsApp', site.whatsapp && whatsappLink(site.whatsapp)],
  ].filter(([, , url]) => url);
  return (
    <div className="social-icons">
      {links.map(([icon, label, url]) => (
        <a key={icon} href={url} className={`${color} me-3`} target="_blank" rel="noopener noreferrer" aria-label={label}>
          <i className={`fab fa-${icon} ${size}`}></i>
        </a>
      ))}
    </div>
  );
}
