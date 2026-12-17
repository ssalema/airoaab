import { MenuItem, TextField } from '@mui/material';

/** Filter or sort drop-down of a list toolbar. options = [{ value, label }] */
export function FilterSelect({ label, value, onChange, options, minWidth = 160 }) {
  return (
    <TextField select label={label} value={value} onChange={(e) => onChange(e.target.value)} sx={{ minWidth, flex: { xs: '1 1 140px', md: 'none' }, width: 'auto' }}>
      {options.map((o) => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
    </TextField>
  );
}
