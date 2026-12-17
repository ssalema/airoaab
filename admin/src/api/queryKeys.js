/** React Query keys. A record's key starts with its list's key, so one refresh covers both. */
export const queryKeys = {
  site: ['site'],
  settings: ['settings'],
  numbering: ['numbering'],
  warranty: ['warranty'],
  dashboard: ['dashboard'],
  products: (params) => ['products', 'list', params],
  product: (id) => ['products', 'detail', id],
  subCategories: (slug) => ['products', 'sub-categories', slug],
  content: (kind, params) => [kind, 'list', params],
  contentOptions: (kind) => [kind, 'options'],
  contentItem: (kind, id) => [kind, 'detail', id],
  inboxCounts: ['inbox', 'counts'],
  inbox: (type, params) => ['inbox', 'list', type, params],
  inboxRecord: (type, id) => ['inbox', 'detail', type, id],
  customer: (id) => ['inbox', 'detail', 'customer', id],
};
