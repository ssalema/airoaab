import { Button, CircularProgress, DialogActions } from '@mui/material';

/** No Cancel button: the ✕ closes the dialog. */
export function DialogFooter({
  confirmLabel,
  onConfirm,
  color = 'primary',
  loading = false,
  disabled = false,
}) {
  return (
    <DialogActions>
      <Button
        sx={{ width: { xs: '100%', sm: 'auto' } }}
        type="button"
        onClick={onConfirm}
        variant="contained"
        color={color}
        disabled={loading || disabled}
        startIcon={loading ? <CircularProgress size={16} color="inherit" /> : null}
      >
        {confirmLabel}
      </Button>
    </DialogActions>
  );
}
