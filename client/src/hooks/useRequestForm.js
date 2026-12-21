import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { clearDrafts, readDraft, saveDraft } from '../lib/formDraft.js';
import { newRequestId } from '../utils/requestId.js';

/**
 * Form with validation, server errors and safe retries.
 * `draft` names the saved copy of the typed text.
 */
export function useRequestForm({ schema, defaultValues, draft, submit, onDone, clearOnLeave = false }) {
  const [initial] = useState(() => readDraft(draft, defaultValues));
  const form = useForm({ resolver: zodResolver(schema), defaultValues: initial });
  const [requestId] = useState(newRequestId);
  const [error, setError] = useState('');
  const [progress, setProgress] = useState(0);
  // Wait while a photo is being resized, or it would be left out.
  const [reading, setReading] = useState(false);
  // Stay busy after success, while the next page opens.
  const [sent, setSent] = useState(false);

  const { watch } = form;
  useEffect(() => {
    const subscription = watch((values) => saveDraft(draft, values));
    return () => {
      subscription.unsubscribe();
      // Leaving the form (Back, another page) starts it empty next time; a reload still keeps the draft.
      if (clearOnLeave) clearDrafts(draft);
    };
  }, [watch, draft, clearOnLeave]);

  const onSubmit = form.handleSubmit(async (values) => {
    setError('');
    setProgress(0);
    try {
      const result = await submit({ ...values, requestId }, setProgress);
      setSent(true);
      clearDrafts(draft);
      onDone(result);
    } catch (err) {
      const known = (err.fields ?? []).filter(({ field }) => field in defaultValues);
      known.forEach(({ field, message }, i) => form.setError(field, { message }, { shouldFocus: i === 0 }));
      setError(err.message);
    }
  });

  return { form, onSubmit, error, progress, reading, setReading, sending: sent || form.formState.isSubmitting };
}
