/** Links for BlueAab customers, on the BlueAab page and each product's page. */
export const BLUEAAB_ACTIONS = [
  { to: '/blueaab/product-registration', title: 'Product Registration', text: 'Register your product warranty', icon: 'fa-clipboard-check' },
  { to: '/blueaab/requests', title: 'Installation / Service Requests', text: 'For a registered product', icon: 'fa-wrench' },
];

/** Address of a BlueAab product's own page. */
export const blueAabProductPath = (slug) => `/blueaab/products/${slug}`;
