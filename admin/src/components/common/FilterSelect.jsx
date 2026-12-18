import { MenuItem, TextField } from '@mui/material';

/** options = [{ value, label }] */
export function FilterSelect({ label, value, onChange, options, minWidth = 160 }) {
  // MUI hides an option whose value is '' unless displayEmpty is set, which leaves the field blank instead of showing "All".
  const hasEmpty = options.some((o) => o.value === '');
  return (
    <TextField
      select
      label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      slotProps={hasEmpty ? { select: { displayEmpty: true }, inputLabel: { shrink: true } } : undefined}
      sx={{ minWidth, flex: { xs: '1 1 140px', md: 'none' }, width: 'auto' }}
    >
      {options.map((o) => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
    </TextField>
  );
}
