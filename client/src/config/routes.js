/**
 * Search-engine details of every page. Used in the browser (hooks/useSeo.js) and at build time, when
 * each page gets its own HTML file, sitemap.xml and robots.txt (seo/seoPlugin.js).
 *
 * title: up to about 60 characters. description: up to about 155. image: shown in link previews.
 */
export const SITE_NAME = 'Airoaab Technologies';
const brand = (text) => `${text} | ${SITE_NAME}`;

export const ROUTES = [
  {
    path: '/',
    name: 'Home',
    title: 'AC & Refrigeration Services in Mumbai | Airoaab Technologies',
    description: 'Air conditioning and refrigeration sales, installation, maintenance and repair in Mumbai. Split AC, VRV, cold rooms, deep freezers and water coolers.',
    image: '/img/hero-slide-1.jpg',
  },
  {
    path: '/about',
    name: 'About Us',
    title: brand('About Us'),
    description: 'Meet Airoaab Technologies, air conditioning and refrigeration specialists based in Jogeshwari West, Mumbai, serving homes and businesses.',
    image: '/img/about-banner.jpg',
  },
  {
    path: '/installation',
    name: 'Installation',
    service: 'Air conditioning and refrigeration installation',
    title: brand('AC Installation Services in Mumbai'),
    description: 'Professional installation of split AC, commercial AC, VRV systems, cold rooms and refrigeration equipment for homes and businesses in Mumbai.',
    image: '/img/installation-banner.jpg',
  },
  {
    path: '/maintenance',
    name: 'Maintenance',
    service: 'Air conditioning and refrigeration maintenance',
    title: brand('AC Maintenance Services in Mumbai'),
    description: 'Regular AC and refrigeration maintenance in Mumbai that keeps your systems efficient, reliable and long-lasting. Book a service visit with Airoaab.',
    image: '/img/maintenance-banner.jpg',
  },
  {
    path: '/repair',
    name: 'Repair',
    service: 'Air conditioning and refrigeration repair',
    title: brand('AC Repair Services in Mumbai'),
    description: 'AC and refrigeration repair in Mumbai: no cooling, water leaks, strange noises, electrical faults and refrigerant recharging. Contact Airoaab today.',
    image: '/img/repair-banner.jpg',
  },
  {
    path: '/split-ac',
    name: 'Split AC',
    title: brand('Split AC Sales & Installation in Mumbai'),
    description: 'Quiet, energy-efficient split air conditioners for homes and offices in Mumbai, with expert advice, professional installation and after-sales service.',
    image: '/img/split-ac-hero.jpg',
  },
  {
    path: '/commercial-ac',
    name: 'Commercial AC',
    title: brand('Commercial AC Systems in Mumbai'),
    description: 'Commercial air conditioning for offices, shops and industry: VRF/VRV systems, chiller plants, ductable, cassette and package units in Mumbai.',
    image: '/img/commercial-ac-hero.jpg',
  },
  {
    path: '/vrf-systems',
    name: 'VRV Systems',
    title: brand('VRV / VRF Systems in Mumbai'),
    description: 'VRV / VRF air conditioning for large buildings: zoned climate control with outdoor units, cassette, ductable and wall-mounted indoor units.',
    image: '/img/vrf-hero.jpg',
  },
  {
    path: '/water-coolers',
    name: 'Water Coolers',
    title: brand('Water Coolers & Dispensers in Mumbai'),
    description: 'Bottled, plumbed-in and industrial water coolers and water dispensers for homes, offices and factories, supplied and installed in Mumbai.',
    image: '/img/water-cooler-hero.jpg',
  },
  {
    path: '/deep-freezers',
    name: 'Deep Freezers',
    title: brand('Commercial Deep Freezers in Mumbai'),
    description: 'Chest, upright, island display and ultra-low temperature deep freezers for restaurants, shops and laboratories in Mumbai.',
    image: '/img/deep-freezers-hero.jpg',
  },
  {
    path: '/cold-rooms',
    name: 'Cold Rooms',
    title: brand('Cold Rooms & Cold Storage in Mumbai'),
    description: 'Custom cold rooms and walk-in cold storage for food, pharmaceutical and hospitality businesses in Mumbai, designed, built and serviced by Airoaab.',
    image: '/img/cold-rooms-hero.jpg',
  },
  {
    path: '/ice-machines',
    name: 'Ice Machines',
    title: brand('Commercial Ice Machines in Mumbai'),
    description: 'Cube, flake, nugget and gourmet ice machines for bars, restaurants, hotels and healthcare in Mumbai, with installation and service.',
    image: '/img/ice-machines-hero.jpg',
  },
  {
    path: '/purifier',
    name: 'Purifier',
    title: brand('Air & Water Purifiers in Mumbai'),
    description: 'Air purifiers, RO and UV water purifiers, whole-house filtration and commercial purification systems, installed in Mumbai by Airoaab.',
    image: '/img/purifier-hero.jpg',
  },
  {
    path: '/blueaab',
    name: 'BlueAab',
    title: brand('BlueAab Products'),
    description: 'See the BlueAab range with product details and specifications. Register your BlueAab product and request installation or service online.',
    image: '/img/water-cooler-hero.jpg',
  },
  {
    path: '/portfolio',
    name: 'Portfolio',
    title: brand('Our AC & Refrigeration Projects'),
    description: 'See completed projects by Airoaab Technologies: commercial AC, ducted AC, cold rooms, deep freezers, ice machines, water coolers and purifiers.',
    image: '/img/portfolio-hero.jpg',
  },
  {
    path: '/blog',
    name: 'Blog',
    title: brand('HVAC & Refrigeration Blog'),
    description: 'Practical tips and news on air conditioning, refrigeration, energy efficiency and maintenance from the team at Airoaab Technologies.',
    image: '/img/blog-hero.jpg',
  },
  {
    path: '/contact',
    name: 'Contact Us',
    title: brand('Contact Us in Jogeshwari West, Mumbai'),
    description: 'Contact Airoaab Technologies for AC and refrigeration sales, installation and service. Call, email or message us on WhatsApp for a free quote.',
    image: '/img/hero-slide-2.jpg',
  },
  {
    path: '/blueaab/product-registration',
    name: 'Product Registration',
    title: brand('BlueAab Product Registration'),
    description: 'Register your BlueAab water purifier online with your purchase invoice. One Customer ID keeps all your products and requests together.',
    image: '/img/water-cooler-hero.jpg',
  },
  {
    path: '/blueaab/requests',
    name: 'Installation / Service Requests',
    title: brand('BlueAab Installation & Service'),
    description: 'Request installation or service for your registered BlueAab product. Enter your Customer ID, choose the product and tell us what you need.',
    image: '/img/water-cooler-hero.jpg',
  },
  {
    path: '/blueaab/update-details',
    name: 'Customer Details Update',
    title: brand('BlueAab Customer Details Update'),
    description: 'Registered BlueAab customers can request a change of their email address or installation address here. Our team reviews every request.',
    image: '/img/water-cooler-hero.jpg',
  },
  {
    path: '/blueaab/warranty',
    name: 'Warranty Terms & Conditions',
    title: brand('BlueAab Warranty Terms'),
    description: 'Warranty terms and conditions of BlueAab products: coverage, exclusions, claim procedure, registration and customer support contact.',
    image: '/img/water-cooler-hero.jpg',
  },
  {
    path: '/privacy-policy',
    name: 'Privacy Policy',
    title: brand('Privacy Policy'),
    description: 'How Airoaab Technologies collects, uses and protects your personal information when you use our website and services.',
    image: '/img/privacy-hero.jpg',
  },
];

