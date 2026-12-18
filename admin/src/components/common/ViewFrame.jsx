import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router';
import { Box, Button } from '@mui/material';
import { Pencil, Trash2 } from 'lucide-react';
import { useApiMutation } from '../../hooks/useApiMutation';
import { formatDateTime } from '../../utils/format';
import { ConfirmDialog } from './ConfirmDialog';
import { PageError } from './PageError';
import { PageHeader } from './PageHeader';
import { ViewPageSkeleton } from './Skeletons';
import { RefreshWarning } from './TableStates';

/**
 * Read-only page of a product, project or article.
 * `item` needs _id and updatedAt. `remove(id)` deletes it; `gone`: its query key, not refreshed after delete.
 */
export function ViewFrame({ item, name, noun, breadcrumbs, listTo, editTo, remove: removeItem, gone, deleteMessage, error, onRetry, main, side }) {
  const navigate = useNavigate();
  const [deleting, setDeleting] = useState(false);
  const remove = useApiMutation(() => removeItem(item._id), { gone, onSuccess: () => navigate(listTo, { replace: true }) });

  return (
    <>
      <PageHeader
        title={<Box component="span" sx={{ overflowWrap: 'anywhere' }}>{name}</Box>}
        subtitle={`Last update ${formatDateTime(item.updatedAt)}`}
        breadcrumbs={breadcrumbs}
        actions={
          <>
            <Button component={RouterLink} to={editTo} variant="contained" startIcon={<Pencil size={18} />}>Edit</Button>
            <Button color="error" variant="outlined" startIcon={<Trash2 size={18} />} onClick={() => setDeleting(true)}>Delete</Button>
          </>
        }
      />
      {error && <RefreshWarning error={error} onRetry={onRetry} sx={{ mb: 2 }} />}
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: 'minmax(0,1fr)', lg: 'minmax(0,2fr) minmax(0,1fr)' }, alignItems: 'start' }}>
        <Box sx={{ display: 'grid', gap: 2 }}>{main}</Box>
        <Box sx={{ display: 'grid', gap: 2 }}>{side}</Box>
      </Box>
      <ConfirmDialog
        open={deleting}
        title={`Delete this ${noun}?`}
        message={deleteMessage}
        loading={remove.isPending}
        onConfirm={() => remove.mutate(undefined, { onError: () => setDeleting(false) })}
        onClose={() => setDeleting(false)}
      />
    </>
  );
}

/** Shows the error or the skeleton until `query` has data, then `children(data)`. */
export function ViewLoader({ query, title, breadcrumbs, listTo, listName, children }) {
  if (query.error && !query.data) {
    return <PageError title={title} breadcrumbs={breadcrumbs} error={query.error} onRetry={query.refetch} backTo={listTo} backLabel={`Back to ${listName}`} />;
  }
  if (!query.data) return <ViewPageSkeleton />;
  return children(query.data);
}
