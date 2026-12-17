import fs from 'node:fs';
import path from 'node:path';
import { businessSchema, pageSchema, ROUTES, SITE_NAME } from '../src/config/routes.js';
import { SITE_DEFAULTS } from '../src/config/site.js';

const escape = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** Head tags of one page. The browser keeps them up to date afterwards (hooks/useSeo.js). */
export function headTags(route, siteUrl) {
  const url = `${siteUrl}${route.path}`;
  const tags = [
    `<title>${escape(route.title)}</title>`,
    `<meta name="description" content="${escape(route.description)}" />`,
    `<meta name="robots" content="index, follow, max-image-preview:large" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta property="og:title" content="${escape(route.title)}" />`,
    `<meta property="og:description" content="${escape(route.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${siteUrl}${route.image}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<script type="application/ld+json" id="page-schema">${JSON.stringify(pageSchema(route, siteUrl, [businessSchema(siteUrl, SITE_DEFAULTS)]))}</script>`,
  ];
  return tags.join('\n    ');
}

/** Published articles, so they are in the sitemap. Skipped when the API cannot be reached. */
async function blogUrls(apiUrl) {
  if (!/^https?:/.test(apiUrl)) return [];
  const found = [];
  try {
    for (let page = 1, pages = 1; page <= pages; page += 1) {
      const res = await fetch(`${apiUrl}/public/blog?limit=100&page=${page}`, { signal: AbortSignal.timeout(15_000) });
      if (!res.ok) throw new Error(`status ${res.status}`);
      const { data, meta } = await res.json();
      found.push(...data.map((p) => ({ path: `/blog/${p.slug}`, date: new Date(p.publishedAt).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }) })));
      pages = meta.totalPages;
    }
  } catch (err) {
    console.warn(`Sitemap: blog articles left out (${err.message}). Build again when the API is online to add them.`);
  }
  return found;
}

/** One HTML file per page with its own head tags, so search engines and link previews need no JavaScript. */
export function seoPlugin({ siteUrl, apiUrl }) {
  let outDir;
  return {
    name: 'seo',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    transformIndexHtml: { order: 'post', handler: (html, ctx) => (ctx.server ? html.replace('<!--seo-->', headTags(ROUTES[0], siteUrl)) : html) },
    async closeBundle() {
      const template = path.join(outDir, 'index.html');
      if (!fs.existsSync(template)) return;
      const html = fs.readFileSync(template, 'utf8');
      for (const route of ROUTES) {
        const file = route.path === '/' ? 'index.html' : `${route.path.slice(1)}.html`;
        fs.mkdirSync(path.dirname(path.join(outDir, file)), { recursive: true });
        fs.writeFileSync(path.join(outDir, file), html.replace('<!--seo-->', () => headTags(route, siteUrl)));
      }
      const urls = [...ROUTES, ...(await blogUrls(apiUrl))].map(
        ({ path: p, date }) => `  <url><loc>${siteUrl}${p}</loc>${date ? `<lastmod>${date}</lastmod>` : ''}</url>`,
      );
      fs.writeFileSync(
        path.join(outDir, 'sitemap.xml'),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
      );
      fs.writeFileSync(path.join(outDir, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`);
    },
  };
}
