import { Box, Button, Card, Chip, Link, Typography } from '@mui/material';
import { Phone } from 'lucide-react';
import { WhatsAppIcon } from '../../components/common/WhatsAppIcon';
import { cardPadding } from '../../theme/theme';
import { formatDateTime, formatPhone, toLocalContact } from '../../utils/format';
import { EmployeeAvatar } from '../../components/common/EmployeeAvatar';
import { Field } from '../../components/common/DetailParts';
import { SectionHeader } from '../../components/common/SectionHeader';

/** Employee who visits the customer for this ticket. */
export function AssigneeCard({ assignee }) {
  const phone = toLocalContact(assignee.contactNumber);
  return (
    <Card sx={{ p: cardPadding }}>
      <SectionHeader
        title="Assigned employee"
        action={
          phone && (
            <>
              <Button size="small" href={`tel:+91${phone}`} startIcon={<Phone size={16} />}>Call</Button>
              <Button size="small" color="secondary" href={`https://wa.me/91${phone}`} target="_blank" rel="noopener noreferrer" startIcon={<WhatsAppIcon size={16} />}>WhatsApp</Button>
            </>
          )
        }
      />
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
        <EmployeeAvatar employee={assignee} size={48} />
        <Box sx={{ minWidth: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            <Typography variant="body2" sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{assignee.name}</Typography>
            {assignee.removed ? <Chip size="small" label="Deleted" /> : !assignee.isActive && <Chip size="small" label="Inactive" />}
          </Box>
          <Typography variant="caption" color="text.secondary" component="div">
            Assigned {formatDateTime(assignee.assignedAt)}{assignee.byName ? ` by ${assignee.byName}` : ''}
          </Typography>
        </Box>
      </Box>
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: '1fr' }}>
        <Field label="Contact number">{formatPhone(assignee.contactNumber)}</Field>
        <Field label="Email">{assignee.email && <Link href={`mailto:${assignee.email}`}>{assignee.email}</Link>}</Field>
      </Box>
    </Card>
  );
}
