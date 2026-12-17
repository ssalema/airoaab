import Carousel from 'bootstrap/js/dist/carousel.js';
import { useEffect } from 'react';

/** Starts the Bootstrap carousels of a page, which is added after Bootstrap's own page-load scan. */
export function useCarousels(...ids) {
  useEffect(() => {
    const carousels = ids.map((id) => new Carousel(`#${id}`, { ride: 'carousel' }));
    return () => carousels.forEach((c) => c.dispose());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
