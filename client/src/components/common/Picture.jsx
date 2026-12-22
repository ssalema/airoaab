import { localImage } from '../../utils/images.js';

/** Up to this width the `mobileSrc` picture is shown (Bootstrap's md breakpoint). */
const MOBILE_MEDIA = '(max-width: 767.98px)';

/** Responsive image. `sizes` is how wide it is shown; `mobileSrc` is an optional picture for phones. */
export function Picture({ src, mobileSrc, sizes = '100vw', alt = '', ...props }) {
  const local = localImage(src);
  // Keep srcSet and sizes before src, or the browser may load the full-size file.
  const img = <img {...(local && { ...local, sizes })} src={src} alt={alt} {...props} />;
  if (!mobileSrc) return img;
  const mobile = localImage(mobileSrc);
  return (
    <picture>
      <source media={MOBILE_MEDIA} srcSet={mobile?.srcSet ?? mobileSrc} sizes={sizes} width={mobile?.width} height={mobile?.height} />
      {img}
    </picture>
  );
}
