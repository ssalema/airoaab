import { useState } from 'react';
import { IconButton, InputAdornment, TextField } from '@mui/material';
import { Eye, EyeOff } from 'lucide-react';

/** Password input with a show / hide button. `registration` comes from react-hook-form's register(). */
export function PasswordField({ registration, error, startAdornment, ...rest }) {
  const [visible, setVisible] = useState(false);
  return (
    <TextField
      {...rest}
      {...registration}
      type={visible ? 'text' : 'password'}
      error={Boolean(error)}
      helperText={error?.message}
      slotProps={{
        input: {
          startAdornment,
          endAdornment: (
            <InputAdornment position="end">
              <IconButton onClick={() => setVisible((v) => !v)} edge="end" aria-label={visible ? 'Hide password' : 'Show password'}>
                {visible ? <EyeOff size={18} /> : <Eye size={18} />}
              </IconButton>
            </InputAdornment>
          ),
        },
      }}
    />
  );
}