export const findRoute = (path) => ROUTES.find((r) => r.path === (path.replace(/\/+$/, '') || '/'));

/** Structured data for search results: where the page sits on the site, and the service it offers. */
export function pageSchema(route, siteUrl, extra = []) {
  const graph = [...extra];
  if (route && route.path !== '/') {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [ROUTES[0], ...ROUTES.filter((r) => r.path !== '/' && `${route.path}/`.startsWith(`${r.path}/`))].map((r, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: r.name,
        item: `${siteUrl}${r.path}`,
      })),
    });
  }
  if (route?.service) {
    graph.push({
      '@type': 'Service',
      serviceType: route.service,
      name: route.name,
      description: route.description,
      areaServed: { '@type': 'City', name: 'Mumbai' },
      provider: { '@id': `${siteUrl}/#business` },
    });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}

/** The business itself, for the Google business panel and local results. */
export const businessSchema = (siteUrl, site) => ({
  '@type': 'HVACBusiness',
  '@id': `${siteUrl}/#business`,
  name: site.businessName,
  slogan: site.tagline || undefined,
  url: `${siteUrl}/`,
  image: `${siteUrl}/img/hero-slide-1.jpg`,
  logo: `${siteUrl}/img/logo.png`,
  telephone: site.contactNumber ? `+91${site.contactNumber}` : undefined,
  email: site.email || undefined,
  address: site.address ? { '@type': 'PostalAddress', streetAddress: site.address, addressLocality: 'Mumbai', addressRegion: 'Maharashtra', addressCountry: 'IN' } : undefined,
  areaServed: { '@type': 'City', name: 'Mumbai' },
  sameAs: [site.facebook, site.instagram, site.linkedin, site.twitter].filter(Boolean),
});
