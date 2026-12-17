import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api.js';
import { endSession, startSession, useSession } from '../lib/customerSession.js';

const KEY = ['customer'];

/** The customer who was looked up, with their registered products; nothing before that. */
export function useCustomer() {
  const client = useQueryClient();
  const { token, expired } = useSession();
  const { data, isError, refetch } = useQuery({ queryKey: KEY, queryFn: api.customer, enabled: Boolean(token), gcTime: 0 });
  return {
    customer: token ? data : undefined,
    loading: Boolean(token) && !data,
    failed: Boolean(token) && !data && isError,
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
