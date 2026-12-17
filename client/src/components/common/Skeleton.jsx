/** Grey placeholder shown while content loads. */
export const Skeleton = ({ height = 16, width = '100%', className = '' }) => (
  <span className={`skeleton ${className}`} style={{ height, width }} aria-hidden="true" />
);
