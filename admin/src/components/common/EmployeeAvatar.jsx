import { Avatar, Box, Typography } from '@mui/material';
import { formatPhone, initials } from '../../utils/format';
import { imageUrl } from '../../utils/media';

/** Employee's photo, or their initials. */
export function EmployeeAvatar({ employee, size = 40 }) {
  return (
    <Avatar
      src={imageUrl(employee.photo, size) || undefined}
      alt={employee.name}
      sx={{ width: size, height: size, flexShrink: 0, bgcolor: 'primary.main', fontSize: Math.round(size / 2.6), fontWeight: 700 }}
    >
      {initials(employee.name || '?')}
    </Avatar>
  );
}

/** Photo, name and contact number on one line. `extra` goes after the name. */
export function EmployeeLabel({ employee, size = 32, extra, detail = formatPhone(employee.contactNumber) }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
      <EmployeeAvatar employee={employee} size={size} />
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="body2" component="div" sx={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {employee.name}
          {extra}
        </Typography>
        {detail && (
          <Typography variant="caption" color="text.secondary" component="div" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {detail}
          </Typography>
        )}
      </Box>
    </Box>
  );
}
