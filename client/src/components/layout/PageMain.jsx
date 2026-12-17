import { useSeo } from '../../hooks/useSeo.js';

/** Page body. `name` ties the page to its own stylesheet (styles/pages/<name>.css). */
export function PageMain({ name, seo, children }) {
  useSeo(seo);
  return <main className={`pt-5 page-${name}`}>{children}</main>;
}
