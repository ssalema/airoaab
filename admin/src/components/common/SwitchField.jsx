import { Controller } from 'react-hook-form';
import { Box, FormControlLabel, Switch, Typography } from '@mui/material';

/** On / off setting with a short explanation, for react-hook-form. */
export function SwitchField({ control, name, label, hint }) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { value, onChange, ref } }) => (
        <FormControlLabel
          sx={{ m: 0, gap: 1, alignItems: 'flex-start', justifyContent: 'space-between' }}
          labelPlacement="start"
          control={<Switch checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} slotProps={{ input: { ref } }} sx={{ mt: -0.75, mr: -1 }} />}
          label={
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>{label}</Typography>
              {hint && <Typography variant="caption" color="text.secondary" component="div">{hint}</Typography>}
            </Box>
          }
        />
      )}
    />
  );
}
