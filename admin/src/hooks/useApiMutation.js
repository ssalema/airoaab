import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import { getErrorMessage, getNetworkIssue } from '../utils/errors';

/** Longer, so there is time to read it. */
const NETWORK_ERROR_MS = 12_000;

/**
 * Runs an API write, shows the result and refreshes the data.
 * `successMessage`: text, or a function of the variables and the response.
 * `gone`: query key of a deleted record, not refreshed.
 */
export function useApiMutation(mutationFn, { onSuccess, successMessage, errorMessage, silent = false, gone } = {}) {
  const queryClient = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();
  return useMutation({
    mutationFn,
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ predicate: ({ queryKey }) => !gone || !gone.every((part, i) => queryKey[i] === part) });
      const message = (typeof successMessage === 'function' ? successMessage(variables, response) : successMessage) ?? response?.message;
      if (!silent && message) enqueueSnackbar(message, { variant: 'success' });
      onSuccess?.(response, variables);
    },
    onError: (error) => {
      enqueueSnackbar(getErrorMessage(error, errorMessage), { variant: 'error', ...(getNetworkIssue(error) && { autoHideDuration: NETWORK_ERROR_MS }) });
    },
  });
}
