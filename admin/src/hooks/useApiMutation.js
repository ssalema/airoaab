import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import { getErrorMessage } from '../utils/errors';

/**
 * API write: shows the server's message, refreshes all data on screen and shows errors.
 * `onSuccess(response)` runs after the refresh starts. `gone`: query key of a deleted record, not refreshed.
 */
export function useApiMutation(mutationFn, { onSuccess, successMessage, errorMessage, silent = false, gone } = {}) {
  const queryClient = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();
  return useMutation({
    mutationFn,
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ predicate: ({ queryKey }) => !gone || !gone.every((part, i) => queryKey[i] === part) });
      const message = successMessage ?? response?.message;
      if (!silent && message) enqueueSnackbar(message, { variant: 'success' });
      onSuccess?.(response, variables);
    },
    onError: (error) => {
      enqueueSnackbar(getErrorMessage(error, errorMessage), { variant: 'error' });
    },
  });
}
