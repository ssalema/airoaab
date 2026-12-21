import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { businessSchema, categoryHead, findRoute, pageSchema, SITE_NAME } from '../config/routes.js';
import { useProducts, useSite } from './queries.js';

export const SITE_URL = (import.meta.env.VITE_SITE_URL || window.location.origin).replace(/\/+$/, '');

function setTag(tagName, key, name, attribute, value) {
  let tag = document.head.querySelector(`${tagName}[${key}="${name}"]`);
  if (!tag) {
    tag = document.createElement(tagName);
    tag.setAttribute(key, name);
    document.head.append(tag);
  }
  tag.setAttribute(attribute, value);
}

function setSchema(data) {
  let tag = document.getElementById('page-schema');
  if (!tag) {
    tag = Object.assign(document.createElement('script'), { id: 'page-schema', type: 'application/ld+json' });
    document.head.append(tag);
  }
  tag.textContent = JSON.stringify(data);
}

/** Sets title, description and link preview. Pages in config/routes.js need no arguments. */
export function useSeo({ title, description, image, type = 'website', schema, noIndex = false } = {}) {
  const { pathname } = useLocation();
  const site = useSite();
  const route = findRoute(pathname);
  const path = route?.path ?? pathname.replace(/\/+$/, '');
  // A product category page's details come from the admin panel, with its products.
  const products = useProducts(route?.category);
  const head = route?.category ? categoryHead(route, products.data?.category.seo) : route;
  // Keeps the current tags until they load, so the title does not change twice.
  const waiting = Boolean(route?.category) && products.isPending;
  const seo = JSON.stringify({
    title: title ?? head?.title ?? SITE_NAME,
    description: description ?? head?.description ?? '',
    image: image ?? `${SITE_URL}${route?.image ?? '/img/home/hero-slide-1.jpg'}`,
    schema: pageSchema(route, SITE_URL, [businessSchema(SITE_URL, site), ...(schema ? [schema] : [])]),
  });

  useEffect(() => {
    if (waiting) return;
    const s = JSON.parse(seo);
    const url = `${SITE_URL}${path}`;
    document.title = s.title;
    setTag('meta', 'name', 'description', 'content', s.description);
    setTag('meta', 'name', 'robots', 'content', noIndex ? 'noindex' : 'index, follow, max-image-preview:large');
    setTag('link', 'rel', 'canonical', 'href', url);
    setTag('meta', 'property', 'og:type', 'content', type);
    setTag('meta', 'property', 'og:title', 'content', s.title);
    setTag('meta', 'property', 'og:description', 'content', s.description);
    setTag('meta', 'property', 'og:url', 'content', url);
    setTag('meta', 'property', 'og:image', 'content', s.image);
    setSchema(s.schema);
  }, [seo, path, type, noIndex, waiting]);
}
