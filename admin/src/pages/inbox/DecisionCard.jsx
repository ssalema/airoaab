import { useState } from 'react';
import { Box, Button, Card, TextField, Typography } from '@mui/material';
import { Check, X } from 'lucide-react';
import { inboxApi } from '../../api/services';
import { REASON_LABELS } from '../../config/constants';
import { useApiMutation } from '../../hooks/useApiMutation';
import { useReportDirty } from '../../hooks/useDirtyForms';
import { cardPadding } from '../../theme/theme';
import { formatDateTime } from '../../utils/format';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { SectionHeader } from '../../components/common/SectionHeader';

const ACTIONS = {
  approved: { label: 'Approve', tone: 'success', icon: Check, title: 'Approve this change?', message: 'The customer profile gets the new details now, and the customer is told by email.' },
  rejected: { label: 'Reject', tone: 'error', icon: X, title: 'Reject this change?', message: 'The customer profile stays as it is, and the customer is told by email.' },
};

/** Approves or rejects an update request, once. */
export function DecisionCard({ record, onDirty }) {
  const [note, setNote] = useState('');
  const [choice, setChoice] = useState(null);
  const [missing, setMissing] = useState(false);
  const save = useApiMutation((status) => inboxApi.setStatus('updates', record._id, { status, note }));
  useReportDirty(onDirty, 'decision', record.status === 'pending' && Boolean(note.trim()) && !save.isPending);

  if (record.status !== 'pending') {
    return (
      <Card sx={{ p: cardPadding }}>
        <SectionHeader title="Decision" />
        <Typography variant="body2">{record.status === 'approved' ? 'Approved' : 'Rejected'} by {record.decidedBy} on {formatDateTime(record.decidedAt)}.</Typography>
        {record.statusReason && <Typography variant="body2" sx={{ mt: 1, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{REASON_LABELS[record.status]}: {record.statusReason}</Typography>}
      </Card>
    );
  }
  const { label, tone, icon, title, message } = ACTIONS[choice] ?? ACTIONS.approved;
  return (
    <Card sx={{ p: cardPadding }}>
      <SectionHeader title="Decision" subtitle="Nothing changes in the customer profile until you approve." />
      <Box sx={{ display: 'grid', gap: 2 }}>
        <TextField
          label="Message or reason"
          multiline
          rows={3}
          value={note}
          onChange={(e) => {
            setNote(e.target.value);
            setMissing(false);
          }}
          error={missing}
          helperText={missing ? 'Enter the reason for the rejection' : 'Required to reject. The customer sees it in the email and in their request history.'}
          slotProps={{ htmlInput: { maxLength: 500 } }}
        />
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
          <Button variant="outlined" color="error" startIcon={<X size={18} />} onClick={() => (note.trim() ? setChoice('rejected') : setMissing(true))}>Reject</Button>
          <Button variant="contained" startIcon={<Check size={18} />} onClick={() => setChoice('approved')}>Approve</Button>
        </Box>
      </Box>
      <ConfirmDialog
        open={Boolean(choice)}
        title={title}
        message={message}
        confirmLabel={label}
        tone={tone}
        icon={icon}
        loading={save.isPending}
        onConfirm={() => save.mutate(choice, { onSettled: () => setChoice(null) })}
        onClose={() => setChoice(null)}
      />
    </Card>
  );
}
