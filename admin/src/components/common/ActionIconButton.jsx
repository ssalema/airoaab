import { CircularProgress, IconButton, Stack, Tooltip } from '@mui/material';
import { control } from '../../theme/theme';

/** Icon button with a tooltip (`disabledReason` when disabled). Clicks do not reach the row. */
export function ActionIconButton({
  title,
  ariaLabel,
  onClick,
  color = 'default',
  size = 'sm',
  loading = false,
  disabled = false,
  disabledReason,
  children,
  ...rest
}) {
  const isDisabled = disabled || loading;
  const dimension = control[size];
  return (
    <Tooltip title={disabled && disabledReason ? disabledReason : title}>
      <span className="ActionIconButton-root" style={{ display: 'inline-flex', flexShrink: 0, alignSelf: 'center' }}>
        <IconButton
          {...rest}
          size="small"
          color={color}
          aria-label={ariaLabel ?? title}
          disabled={isDisabled}
          onClick={(e) => {
            e.stopPropagation();
            onClick?.(e);
          }}
          onKeyDown={(e) => e.stopPropagation()}
          sx={{ width: dimension, height: dimension, border: 1, borderColor: 'divider' }}
        >
          {loading ? <CircularProgress size={16} color="inherit" /> : children}
        </IconButton>
      </span>
    </Tooltip>
  );
}

/** Buttons of a table's Actions column. */
export function RowActions({ children }) {
  return (
    <Stack direction="row" spacing={1} sx={{ justifyContent: 'flex-end' }}>
      {children}
    </Stack>
  );
}
