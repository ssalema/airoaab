import { useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { contentApi } from '../../api/services';
import { queryKeys } from '../../api/queryKeys';
import { PageError } from '../common/PageError';
import { EditorPageSkeleton } from '../common/Skeletons';

/** Loads the item and the suggestions, then shows `form`. */
export function ContentLoader({ kind, title, listName, backTo, form: Form }) {
  const { id } = useParams();
  // Always fetch the latest version, so newer changes are not overwritten.
  const item = useQuery({ queryKey: queryKeys.contentItem(kind, id), queryFn: () => contentApi.get(kind, id).then((r) => r.data), enabled: Boolean(id), refetchOnMount: 'always' });
  const options = useQuery({ queryKey: queryKeys.contentOptions(kind), queryFn: () => contentApi.options(kind).then((r) => r.data) });
  const error = item.error ?? options.error;
  if (error) return <PageError title={title} breadcrumbs={[{ label: listName, to: backTo }, { label: title }]} error={error} onRetry={() => Promise.all([id && item.refetch(), options.refetch()])} backTo={backTo} backLabel={`Back to ${listName}`} />;
  // The view page may have cached it: wait for the fresh copy.
  if ((id && (!item.data || !item.isFetchedAfterMount)) || !options.data) return <EditorPageSkeleton />;
  return <Form item={item.data} options={options.data} />;
}
