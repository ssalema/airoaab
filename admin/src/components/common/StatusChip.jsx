import { Chip } from '@mui/material';
import { EMAIL_STATUS_META, STATUS_META } from '../../config/constants';

const chip = (meta, status) => <Chip size="small" label={meta[status]?.label ?? status} color={meta[status]?.color ?? 'default'} sx={{ minWidth: 80 }} />;

export const StatusChip = ({ status }) => chip(STATUS_META, status);
export const EmailStatusChip = ({ status }) => chip(EMAIL_STATUS_META, status);

export const VisibilityChip = ({ visible }) => (
  <Chip size="small" variant="outlined" label={visible ? 'Published' : 'Not published'} color={visible ? 'success' : 'default'} sx={{ minWidth: 80 }} />
);
