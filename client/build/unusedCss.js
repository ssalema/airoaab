/**
 * Removes unused Bootstrap, Font Awesome and Animate.css rules from the production build.
 * Write class names in full ('fa-instagram', not `fa-${name}`), or their styles are removed.
 */
import fs from 'node:fs';
import path from 'node:path';
import subsetFont from 'subset-font';

const ROOT = path.resolve(import.meta.dirname, '..');
const LIBRARIES = /node_modules[\\/](bootstrap|@fortawesome|animate\.css)[\\/].*\.min\.css$/;
const ICON_CSS = path.join(ROOT, 'node_modules/@fortawesome/fontawesome-free/css/all.min.css');
const FONTS = { 'Font Awesome 6 Free': 'fa-solid-900.woff2', 'Font Awesome 6 Brands': 'fa-brands-400.woff2' };
const CACHE = path.join(ROOT, 'node_modules/.cache/icons');
/** Icons used by products in the database. Others load in ProductGrid.jsx. */
const PRODUCT_ICONS = ['fa-faucet', 'fa-house-chimney-medical', 'fa-industry', 'fa-wind'];

/** Every word in the website's code and Bootstrap's scripts. */
function usedWords() {
  const files = fs.readdirSync(path.join(ROOT, 'src'), { recursive: true }).filter((f) => /\.jsx?$/.test(f)).map((f) => path.join(ROOT, 'src', f));
  const scripts = path.join(ROOT, 'node_modules/bootstrap/js/dist');
  files.push(...['carousel.js', 'collapse.js', 'dropdown.js'].map((f) => path.join(scripts, f)));
  return new Set([...PRODUCT_ICONS, ...files.flatMap((f) => fs.readFileSync(f, 'utf8').split(/[^\w-]+/))]);
}

const classesIn = (selector) => [...selector.replace(/:not\([^)]*\)/g, '').matchAll(/\.(-?[a-z_][\w-]*)/gi)].map(([, name]) => name);

function unusedCssPostcss(words) {
  return {
    postcssPlugin: 'unused-css',
    async Once(root) {
      const file = root.source?.input.file ?? '';
      if (!LIBRARIES.test(file)) return;
      root.walkRules((rule) => {
        if (/keyframes$/.test(rule.parent.name ?? '')) return;
        const kept = rule.selectors.filter((s) => classesIn(s).every((name) => words.has(name)));
        if (!kept.length) rule.remove();
        else if (kept.length < rule.selectors.length) rule.selectors = kept;
      });
      const animations = new Set();
      root.walkDecls(/animation(-name)?$/, (d) => d.value.split(/[\s,]+/).forEach((v) => animations.add(v)));
      root.walkAtRules(/keyframes$/, (rule) => animations.has(rule.params) || rule.remove());
      root.walkAtRules('media', (rule) => rule.nodes.length || rule.remove());
      if (file.includes('@fortawesome')) await subsetIcons(root, path.dirname(file));
    },
  };
}

async function subsetIcons(root, cssDir) {
  let glyphs = '';
  root.walkDecls('content', ({ value }) => {
    const code = value.match(/^["']\\([0-9a-f]+)["']$/i)?.[1];
    glyphs += code ? String.fromCodePoint(Number.parseInt(code, 16)) : value.replace(/["']/g, '');
  });
  fs.mkdirSync(CACHE, { recursive: true });
  const faces = [];
  root.walkAtRules('font-face', (face) => faces.push(face));
  for (const face of faces) {
    const value = (prop) => face.nodes.find((n) => n.prop === prop)?.value.replace(/["']/g, '');
    const font = FONTS[value('font-family')];
    // Skip the regular style and old font names.
    if (!font || (font.includes('solid') && value('font-weight') !== '900')) {
      face.remove();
      continue;
    }
    const full = fs.readFileSync(path.join(cssDir, '../webfonts', font));
    const target = path.join(CACHE, font);
    fs.writeFileSync(target, await subsetFont(full, glyphs, { targetFormat: 'woff2' }));
    face.walkDecls('src', (d) => {
      d.value = `url("${path.relative(cssDir, target).replaceAll('\\', '/')}") format("woff2")`;
    });
  }
}

/** The PostCSS part must come first in css.postcss.plugins. The Vite part provides 'virtual:icons'. */
export function unusedCss({ build }) {
  const words = build ? usedWords() : null;
  const id = '\0virtual:icons';
  return {
    postcss: build ? [unusedCssPostcss(words)] : [],
    vite: {
      name: 'icons',
      resolveId: (source) => (source === 'virtual:icons' ? id : undefined),
      load(source) {
        if (source !== id) return undefined;
        if (!build) return 'export const hasIcon = () => true;';
        const known = [...fs.readFileSync(ICON_CSS, 'utf8').matchAll(/\.(fa-[a-z0-9-]+):before/g)].map(([, name]) => name);
        const icons = [...new Set(known)].filter((name) => words.has(name));
        return `const ICONS = new Set(${JSON.stringify(icons)});\nexport const hasIcon = (name) => ICONS.has(name);`;
      },
    },
  };
}
