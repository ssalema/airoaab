import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { newRequestId } from '../utils/requestId.js';

/** A validated form that shows the server's field errors and is safe to send again after a lost connection. */
export function useRequestForm({ schema, defaultValues, submit, onDone }) {
  const form = useForm({ resolver: zodResolver(schema), defaultValues });
  const [requestId] = useState(newRequestId);
  const [error, setError] = useState('');
  const [progress, setProgress] = useState(0);

  const onSubmit = form.handleSubmit(async (values) => {
    setError('');
    setProgress(0);
    try {
      onDone(await submit({ ...values, requestId }, setProgress));
    } catch (err) {
      const known = (err.fields ?? []).filter(({ field }) => field in defaultValues);
      known.forEach(({ field, message }, i) => form.setError(field, { message }, { shouldFocus: i === 0 }));
      setError(err.message);
    }
  });

  return { form, onSubmit, error, progress, sending: form.formState.isSubmitting };
}
