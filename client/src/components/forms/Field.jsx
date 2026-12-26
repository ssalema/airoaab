import { useId } from 'react';
import { InfoTip } from './InfoTip.jsx';

/**
 * Label, control and error. `as`: input (default), textarea or select. `prefix`: fixed text before the input.
 * `tip`: text behind an info icon next to the label. `aside`: shown at the right end of the label's row.
 */
export function Field({ label, required, hint, tip, aside, error, as: Control = 'input', options = [], prefix, registration, ...props }) {
  const id = useId();
  const control = {
    id,
    className: `${Control === 'select' ? 'form-select' : 'form-control'}${error ? ' is-invalid' : ''}`,
    'aria-invalid': Boolean(error),
    'aria-required': required,
    'aria-describedby': [error && `${id}-error`, hint && `${id}-hint`, tip && `${id}-tip`].filter(Boolean).join(' ') || undefined,
    ...registration,
    ...props,
  };
  const heading = (
    <label htmlFor={id} className="form-label">
      {label}
      {required && <span className="required" aria-hidden="true"> *</span>}
    </label>
  );
  return (
    <div className="mb-3">
      {tip || aside ? (
        <div className="field-head">
          {heading}
          {tip && <InfoTip id={`${id}-tip`} label={label}>{tip}</InfoTip>}
          {aside}
        </div>
      ) : heading}
      {Control === 'select' ? (
        <select {...control}>
          <option value="">Select</option>
          {options.map((o) => {
            const { value, label: text } = typeof o === 'string' ? { value: o, label: o } : o;
            return <option key={value} value={value}>{text}</option>;
          })}
        </select>
      ) : prefix ? (
        <div className="input-group">
          <span className="input-group-text">{prefix}</span>
          <Control {...control} />
        </div>
      ) : (
        <Control {...control} />
      )}
      {error && <div id={`${id}-error`} className="invalid-feedback d-block">{error}</div>}
      {hint && <div id={`${id}-hint`} className="form-text">{hint}</div>}
    </div>
  );
}
