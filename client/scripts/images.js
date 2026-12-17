/**
 * Makes smaller WebP copies of public/img and saves their sizes in src/config/images.json.
 * Run `npm run images` after adding or replacing a picture.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const DIR = path.resolve(import.meta.dirname, '../public/img');
const OUT = path.join(DIR, 'w');
const LIST = path.resolve(import.meta.dirname, '../src/config/images.json');
/** Copy widths. The original width is always added. */
const WIDTHS = [480, 800];
const LOGO_WIDTHS = [280];
/** Icons must keep their own format. */
const SKIP = /^(favicon|apple-touch-icon|web-app-manifest)/;

await fs.rm(OUT, { recursive: true, force: true });
await fs.mkdir(OUT, { recursive: true });

const list = {};
for (const file of (await fs.readdir(DIR)).sort()) {
  if (!/\.(jpe?g|png)$/.test(file) || SKIP.test(file)) continue;
  const source = path.join(DIR, file);
  const { width, height } = await sharp(source).metadata();
  const widths = [...(file.includes('logo') ? LOGO_WIDTHS : WIDTHS).filter((w) => w < width), width];
  for (const w of widths) {
    const name = `${path.parse(file).name}-${w}.webp`;
    await sharp(source).resize(w).webp({ quality: 80, effort: 6 }).toFile(path.join(OUT, name));
  }
  list[`/img/${file}`] = { width, height, widths };
}
await fs.writeFile(LIST, `${JSON.stringify(list, null, 2).replace(/\[\s+([\d,\s]+?)\s+\]/g, (_, n) => `[${n.replace(/\s+/g, ' ')}]`)}\n`);
console.log(`${Object.keys(list).length} pictures done`);
