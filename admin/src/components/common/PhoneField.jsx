import { InputAdornment, TextField } from '@mui/material';
import { toLocalContact } from '../../utils/format';

export const CONTACT_PATTERN = /^[6-9]\d{9}$/;

/** 10-digit Indian number with a fixed +91 prefix. */
export function PhoneField({ label = 'Contact number', registration, error, ...rest }) {
  const { ref, onChange, ...field } = registration;
  return (
    <TextField
      {...rest}
      {...field}
      // On the <input>, so setFocus() works.
      inputRef={ref}
      label={label}
      type="tel"
      placeholder="9876543210"
      error={Boolean(error)}
      helperText={error?.message}
      onChange={(e) => {
        e.target.value = toLocalContact(e.target.value).slice(0, 10);
        onChange(e);
      }}
      slotProps={{
        input: {
          startAdornment: (
            <InputAdornment
              position="start"
              sx={{ alignSelf: 'stretch', height: 'auto', maxHeight: 'none', m: 0, mr: 1.5, pr: 1.5, borderRight: 1, borderColor: 'divider' }}
            >
              +91
            </InputAdornment>
          ),
        },
        // No maxLength: onChange trims a pasted "+91 98765 43210".
        htmlInput: { inputMode: 'numeric' },
      }}
    />
  );
}
