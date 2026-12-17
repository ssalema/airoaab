import { Button, CircularProgress } from '@mui/material';
import { Save } from 'lucide-react';

export function SaveButton({ label = 'Save changes', icon: Icon = Save, saving = false, disabled = false }) {
  return (
    <Button
      type="submit"
      variant="contained"
      disabled={saving || disabled}
      startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <Icon size={18} />}
      sx={{ justifySelf: { sm: 'start' } }}
    >
      {label}
    </Button>
  );
}
