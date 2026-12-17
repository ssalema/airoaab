import { Controller } from 'react-hook-form';
import { Autocomplete, TextField } from '@mui/material';

/** Text with suggestions; new values can be typed. `multiple` keeps a list (Enter or comma adds one). */
export function ChipsField({ control, name, label, options = [], multiple = false, error, helperText, required, maxLength = 60 }) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { value, onChange, onBlur, ref } }) => {
        const add = (text) => {
          const next = text.trim().slice(0, maxLength);
          if (next && !value.includes(next)) onChange([...value, next]);
        };
        return (
          <Autocomplete
            freeSolo
            multiple={multiple}
            options={options}
            value={value}
            filterSelectedOptions={multiple}
            autoSelect={false}
            onChange={(_, next) => onChange(multiple ? [...new Set(next.map((v) => v.trim()).filter(Boolean))] : (next ?? ''))}
            onInputChange={(_, text, reason) => !multiple && reason === 'input' && onChange(text)}
            onBlur={onBlur}
            renderInput={(params) => (
              <TextField
                {...params}
                inputRef={ref}
                label={label}
                required={required}
                error={Boolean(error)}
                helperText={error?.message ?? helperText}
                onKeyDown={(e) => {
                  if (multiple && e.key === ',') {
                    e.preventDefault();
                    add(e.target.value);
                    // Clears what was typed, the way the field does after Enter.
                    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
                    setter.call(e.target, '');
                    e.target.dispatchEvent(new Event('input', { bubbles: true }));
                  }
                }}
                onBlur={(e) => multiple && add(e.target.value)}
              />
            )}
          />
        );
      }}
    />
  );
}
