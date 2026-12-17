import { localImage } from '../../utils/images.js';

/** Responsive image. `sizes` is how wide it is shown. */
export function Picture({ src, sizes = '100vw', alt = '', ...props }) {
  const local = localImage(src);
  // Keep srcSet and sizes before src, or the browser may load the full-size file.
  return <img {...(local && { ...local, sizes })} src={src} alt={alt} {...props} />;
}
