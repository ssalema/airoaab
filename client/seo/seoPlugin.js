import fs from 'node:fs';
import path from 'node:path';
import { businessSchema, categoryHead, pageSchema, ROUTES, SITE_NAME } from '../src/config/routes.js';
import { blueAabProductPath } from '../src/config/blueaab.js';
import { SITE_DEFAULTS } from '../src/config/site.js';
import { localImage } from '../src/utils/images.js';

const escape = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** Head tags of one page. hooks/useSeo.js updates them in the browser. */
function headTags(route, siteUrl) {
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

/** Fonts of the first screen. */
const FIRST_FONTS = /^assets\/(open-sans-latin-400|poppins-latin-700)-normal-.*\.woff2$/;

/** Preloads a page's code, fonts and top picture. Page files come from src/router.jsx. */
function preloadTags(route, bundle, root, apiUrl) {
  const router = fs.readFileSync(path.join(root, 'src/router.jsx'), 'utf8');
  const page = [...router.matchAll(/'([^']+)': \(\) => import\('\.\/(pages\/[^']+)'\)/g)].find(([, p]) => p === route.path)?.[2];
  const chunks = Object.values(bundle);
  const chunk = page && chunks.find((c) => c.facadeModuleId?.replaceAll('\\', '/').endsWith(`/src/${page}`));
  if (!chunk) throw new Error(`No page found for ${route.path}: check src/router.jsx and config/routes.js`);

  const files = new Set();
  const styles = new Set();
  const collect = (c) => {
    if (!c || files.has(c.fileName)) return;
    files.add(c.fileName);
    c.viteMetadata?.importedCss.forEach((f) => styles.add(f));
    c.imports.forEach((f) => collect(bundle[f]));
  };
  collect(chunk);
  // The main script and its imports are already in the page.
  const main = new Set();
  const mark = (c) => {
    if (!c || main.has(c.fileName)) return;
    main.add(c.fileName);
    c.viteMetadata?.importedCss.forEach((f) => main.add(f));
    c.imports.forEach((f) => mark(bundle[f]));
  };
  mark(chunks.find((c) => c.isEntry));

  const source = fs.readFileSync(path.join(root, 'src', page), 'utf8');
  const hero = route.path === '/' ? route.image : source.match(/<PageHero[^>]*\simage="([^"]+)"/)?.[1];
  const image = hero && localImage(hero);
  const fonts = Object.keys(bundle).filter((f) => FIRST_FONTS.test(f));
  return [
    /^https?:/.test(apiUrl) ? `<link rel="preconnect" href="${new URL(apiUrl).origin}" crossorigin />` : '',
    // Must match PageHero.jsx and the slider in HomePage.jsx.
    image ? `<link rel="preload" as="image" imagesrcset="${image.srcSet}" imagesizes="max(100vw, ${route.path === '/' ? 80 : 50}vh)" fetchpriority="high" />` : '',
    ...fonts.map((f) => `<link rel="preload" as="font" type="font/woff2" href="/${f}" crossorigin />`),
    ...[...files].filter((f) => !main.has(f)).map((f) => `<link rel="modulepreload" crossorigin href="/${f}" />`),
    ...[...styles].filter((f) => !main.has(f)).map((f) => `<link rel="stylesheet" crossorigin href="/${f}" />`),
  ].filter(Boolean).join('\n    ');
}

/** Moves the style sheets below the loading screen, so it shows at once on slow connections. */
function stylesAfterLoadingScreen(html) {
  const styles = html.match(/<link rel="stylesheet"[^>]*>/g) ?? [];
  const script = html.match(/ *<script type="module"[^>]*><\/script>\n/)?.[0] ?? '';
  const head = html.replace(/ *<link rel="stylesheet"[^>]*>\n/g, '').replace(script, '');
  return head.replace(/ *<\/body>/, (end) => `    ${[...styles, script.trim()].join('\n    ')}\n${end}`);
}

/** Articles for the sitemap. Skipped when the API is unreachable. */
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

/** BlueAab product pages for the sitemap. Skipped when the API is unreachable. */
async function productUrls(apiUrl) {
  if (!/^https?:/.test(apiUrl)) return [];
  try {
    const res = await fetch(`${apiUrl}/public/products/blueaab`, { signal: AbortSignal.timeout(15_000) });
    if (!res.ok) throw new Error(`status ${res.status}`);
    const { data } = await res.json();
    return data.products.filter((p) => p.slug).map((p) => ({ path: blueAabProductPath(p.slug) }));
  } catch (err) {
    console.warn(`Sitemap: BlueAab product pages left out (${err.message}). Build again when the API is online to add them.`);
    return [];
  }
}

/**
 * Title and description of product category pages, set in the admin panel.
 * When the API is unreachable, a page uses the heading and text of its top banner.
 */
async function withCategoryHeads(routes, apiUrl) {
  const online = /^https?:/.test(apiUrl);
  const missed = [];
  const result = await Promise.all(
    routes.map(async (route) => {
      if (!route.category) return route;
      let seo;
      if (online) {
        try {
          const res = await fetch(`${apiUrl}/public/products/${route.category}`, { signal: AbortSignal.timeout(15_000) });
          if (!res.ok) throw new Error(`status ${res.status}`);
          seo = (await res.json()).data.category.seo;
        } catch {
          missed.push(route.path);
        }
      }
      return { ...route, ...categoryHead(route, seo) };
    }),
  );
  if (missed.length) console.warn(`SEO: ${missed.join(', ')} use their heading (API unreachable). Build again when the API is online.`);
  return result;
}

/** Builds one HTML file per page with its own head tags, for search engines and link previews. */
export function seoPlugin({ siteUrl, apiUrl, browserApi = '' }) {
  let outDir;
  let root;
  let bundle;
  return {
    name: 'seo',
    configResolved(config) {
      root = config.root;
      outDir = path.resolve(config.root, config.build.outDir);
    },
    transformIndexHtml: { order: 'post', handler: (html, ctx) => (ctx.server ? html.replace('<!--seo-->', headTags(ROUTES[0], siteUrl)) : html) },
    writeBundle(_options, output) {
      bundle = output;
    },
    async closeBundle() {
      const template = path.join(outDir, 'index.html');
      if (!bundle || !fs.existsSync(template)) return;
      const html = fs.readFileSync(template, 'utf8');
      for (const route of await withCategoryHeads(ROUTES, apiUrl)) {
        const file = route.path === '/' ? 'index.html' : `${route.path.slice(1)}.html`;
        fs.mkdirSync(path.dirname(path.join(outDir, file)), { recursive: true });
        const page = html.replace('<!--seo-->', () => headTags(route, siteUrl)).replace('  </head>', (end) => `    ${preloadTags(route, bundle, root, browserApi)}\n${end}`);
        fs.writeFileSync(path.join(outDir, file), stylesAfterLoadingScreen(page));
      }
      const urls = [...ROUTES, ...(await productUrls(apiUrl)), ...(await blogUrls(apiUrl))].map(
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
