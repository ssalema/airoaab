import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { settingsApi } from '../../api/services';
import { queryKeys } from '../../api/queryKeys';

/** Only these products have a warranty period. */
export const WARRANTY_CATEGORY = 'blueaab';

/** Shared by the Warranty page and the product form, which edit the same period. */
export const monthsSchema = z.string().trim().refine((v) => v === '' || (/^\d{1,3}$/.test(v) && Number(v) >= 1 && Number(v) <= 240), 'Enter 1 to 240 months, or leave empty');
export const monthsInput = { htmlInput: { inputMode: 'numeric', maxLength: 3 } };
export const monthsText = (n) => (n ? String(n) : '');

export const warrantyQuery = { queryKey: queryKeys.warranty, queryFn: () => settingsApi.warranty().then((r) => r.data) };

/** General period in months: null if not set, undefined while it loads. */
export const useGeneralMonths = (enabled) => useQuery({ ...warrantyQuery, enabled }).data?.defaultMonths;

const inMonths = (n) => `${n} ${n === 1 ? 'month' : 'months'}`;

/** Warranty period of a product in words. */
export function periodText(own, general) {
  if (own) return inMonths(own);
  if (general) return `General period (${inMonths(general)})`;
  return general === null ? 'As per warranty card' : 'General period';
}
