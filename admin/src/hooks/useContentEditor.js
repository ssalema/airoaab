import { useState } from 'react';
import { contentApi } from '../api/services';
import { queryKeys } from '../api/queryKeys';
import { applyServerErrors } from '../utils/errors';
import { useApiMutation } from './useApiMutation';
import { useSavedRedirect } from './useSavedRedirect';

/** Saving, deleting and the picture of a portfolio project or blog post. `kind`: portfolio | blog. */
export function useContentEditor({ kind, item, form, backTo, toBody }) {
  // A newly chosen picture: { file, url }. The saved one stays until then.
  const [picture, setPicture] = useState(null);
  const [progress, setProgress] = useState(null);
  const { saved, leaveTo } = useSavedRedirect();
  const onSuccess = () => leaveTo(backTo);

  const save = useApiMutation(
    (values) => {
      const body = toBody(values);
      setProgress(picture ? 0 : null);
      return item ? contentApi.update(kind, item._id, body, picture?.file, setProgress) : contentApi.create(kind, body, picture?.file, setProgress);
    },
    { onSuccess },
  );
  const remove = useApiMutation(() => contentApi.remove(kind, item._id), { gone: queryKeys.contentItem(kind, item?._id), onSuccess });

  const submit = form.handleSubmit((values) => {
    if (!picture && !item?.image?.url) {
      form.setError('image', { type: 'custom', message: 'Please add a picture' });
      return undefined;
    }
    return save.mutateAsync(values).catch((error) => applyServerErrors(error, form.setError));
  });

  return {
    submit,
    progress,
    saving: save.isPending,
    dirty: !saved && (form.formState.isDirty || Boolean(picture)),
    remove,
    picture: picture?.url ?? '',
    pickPicture: (file) => {
      if (picture) URL.revokeObjectURL(picture.url);
      setPicture({ file, url: URL.createObjectURL(file) });
      form.clearErrors('image');
    },
  };
}
