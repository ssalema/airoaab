import { useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { contentApi } from '../../api/services';
import { queryKeys } from '../../api/queryKeys';
import { PageError } from '../common/PageError';
import { EditorPageSkeleton } from '../common/Skeletons';

/** Loads the item being edited (none on "new") and the suggestions, then shows `form`. */
export function ContentLoader({ kind, title, backTo, backLabel, form: Form }) {
  const { id } = useParams();
  // Always the latest saved version: editing an old copy could undo a newer change.
  const item = useQuery({ queryKey: queryKeys.contentItem(kind, id), queryFn: () => contentApi.get(kind, id).then((r) => r.data), enabled: Boolean(id), refetchOnMount: 'always', gcTime: 0 });
  const options = useQuery({ queryKey: queryKeys.contentOptions(kind), queryFn: () => contentApi.options(kind).then((r) => r.data) });
  const error = item.error ?? options.error;
  if (error) return <PageError title={title} error={error} onRetry={() => Promise.all([id && item.refetch(), options.refetch()])} backTo={backTo} backLabel={backLabel} />;
  if ((id && !item.data) || !options.data) return <EditorPageSkeleton />;
  return <Form item={item.data} options={options.data} />;
}
