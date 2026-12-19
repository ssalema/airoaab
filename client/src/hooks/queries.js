import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { SITE_DEFAULTS } from '../config/site.js';
import { api } from '../lib/api.js';

/** Business details from Settings, with defaults until they load. */
export function useSite() {
  const { data } = useQuery({ queryKey: ['site'], queryFn: api.site });
  return data ?? SITE_DEFAULTS;
}

export const useFormOptions = () => useQuery({ queryKey: ['form-options'], queryFn: api.formOptions });
/** Without a `slug`, loads nothing. */
export const useProducts = (slug) => useQuery({ queryKey: ['products', slug], queryFn: () => api.products(slug), enabled: Boolean(slug) });
export const useBlueAabProduct = (slug) => useQuery({ queryKey: ['blueaab-product', slug], queryFn: () => api.blueAabProduct(slug) });
export const usePortfolio = () => useQuery({ queryKey: ['portfolio'], queryFn: api.portfolio });
export const useTestimonials = () => useQuery({ queryKey: ['testimonials'], queryFn: api.testimonials });
export const useBlogSidebar = () => useQuery({ queryKey: ['blog', 'sidebar'], queryFn: api.blogSidebar });
export const useBlogPost = (slug) => useQuery({ queryKey: ['blog', 'post', slug], queryFn: () => api.blogPost(slug) });
export const useBlogPosts = (params) =>
  useQuery({ queryKey: ['blog', 'list', params], queryFn: ({ signal }) => api.blogPosts(params, signal), placeholderData: keepPreviousData });
