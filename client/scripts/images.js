/**
 * Makes smaller WebP copies of public/img and saves their sizes in src/config/images.json.
 * Pictures may sit in sub-folders (home/, products/ …); their copies go in the same sub-folder of w/.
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

const files = (await fs.readdir(DIR, { recursive: true }))
  .map((file) => file.split(path.sep).join('/'))
  .filter((file) => !file.startsWith('w/') && /\.(jpe?g|png)$/.test(file) && !SKIP.test(path.posix.basename(file)))
  .sort();

const list = {};
for (const file of files) {
  const source = path.join(DIR, file);
  const { width, height } = await sharp(source).metadata();
  const widths = [...(file.includes('logo') ? LOGO_WIDTHS : WIDTHS).filter((w) => w < width), width];
  const { dir, name } = path.posix.parse(file);
  await fs.mkdir(path.join(OUT, dir), { recursive: true });
  for (const w of widths) {
    await sharp(source).resize(w).webp({ quality: 80, effort: 6 }).toFile(path.join(OUT, dir, `${name}-${w}.webp`));
  }
  list[`/img/${file}`] = { width, height, widths };
}
await fs.writeFile(LIST, `${JSON.stringify(list, null, 2).replace(/\[\s+([\d,\s]+?)\s+\]/g, (_, n) => `[${n.replace(/\s+/g, ' ')}]`)}\n`);
console.log(`${Object.keys(list).length} pictures done`);
