/**
 * SEO details of every page, used by hooks/useSeo.js and seo/seoPlugin.js.
 * Keep titles under 60 characters and descriptions under 155.
 * Product category pages (`category`) get theirs from the admin panel; `heading` and `text` are their banner and the fallback.
 */
export const SITE_NAME = 'Airoaab Technologies';
const brand = (text) => `${text} | ${SITE_NAME}`;

/** Title and description of a product category page. `seo`: what the admin panel set, if loaded. */
export const categoryHead = (route, seo) => ({ title: seo?.title || brand(route.heading), description: seo?.description || route.text });

export const ROUTES = [
  {
    path: '/',
    name: 'Home',
    title: 'AC & Refrigeration Services in Mumbai | Airoaab Technologies',
    description: 'Air conditioning and refrigeration sales, installation, maintenance and repair in Mumbai. Split AC, VRV, cold rooms, deep freezers and water coolers.',
    image: '/img/home/hero-slide-1.jpg',
  },
  {
    path: '/about',
    name: 'About Us',
    title: brand('About Us'),
    description: 'Meet Airoaab Technologies, air conditioning and refrigeration specialists based in Jogeshwari West, Mumbai, serving homes and businesses.',
    image: '/img/about/about-story.jpg',
  },
  {
    path: '/installation',
    name: 'Installation',
    service: 'Air conditioning and refrigeration installation',
    title: brand('AC Installation Services in Mumbai'),
    description: 'Professional installation of split AC, commercial AC, VRV systems, cold rooms and refrigeration equipment for homes and businesses in Mumbai.',
    image: '/img/services/installation-banner.jpg',
  },
  {
    path: '/maintenance',
    name: 'Maintenance',
    service: 'Air conditioning and refrigeration maintenance',
    title: brand('AC Maintenance Services in Mumbai'),
    description: 'Regular AC and refrigeration maintenance in Mumbai that keeps your systems efficient, reliable and long-lasting. Book a service visit with Airoaab.',
    image: '/img/services/maintenance-banner.jpg',
  },
  {
    path: '/repair',
    name: 'Repair',
    service: 'Air conditioning and refrigeration repair',
    title: brand('AC Repair Services in Mumbai'),
    description: 'AC and refrigeration repair in Mumbai: no cooling, water leaks, strange noises, electrical faults and refrigerant recharging. Contact Airoaab today.',
    image: '/img/services/repair-banner.jpg',
  },
  {
    path: '/split-ac',
    name: 'Split AC',
    category: 'split-ac',
    heading: 'Optimal Comfort with Split AC Systems',
    text: 'Quiet, Efficient, and Powerful Cooling Solutions for Your Home or Office.',
    image: '/img/products/split-ac-hero.jpg',
  },
  {
    path: '/commercial-ac',
    name: 'Commercial AC',
    category: 'commercial-ac',
    heading: 'Advanced Commercial AC Solutions',
    text: 'Efficient and Reliable Climate Control for Businesses of All Sizes.',
    image: '/img/products/commercial-ac-hero.jpg',
  },
  {
    path: '/vrf-systems',
    name: 'VRV Systems',
    title: brand('VRV / VRF Systems in Mumbai'),
    description: 'VRV / VRF air conditioning for large buildings: zoned climate control with outdoor units, cassette, ductable and wall-mounted indoor units.',
    image: '/img/products/vrf-hero.jpg',
  },
  {
    path: '/water-coolers',
    name: 'Water Coolers',
    category: 'water-coolers',
    heading: 'Refreshingly Cool Water Solutions',
    text: 'Healthy Hydration for Homes, Offices & Industries.',
    image: '/img/products/water-cooler-hero.jpg',
  },
  {
    path: '/deep-freezers',
    name: 'Deep Freezers',
    category: 'deep-freezers',
    heading: 'Reliable Deep Freezing Solutions',
    text: 'Preserving Perishables with Precision and Power.',
    image: '/img/products/deep-freezers-hero.jpg',
  },
  {
    path: '/cold-rooms',
    name: 'Cold Rooms',
    title: brand('Cold Rooms & Cold Storage in Mumbai'),
    description: 'Custom cold rooms and walk-in cold storage for food, pharmaceutical and hospitality businesses in Mumbai, designed, built and serviced by Airoaab.',
    image: '/img/products/cold-rooms-hero.jpg',
  },
  {
    path: '/ice-machines',
    name: 'Ice Machines',
    category: 'ice-machines',
    heading: 'High-Performance Ice Machines',
    text: 'Efficient & Hygienic Ice Production for Every Need.',
    image: '/img/products/ice-machines-hero.jpg',
  },
  {
    path: '/purifier',
    name: 'Purifier',
    title: brand('Air & Water Purifiers in Mumbai'),
    description: 'Air purifiers, RO and UV water purifiers, whole-house filtration and commercial purification systems, installed in Mumbai by Airoaab.',
    image: '/img/products/purifier-hero.jpg',
  },
  {
    path: '/blueaab',
    name: 'BlueAab',
    category: 'blueaab',
    heading: 'BlueAab',
    text: 'Explore the BlueAab Range from Airoaab Technologies.',
    image: '/img/products/water-cooler-hero.jpg',
  },
  {
    path: '/portfolio',
    name: 'Portfolio',
    title: brand('Our AC & Refrigeration Projects'),
    description: 'See completed projects by Airoaab Technologies: commercial AC, ducted AC, cold rooms, deep freezers, ice machines, water coolers and purifiers.',
    image: '/img/pages/portfolio-hero.jpg',
  },
  {
    path: '/blog',
    name: 'Blog',
    title: brand('HVAC & Refrigeration Blog'),
    description: 'Practical tips and news on air conditioning, refrigeration, energy efficiency and maintenance from the team at Airoaab Technologies.',
    image: '/img/pages/blog-hero.jpg',
  },
  {
    path: '/contact',
    name: 'Contact Us',
    title: brand('Contact Us in Jogeshwari West, Mumbai'),
    description: 'Contact Airoaab Technologies for AC and refrigeration sales, installation and service. Call, email or message us on WhatsApp for a free quote.',
    image: '/img/home/hero-slide-2.jpg',
  },
  {
    path: '/blueaab/product-registration',
    name: 'Product Registration',
    title: brand('BlueAab Product Registration'),
    description: 'Register your BlueAab water purifier online with your purchase invoice. One Customer ID keeps all your products and requests together.',
    image: '/img/products/water-cooler-hero.jpg',
  },
  {
    path: '/blueaab/requests',
    name: 'Installation / Service Tickets',
    title: brand('BlueAab Installation & Service'),
    description: 'Request installation or service for your registered BlueAab product. Enter your Customer ID, choose the product and tell us what you need.',
    image: '/img/products/water-cooler-hero.jpg',
  },
  {
    path: '/blueaab/update-details',
    name: 'Customer Details Update',
    title: brand('BlueAab Customer Details Update'),
    description: 'Registered BlueAab customers can request a change of their email address or installation address here. Our team reviews every request.',
    image: '/img/products/water-cooler-hero.jpg',
  },
  {
    path: '/blueaab/warranty',
    name: 'Warranty Terms & Conditions',
    title: brand('BlueAab Warranty Terms'),
    description: 'Warranty terms and conditions of BlueAab products: coverage, exclusions, claim procedure, registration and customer support contact.',
    image: '/img/products/water-cooler-hero.jpg',
  },
  {
    path: '/privacy-policy',
    name: 'Privacy Policy',
    title: brand('Privacy Policy'),
    description: 'How Airoaab Technologies collects, uses and protects your personal information when you use our website and services.',
    image: '/img/pages/privacy-hero.jpg',
  },
];

export const findRoute = (path) => ROUTES.find((r) => r.path === (path.replace(/\/+$/, '') || '/'));

/** Structured data of a page, for search results. */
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

/** Structured data of the business, for Google. */
export const businessSchema = (siteUrl, site) => ({
  '@type': 'HVACBusiness',
  '@id': `${siteUrl}/#business`,
  name: site.businessName,
  slogan: site.tagline || undefined,
  url: `${siteUrl}/`,
  image: `${siteUrl}/img/home/hero-slide-1.jpg`,
  logo: `${siteUrl}/img/brand/logo.png`,
  telephone: site.contactNumber ? `+91${site.contactNumber}` : undefined,
  email: site.email || undefined,
  address: site.address ? { '@type': 'PostalAddress', streetAddress: site.address, addressLocality: 'Mumbai', addressRegion: 'Maharashtra', addressCountry: 'IN' } : undefined,
  areaServed: { '@type': 'City', name: 'Mumbai' },
  sameAs: [site.facebook, site.instagram, site.linkedin, site.twitter].filter(Boolean),
});
