import IMAGES from '../config/images.json' with { type: 'json' };

/** srcset, width and height of a picture in public/img. Also used by seo/seoPlugin.js. */
export function localImage(src) {
  const image = IMAGES[src];
  if (!image) return null;
  const name = src.slice('/img/'.length).replace(/\.\w+$/, '');
  return { width: image.width, height: image.height, srcSet: image.widths.map((w) => `/img/w/${name}-${w}.webp ${w}w`).join(', ') };
}
