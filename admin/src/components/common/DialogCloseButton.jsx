import { IconButton } from '@mui/material';
import { X as CloseRoundedIcon } from 'lucide-react';

/** Give the DialogTitle `pr: 7`, so the title does not overlap this button. */
export function DialogCloseButton({ onClose, disabled = false }) {
  return (
    <IconButton onClick={onClose} disabled={disabled} aria-label="Close" sx={{ position: 'absolute', right: 12, top: 12, color: 'text.secondary' }}>
      <CloseRoundedIcon size={20} />
    </IconButton>
  );
}
