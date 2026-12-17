import { Search } from 'lucide-react';
import { useState } from 'react';
import { useCustomer } from '../../hooks/useCustomer.js';
import { api } from '../../lib/api.js';
import { Field } from '../forms/Field.jsx';

const ASK = {
  mobile: { label: 'Mobile Number', missing: 'Mobile number is required', props: { type: 'tel', inputMode: 'tel', autoComplete: 'tel', maxLength: 20 } },
  customerId: {
    label: 'Customer ID',
    missing: 'Customer ID is required',
    props: { placeholder: 'CUST/26-27/000001', autoCapitalize: 'characters', autoComplete: 'off', spellCheck: false, maxLength: 40 },
  },
};

/**
 * First step of every BlueAab form: finds the customer by mobile number or Customer ID.
 * A new mobile number goes to `onNew`, or shows `newError`.
 */
export function IdentifyCustomer({ by, initial = '', help, onNew, newError, children }) {
  const { signIn, expired } = useCustomer();
  const ask = ASK[by];
  const [value, setValue] = useState(initial);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const typed = value.trim();
    if (!typed) return setError(ask.missing);
    setBusy(true);
    setError('');
    try {
      const { exists, token, profile } = await api.lookupCustomer({ [by]: typed });
      if (exists) return signIn(token, profile);
      if (newError) setError(newError);
      return onNew?.(typed);
    } catch (err) {
      return setError(err.fields[0]?.message ?? err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      {expired && <div className="alert alert-info" role="status">Your session has ended. Please enter your details again to continue.</div>}
      <Field label={ask.label} required hint={help} value={value} onChange={(e) => setValue(e.target.value)} error={error} {...ask.props} />
      <button type="submit" className="request-submit" disabled={busy}>
        <Search size={18} className="me-2" aria-hidden="true" />
        {busy ? 'Checking…' : 'Continue'}
      </button>
      {typeof children === 'function' ? children(value.trim()) : children}
    </form>
  );
}
