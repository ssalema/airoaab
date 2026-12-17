import { useSeo } from '../../hooks/useSeo.js';

/** Page body below the fixed header. `name` is used for page styles. */
export function PageMain({ name, seo, children }) {
  useSeo(seo);
  return <main className={`page-main page-${name}`}>{children}</main>;
}
