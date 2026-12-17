/** Escapes user input for use in a RegExp. */
export function escapeRegex(value = '') {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function buildPaginationMeta({ page, limit, total }) {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  return { page, limit, total, totalPages };
}

/** Sorts by `_id` last, so paging is stable. */
export const sortSpec = (sort, order) => {
  const direction = order === 'asc' ? 1 : -1;
  return { [sort]: direction, _id: direction };
};

/** `{ $gte, $lte }` date filter. */
export function dateRange(from, to) {
  if (!from && !to) return undefined;
  const range = {};
  if (from) range.$gte = from;
  if (to) range.$lte = to;
  return range;
}
