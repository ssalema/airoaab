import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { SITE_DEFAULTS } from '../config/site.js';
import { api } from '../lib/api.js';

/** Business details from the admin Settings; the built-in ones show until they load. */
export function useSite() {
  const { data } = useQuery({ queryKey: ['site'], queryFn: api.site });
  return data ?? SITE_DEFAULTS;
}

export const useFormOptions = () => useQuery({ queryKey: ['form-options'], queryFn: api.formOptions });
export const useProducts = (slug) => useQuery({ queryKey: ['products', slug], queryFn: () => api.products(slug) });
export const usePortfolio = () => useQuery({ queryKey: ['portfolio'], queryFn: api.portfolio });
export const useBlogSidebar = () => useQuery({ queryKey: ['blog', 'sidebar'], queryFn: api.blogSidebar });
export const useBlogPost = (slug) => useQuery({ queryKey: ['blog', 'post', slug], queryFn: () => api.blogPost(slug) });
export const useBlogPosts = (params) =>
  useQuery({ queryKey: ['blog', 'list', params], queryFn: ({ signal }) => api.blogPosts(params, signal), placeholderData: keepPreviousData });
