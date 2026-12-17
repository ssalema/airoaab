import { useId } from 'react';

/** Label, control and error. `as`: input (default), textarea or select. `prefix`: fixed text before the input. */
export function Field({ label, required, hint, error, as: Control = 'input', options = [], prefix, registration, ...props }) {
  const id = useId();
  const control = {
    id,
    className: `${Control === 'select' ? 'form-select' : 'form-control'}${error ? ' is-invalid' : ''}`,
    'aria-invalid': Boolean(error),
    'aria-required': required,
    'aria-describedby': [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(' ') || undefined,
    ...registration,
    ...props,
  };
  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label">
        {label}
        {required && <span className="required" aria-hidden="true"> *</span>}
      </label>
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
