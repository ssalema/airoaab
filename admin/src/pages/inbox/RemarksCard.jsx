import { useState } from 'react';
import { Box, Button, Card, CircularProgress, Divider, TextField, Typography } from '@mui/material';
import { Trash2 } from 'lucide-react';
import { inboxApi } from '../../api/services';
import { useApiMutation } from '../../hooks/useApiMutation';
import { cardPadding } from '../../theme/theme';
import { formatDateTime } from '../../utils/format';
import { ActionIconButton } from '../../components/common/ActionIconButton';
import { SectionHeader } from '../../components/common/SectionHeader';

/** Notes only the admin sees. */
export function RemarksCard({ type, record }) {
  const [text, setText] = useState('');
  const add = useApiMutation(() => inboxApi.addRemark(type, record._id, text.trim()), { onSuccess: () => setText('') });
  const remove = useApiMutation((id) => inboxApi.removeRemark(type, record._id, id));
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
            <ActionIconButton title="Delete remark" loading={remove.isPending && remove.variables === r._id} onClick={() => remove.mutate(r._id)}><Trash2 size={15} /></ActionIconButton>
          </Box>
        </Box>
      ))}
    </Card>
  );
}
