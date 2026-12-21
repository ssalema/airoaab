/** Shown until the live settings load. */
export const SITE_DEFAULTS = {
  businessName: 'Airoaab Technologies',
  tagline: 'For Your Health & Comfort',
  email: 'info.airoaab@gmail.com',
  contactNumber: '9820122088',
  address: '302/A, Kohinoor Apartment, Station Road, Jogeshwari West, Mumbai, Maharashtra - 400102',
  whatsapp: '9820122088',
  mapEmbedUrl: '',
  instagram: '',
  twitter: '',
  facebook: '',
  linkedin: '',
  logo: '',
  favicon: '',
};

export const DEFAULT_LOGO = '/img/brand/logo.png';
export const DEFAULT_FAVICON = '/img/icons/favicon-96x96.png';

/** "9820122088" → "+91 98201 22088" */
export const formatPhone = (n) => (/^\d{10}$/.test(n) ? `+91 ${n.slice(0, 5)} ${n.slice(5)}` : n);
export const phoneLink = (n) => (/^\d{10}$/.test(n) ? `tel:+91${n}` : `tel:${n}`);
export const whatsappLink = (number, text) => `https://wa.me/91${number}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
