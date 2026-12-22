import { useState } from 'react';
import { useFormOptions } from '../../hooks/queries.js';
import { useCaptcha } from '../../hooks/useCaptcha.js';
import { useCustomer } from '../../hooks/useCustomer.js';
import { clock, useSecondsLeft } from '../../hooks/useSecondsLeft.js';
import { api } from '../../lib/api.js';
import { Field } from '../forms/Field.jsx';
import { PhoneField } from '../forms/PhoneField.jsx';
import { VerifyOtp } from './VerifyOtp.jsx';

const ASK = {
  contactNumber: { label: 'Contact Number', missing: 'Contact number is required', Input: PhoneField },
  customerId: {
    label: 'Customer ID',
    missing: 'Customer ID is required',
    Input: Field,
    // The placeholder comes from Numbering settings: see `placeholder` below.
    props: { autoCapitalize: 'characters', autoComplete: 'off', spellCheck: false, maxLength: 40 },
  },
};
const PENDING = 'Your product registration is still being reviewed. You can continue here once it is approved and your Customer ID is issued.';

/**
 * Finds a registered customer by contact number or Customer ID and opens their profile with an emailed OTP.
 * `newError` is shown for a contact number that is not registered.
 */
export function IdentifyCustomer({ by, initial = '', help, newError, children }) {
  const { signIn, expired } = useCustomer();
  const ask = ASK[by];
  const [value, setValue] = useState(initial);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(null);
  const [retryAt, setRetryAt] = useState(0);
  const wait = useSecondsLeft(retryAt);
  const captcha = useCaptcha();
  const { data: options } = useFormOptions();
  // Empty until it loads, so a wrong prefix never shows.
  const props = by === 'customerId' ? { ...ask.props, placeholder: options?.customerIdExample ?? '' } : ask.props;

  const typed = value.trim();
  const send = async (token) => {
    const result = await api.lookupCustomer({ [by]: typed }, token);
    if (!result.exists) throw Object.assign(new Error(result.pending ? PENDING : newError), { fields: [] });
    return result;
  };

  async function submit(e) {
    e.preventDefault();
    if (!typed) return setError(ask.missing);
    setBusy(true);
    setError('');
    try {
      return setSent(await send(await captcha.token()));
    } catch (err) {
      if (err.retryAfter) setRetryAt(Date.now() + err.retryAfter * 1000);
      return setError(err.fields[0]?.message ?? err.message);
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <VerifyOtp sent={sent} onResend={send} onVerified={({ token, profile }) => signIn(token, profile)} onBack={() => setSent(null)} backLabel={`Change ${ask.label}`}>
        <ask.Input label={ask.label} value={value} readOnly {...props} />
      </VerifyOtp>
    );
  }
  return (
    <form onSubmit={submit} noValidate>
      {expired && <div className="alert alert-info" role="status">Your session has ended. Please enter your details again to continue.</div>}
      <ask.Input
        label={ask.label}
        required
        hint={help}
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          // The wait belongs to the number typed before.
          setRetryAt(0);
        }}
        error={error}
        {...props}
      />
      <div ref={captcha.ref} />
      <button type="submit" className="btn btn-primary btn-lg w-100" disabled={busy || wait > 0}>
        <i className="fas fa-paper-plane me-2" aria-hidden="true"></i>
        {busy ? 'Sending…' : wait > 0 ? `Send OTP in ${clock(wait)}` : 'Send OTP'}
      </button>
      {typeof children === 'function' ? children(typed) : children}
    </form>
  );
}
