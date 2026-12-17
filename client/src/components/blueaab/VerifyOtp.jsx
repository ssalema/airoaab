import { useState } from 'react';
import { useCaptcha } from '../../hooks/useCaptcha.js';
import { clock, useSecondsLeft } from '../../hooks/useSecondsLeft.js';
import { api } from '../../lib/api.js';
import { Field } from '../forms/Field.jsx';
import { ErrorBox } from '../forms/RequestPage.jsx';

/** Uses this device's clock from when the OTP was sent, so a wrong clock does not matter. */
const deadlines = ({ challenge, sentTo, expiresIn, resendIn }) => {
  const now = Date.now();
  return { challenge, sentTo, expiresAt: now + expiresIn * 1000, resendAt: now + resendIn * 1000 };
};

/** The OTP from the email. `children` shows who it was sent for. */
export function VerifyOtp({ sent, onResend, onVerified, onBack, backLabel, children }) {
  const [current, setCurrent] = useState(() => deadlines(sent));
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [failure, setFailure] = useState('');
  const [blocked, setBlocked] = useState(false);
  const [resent, setResent] = useState(false);
  const [busy, setBusy] = useState('');
  const captcha = useCaptcha();
  const left = useSecondsLeft(current.expiresAt);
  const wait = useSecondsLeft(current.resendAt);
  const expired = left === 0;

  /** Shows a failure. After too many wrong OTPs, only a new one helps, once the wait is over. */
  function fail(err) {
    if (err.status === 410 || err.retryAfter) {
      setCurrent((c) => ({ ...c, ...(err.status === 410 && { expiresAt: 0 }), ...(err.retryAfter && { resendAt: Date.now() + err.retryAfter * 1000 }) }));
    }
    setBlocked(Boolean(err.retryAfter));
    setFailure(err.message);
  }

  async function submit(e) {
    e.preventDefault();
    if (expired || busy) return;
    if (!/^\d{6}$/.test(code)) {
      setError(code ? 'Enter the 6-digit OTP' : 'OTP is required');
      return;
    }
    setBusy('verify');
    setError('');
    setFailure('');
    try {
      onVerified(await api.verifyCustomer({ challenge: current.challenge, code }));
    } catch (err) {
      if (err.status === 400) setError(err.fields[0]?.message ?? err.message);
      else fail(err);
      if (err.retryAfter) setCurrent((c) => ({ ...c, expiresAt: 0 }));
      setCode('');
      setBusy('');
    }
  }

  async function resend() {
    setBusy('resend');
    setError('');
    setFailure('');
    setResent(false);
    try {
      setCurrent(deadlines(await onResend(await captcha.token())));
      setBlocked(false);
      setCode('');
      setResent(true);
    } catch (err) {
      fail(err);
    } finally {
      setBusy('');
    }
  }

  const blockEnded = blocked && wait === 0;
  return (
    <form onSubmit={submit} noValidate>
      {children}
      {resent && !expired && <div className="alert alert-info" role="status">A new OTP has been sent. Please use the one in the latest email.</div>}
      {expired && !failure && <div className="alert alert-info" role="status">This OTP has expired. Please request a new one.</div>}
      {blockEnded ? <div className="alert alert-info" role="status">You can request a new OTP now.</div> : <ErrorBox>{failure}</ErrorBox>}
      <Field
        label="OTP"
        required
        autoFocus
        inputMode="numeric"
        autoComplete="one-time-code"
        placeholder="6-digit OTP"
        maxLength={6}
        value={code}
        onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
        error={expired ? undefined : error}
        hint={expired ? undefined : `Sent to your registered email address ${current.sentTo}. It expires in ${clock(left)}.`}
        disabled={expired}
      />
      <button type="submit" className="btn btn-primary btn-lg w-100" disabled={expired || Boolean(busy)}>
        {busy === 'verify' ? 'Verifying…' : 'Verify'}
      </button>
      <div ref={captcha.ref} className="mt-3" />
      <button type="button" className="btn btn-outline-primary w-100" onClick={resend} disabled={wait > 0 || Boolean(busy)}>
        {busy === 'resend' ? 'Sending…' : wait > 0 ? `Resend OTP in ${clock(wait)}` : 'Resend OTP'}
      </button>
      <button type="button" className="btn btn-outline-secondary w-100 mt-2" onClick={onBack} disabled={Boolean(busy)}>{backLabel}</button>
      <p className="small text-muted text-center mt-4 mb-0">No email? Check your spam folder. If you no longer use this email address, please contact us.</p>
    </form>
  );
}
