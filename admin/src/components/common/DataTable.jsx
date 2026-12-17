import { Card, LinearProgress, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import { RotateCcw } from 'lucide-react';
import { ActionIconButton } from './ActionIconButton';
import { ClickableRow } from './ClickableRow';
import { ErrorState, RefreshWarning, TableMessageRow, TableSkeletonRows } from './TableStates';
import { cardPadding } from '../../theme/theme';
import { getErrorMessage } from '../../utils/errors';

const numeric = { fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' };

/** columns = [{ key, label, align, render(row), sx }]. Scrolls sideways below `minWidth`. */
export function DataTable({
  columns, rows, loading, fetching, error, onRetry, onRowClick, rowLabel, empty, minWidth = 760, ariaLabel, toolbar, footer,
}) {
  const count = columns.length;
  const hasRows = rows.length > 0;
  return (
    <Card sx={{ position: 'relative', overflow: 'hidden' }}>
      {fetching && !loading && <LinearProgress sx={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2 }} />}
      {toolbar}
      <TableContainer sx={{ borderTop: toolbar ? 1 : 0, borderColor: 'divider' }}>
        <Table sx={{ minWidth }} aria-label={ariaLabel}>
          <TableHead>
            <TableRow>
              {columns.map((c) => (
                <TableCell key={c.key} align={c.align}>{c.label}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {loading && <TableSkeletonRows rows={6} columns={count} />}
            {!loading && error && !hasRows && (
              <TableMessageRow columns={count}><ErrorState message={getErrorMessage(error)} onRetry={onRetry} /></TableMessageRow>
            )}
            {/* If a refresh fails, keep the old rows and show a notice. */}
            {!loading && error && hasRows && (
              <TableRow>
                <TableCell colSpan={count} sx={{ p: 1 }}>
                  <RefreshWarning error={error} onRetry={onRetry} />
                </TableCell>
              </TableRow>
            )}
            {!loading && !error && !hasRows && <TableMessageRow columns={count}>{empty}</TableMessageRow>}
            {!loading && (!error || hasRows) && rows.map((row) => {
              const cells = columns.map((c) => (
                <TableCell key={c.key} align={c.align} sx={{ ...(c.align === 'right' ? numeric : {}), ...c.sx }}>
                  {c.render ? c.render(row) : row[c.key]}
                </TableCell>
              ));
              return onRowClick ? (
                <ClickableRow key={row._id} onOpen={() => onRowClick(row)} label={rowLabel?.(row)}>{cells}</ClickableRow>
              ) : (
                <TableRow key={row._id}>{cells}</TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
      {footer}
    </Card>
  );
}

/** Row above a table: search on the left, filters on the right. */
export function ListToolbar({ children }) {
  return (
    <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} useFlexGap sx={{ p: cardPadding, justifyContent: 'space-between', alignItems: { md: 'center' }, flexWrap: { md: 'wrap' } }}>
      {children}
    </Stack>
  );
}

/** Clears search, filters and sort. Show it only when something is set. */
export function ResetFiltersButton({ onClick }) {
  return (
    <ActionIconButton title="Reset filters" size="md" onClick={onClick}>
      <RotateCcw size={18} />
    </ActionIconButton>
  );
}
