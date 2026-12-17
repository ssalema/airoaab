import { useState } from 'react';
import { Box, Button, Card, CircularProgress, Divider, TextField, Typography } from '@mui/material';
import { Trash2 } from 'lucide-react';
import { inboxApi } from '../../api/services';
import { useApiMutation } from '../../hooks/useApiMutation';
import { useReportDirty } from '../../hooks/useDirtyForms';
import { cardPadding } from '../../theme/theme';
import { formatDateTime } from '../../utils/format';
import { newRequestId } from '../../utils/requestId';
import { ActionIconButton } from '../../components/common/ActionIconButton';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { SectionHeader } from '../../components/common/SectionHeader';

/** Notes only the admin sees. */
export function RemarksCard({ type, record, onDirty }) {
  const [text, setText] = useState('');
  // Same id until saved, so a retry does not add it twice.
  const [requestId, setRequestId] = useState(newRequestId);
  const [deleting, setDeleting] = useState(null);
  const add = useApiMutation(() => inboxApi.addRemark(type, record._id, { text: text.trim(), requestId }), {
    onSuccess: () => {
      setText('');
      setRequestId(newRequestId());
    },
  });
  const remove = useApiMutation((id) => inboxApi.removeRemark(type, record._id, id), { onSuccess: () => setDeleting(null) });
  useReportDirty(onDirty, 'remark', Boolean(text.trim()) && !add.isPending);
  const remarks = [...record.remarks].reverse();

  return (
    <Card sx={{ p: cardPadding }}>
      <SectionHeader title="Internal remarks" subtitle="Only visible here, never to the customer." />
      <Box
        component="form"
        onSubmit={(e) => {
          e.preventDefault();
          if (text.trim()) add.mutate();
        }}
        sx={{ display: 'grid', gap: 1.25, justifyItems: 'end' }}
      >
        <TextField label="Add a remark" multiline minRows={2} maxRows={6} value={text} onChange={(e) => setText(e.target.value)} slotProps={{ htmlInput: { maxLength: 1000 } }} />
        <Button type="submit" variant="outlined" disabled={!text.trim() || add.isPending} startIcon={add.isPending ? <CircularProgress size={16} color="inherit" /> : null}>Add remark</Button>
      </Box>
      {remarks.map((r, i) => (
        <Box key={r._id}>
          <Divider sx={{ mt: i ? 0 : 1.5 }} />
          <Box sx={{ display: 'flex', gap: 1, py: 1.25 }}>
            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
              <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{r.text}</Typography>
              <Typography variant="caption" color="text.secondary">{r.byName} · {formatDateTime(r.at)}</Typography>
            </Box>
            <ActionIconButton title="Delete remark" color="error" onClick={() => setDeleting(r)}><Trash2 size={16} /></ActionIconButton>
          </Box>
        </Box>
      ))}
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this remark?"
        message="The remark will be deleted for good."
        loading={remove.isPending}
        onConfirm={() => remove.mutate(deleting._id)}
        onClose={() => setDeleting(null)}
      />
    </Card>
  );
}
