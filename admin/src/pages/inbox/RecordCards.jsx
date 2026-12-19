import { useState } from 'react';
import { Link as RouterLink } from 'react-router';
import { Box, Card, Divider, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { Mail, RotateCw } from 'lucide-react';
import { inboxApi } from '../../api/services';
import { ROUTES, STATUS_META } from '../../config/constants';
import { useApiMutation } from '../../hooks/useApiMutation';
import { cardPadding, radius } from '../../theme/theme';
import { formatDateTime } from '../../utils/format';
import { ActionIconButton } from '../../components/common/ActionIconButton';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { SectionHeader } from '../../components/common/SectionHeader';
import { EmailStatusChip, StatusChip } from '../../components/common/StatusChip';

/** [key in `linked`, inbox section, label] */
const LINKED = [
  ['registration', 'registrations', 'Product registration'],
  ['installations', 'installations', 'Installation ticket'],
  ['services', 'services', 'Service ticket'],
];

/** Other records of the same product. */
export function LinkedCard({ linked }) {
  const items = LINKED.flatMap(([key, type, label]) => [linked[key] ?? []].flat().map((r) => ({ ...r, type, label })));
  return (
    <Card sx={{ p: cardPadding }}>
      <SectionHeader title="Linked records" />
      {!items.length && <Typography variant="body2" color="text.secondary">No linked requests yet.</Typography>}
      {items.map((r, i) => (
        <Box key={r._id}>
          {i > 0 && <Divider />}
          <Box
            component={RouterLink}
            to={ROUTES.inboxRecord(r.type, r._id)}
            sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, p: 1, mx: -1, borderRadius: radius.md, color: 'inherit', textDecoration: 'none', '&:hover': { bgcolor: 'action.hover' } }}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="caption" color="text.secondary">{r.label}</Typography>
              <Typography variant="body2" sx={{ fontWeight: 600, color: 'primary.main' }}>{r.number ?? `${r.modelNumber} · ${r.serialNumber}`}</Typography>
            </Box>
            <StatusChip status={r.status} />
          </Box>
        </Box>
      ))}
    </Card>
  );
}

/** Colour of a timeline dot: the current step takes its status colour, every earlier step is done. */
const stepColor = (t, h, current) => {
  const key = current && !h.received ? STATUS_META[h.status]?.color : 'success';
  return t.palette[key]?.main ?? t.palette.grey[500];
};

export function HistoryCard({ record }) {
  const entries = [...[...record.statusHistory].reverse(), { at: record.createdAt, received: true }];
  return (
    <Card sx={{ p: cardPadding }}>
      <SectionHeader title="Status history" />
      <Box component="ol" sx={{ listStyle: 'none', p: 0, m: 0 }}>
        {entries.map((h, i) => (
          <Box component="li" key={i} sx={{ display: 'flex', gap: 1.5 }}>
            {/* Dot, then a line down to the next (older) step's dot. */}
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0, width: 10 }}>
              <Box
                sx={(t) => ({
                  width: 10,
                  height: 10,
                  mt: 0.75,
                  flexShrink: 0,
                  borderRadius: radius.round,
                  bgcolor: stepColor(t, h, i === 0),
                  boxShadow: i === 0 ? `0 0 0 3px ${alpha(stepColor(t, h, true), 0.2)}` : 'none',
                })}
              />
              {i < entries.length - 1 && <Box sx={{ width: 2, flexGrow: 1, mb: -0.75, bgcolor: 'success.main' }} />}
            </Box>
            <Box sx={{ minWidth: 0, pb: i < entries.length - 1 ? 1.5 : 0 }}>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>{h.received ? 'Received from the website' : STATUS_META[h.status]?.label}</Typography>
              {h.note && <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{h.note}</Typography>}
              <Typography variant="caption" color="text.secondary">{[h.byName, formatDateTime(h.at)].filter(Boolean).join(' · ')}</Typography>
            </Box>
          </Box>
        ))}
      </Box>
    </Card>
  );
}

/** Emails about this record, with a button to send again. */
/** `recipient`: who the emails went to, for the texts. */
export function EmailsCard({ emails, title = 'Emails to the customer', recipient = 'the customer', emptyText = 'None. The customer did not give an email address.' }) {
  const [sending, setSending] = useState(null);
  const resend = useApiMutation((id) => inboxApi.resendEmail(id));
  return (
    <Card sx={{ p: cardPadding }}>
      <SectionHeader title={title} />
      {!emails.length && <Typography variant="body2" color="text.secondary">{emptyText}</Typography>}
      {emails.map((e, i) => (
        <Box key={e._id}>
          {i > 0 && <Divider />}
          <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start', py: 1.25 }}>
            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>{e.subject}</Typography>
              <Typography variant="caption" color="text.secondary" component="div" sx={{ overflowWrap: 'anywhere' }}>{e.to} · {formatDateTime(e.sentAt ?? e.createdAt)}</Typography>
              {e.lastError && e.status !== 'sent' && <Typography variant="caption" color="error" component="div" sx={{ overflowWrap: 'anywhere' }}>{e.lastError}</Typography>}
            </Box>
            <EmailStatusChip status={e.status} />
            <ActionIconButton title="Send again" disabled={['queued', 'sending'].includes(e.status)} disabledReason="Already on its way" onClick={() => setSending(e)}>
              <RotateCw size={16} />
            </ActionIconButton>
          </Box>
        </Box>
      ))}
      <ConfirmDialog
        open={Boolean(sending)}
        title="Send this email again?"
        message={`"${sending?.subject}" will be sent again to ${recipient}.`}
        confirmLabel="Send again"
        tone="primary"
        icon={Mail}
        loading={resend.isPending}
        onConfirm={() => resend.mutate(sending._id, { onSettled: () => setSending(null) })}
        onClose={() => setSending(null)}
      />
    </Card>
  );
}
