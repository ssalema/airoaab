import { Chip } from '@mui/material';
import { EMAIL_STATUS_META, STATUS_META } from '../../config/constants';

const chip = (meta, status) => <Chip size="small" label={meta[status]?.label ?? status} color={meta[status]?.color ?? 'default'} sx={{ minWidth: 80 }} />;

/** Status of an inbox record. */
export const StatusChip = ({ status }) => chip(STATUS_META, status);
/** Whether an email was sent. */
export const EmailStatusChip = ({ status }) => chip(EMAIL_STATUS_META, status);

/** Shown or hidden on the website. */
export const VisibilityChip = ({ visible, on = 'Active', off = 'Inactive' }) => (
  <Chip size="small" variant="outlined" label={visible ? on : off} color={visible ? 'success' : 'default'} sx={{ minWidth: 80 }} />
);
