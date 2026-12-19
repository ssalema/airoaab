import { localPhone } from '../../utils/validation.js';
import { Field } from './Field.jsx';

/** 10-digit Indian number with a fixed +91 prefix. */
export function PhoneField({ registration, onChange = registration?.onChange, ...props }) {
  return (
    <Field
      type="tel"
      inputMode="numeric"
      autoComplete="tel"
      placeholder="9090909090"
      prefix="+91"
      registration={registration}
      // No maxLength: a pasted "+91 98765 43210" is trimmed here.
      onChange={(e) => {
        e.target.value = localPhone(e.target.value).slice(0, 10);
        onChange?.(e);
      }}
      {...props}
    />
  );
}
