import { useState } from 'react';
import { contentApi } from '../api/services';
import { queryKeys } from '../api/queryKeys';
import { applyServerErrors } from '../utils/errors';
import { newRequestId } from '../utils/requestId';
import { useApiMutation } from './useApiMutation';
import { useSavedRedirect } from './useSavedRedirect';

/**
 * Save, delete and picture logic of an editor. `kind`: portfolio | blog | testimonial
 * Saving returns to `backTo`; deleting to `listTo`. `needsPicture`: false for items without an image.
 */
export function useContentEditor({ kind, item, form, backTo, listTo = backTo, toBody, needsPicture = true }) {
  // Newly chosen picture: { file, url }
  const [picture, setPicture] = useState(null);
  const [reading, setReading] = useState(false);
  const [progress, setProgress] = useState(null);
  // Lets the server refuse the save if the item changed meanwhile.
  const [updatedAt] = useState(item?.updatedAt);
  // Same id on every attempt, so a retry does not add it twice.
  const [requestId] = useState(newRequestId);
  const { saved, leaveTo } = useSavedRedirect();

  const save = useApiMutation(
    (values) => {
      const body = { ...toBody(values), updatedAt };
      setProgress(picture ? 0 : null);
      return item ? contentApi.update(kind, item._id, body, picture?.file, setProgress) : contentApi.create(kind, { ...body, requestId }, picture?.file, setProgress);
    },
    { onSuccess: () => leaveTo(backTo) },
  );
  const remove = useApiMutation(() => contentApi.remove(kind, item._id), { gone: queryKeys.contentItem(kind, item?._id), onSuccess: () => leaveTo(listTo) });

  const submit = form.handleSubmit((values) => {
    if (needsPicture && !picture && !item?.image?.url) {
      form.setError('image', { type: 'custom', message: 'Please add an image' });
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
    reading,
    setReading,
    picture: picture?.url ?? '',
    pickPicture: (file) => {
      if (picture) URL.revokeObjectURL(picture.url);
      setPicture({ file, url: URL.createObjectURL(file) });
      form.clearErrors('image');
    },
  };
}
