import { useEffect, useState } from 'react';
import { whatsappLink } from '../../config/site.js';
import { useSite } from '../../hooks/queries.js';

/** Appears after 2 seconds. Its label shows from 3 to 7 seconds, then on hover. */
export function WhatsAppButton() {
  const { whatsapp } = useSite();
  const [visible, setVisible] = useState(false);
  const [tooltip, setTooltip] = useState(false);

  useEffect(() => {
    const timers = [setTimeout(() => setVisible(true), 2000), setTimeout(() => setTooltip(true), 3000), setTimeout(() => setTooltip(false), 7000)];
    return () => timers.forEach(clearTimeout);
  }, []);

  if (!whatsapp) return null;
  return (
    <a
      href={whatsappLink(whatsapp)}
      className={`whatsapp-button${visible ? ' show' : ''}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      onMouseEnter={() => setTooltip(true)}
      onMouseLeave={() => setTooltip(false)}
      onFocus={() => setTooltip(true)}
      onBlur={() => setTooltip(false)}
    >
      <i className="fab fa-whatsapp" aria-hidden="true"></i>
      <span className={`whatsapp-tooltip${tooltip ? ' show' : ''}`}>Chat with us on WhatsApp</span>
    </a>
  );
}
