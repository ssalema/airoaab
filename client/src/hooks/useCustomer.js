import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { api } from '../lib/api.js';
import { endSession, startSession, useSession } from '../lib/customerSession.js';

const KEY = ['customer'];

/** Pages that share the customer's session. */
const CUSTOMER_PAGES = ['product-registration', 'registration-success', 'requests', 'request-success', 'update-details'].map((page) => `/blueaab/${page}`);

/** Signs the customer out when they leave the BlueAab forms. */
export function useEndSessionOnLeave() {
  const client = useQueryClient();
  const { pathname } = useLocation();
  const { token } = useSession();
  const left = !CUSTOMER_PAGES.includes(pathname.replace(/\/+$/, ''));

  // Also runs on token change: a lookup can finish after the customer has left.
  useEffect(() => {
    if (!left || !token) return;
    endSession();
    client.removeQueries({ queryKey: KEY });
  }, [left, token, client]);
}

/** The current customer with their products, or nothing. */
export function useCustomer() {
  const client = useQueryClient();
  const { token, expired } = useSession();
  const { data, error, isError, refetch } = useQuery({ queryKey: KEY, queryFn: api.customer, enabled: Boolean(token), gcTime: 0, staleTime: 30_000, refetchOnWindowFocus: true });
  return {
    customer: token ? data : undefined,
    loading: Boolean(token) && !data,
    failed: Boolean(token) && !data && isError,
    error,
    expired,
    refetch,
    signIn: (newToken, profile) => {
      if (profile) client.setQueryData(KEY, profile);
      else client.removeQueries({ queryKey: KEY });
      startSession(newToken);
    },
    signOut: () => {
      endSession();
      client.removeQueries({ queryKey: KEY });
    },
    refresh: () => client.invalidateQueries({ queryKey: KEY }),
  };
}
