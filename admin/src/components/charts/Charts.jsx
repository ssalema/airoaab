import { useLayoutEffect, useRef, useState } from 'react';
import {
  Box, Card, Skeleton, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, ToggleButton, ToggleButtonGroup, Tooltip,
  Typography, useTheme,
} from '@mui/material';
import { ChartColumn, TableProperties } from 'lucide-react';
import { cardPadding, control, radius } from '../../theme/theme';
import { SectionHeader } from '../common/SectionHeader';
import { formatNumber } from '../../utils/format';

// Plain SVG: a chart library would add about 80 KB to the download.
const MARGIN = { top: 10, right: 8, bottom: 26, left: 36 };
const BAR_RADIUS = 4;
const MIN_LABEL_BAND = 30;

/** Axis top and step for ~4 gridlines at round values (1, 2, 5 × 10ⁿ). */
function niceScale(max) {
  if (!(max > 0)) return { top: 4, step: 1 };
  const rough = Math.max(1, max / 4);
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const r = rough / magnitude;
  const step = (r > 5 ? 10 : r > 2 ? 5 : r > 1 ? 2 : 1) * magnitude;
  return { top: Math.ceil(max / step) * step, step };
}

function barPath(x, y, w, h) {
  const r = Math.min(BAR_RADIUS, w / 2, h);
  return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`;
}

function useWidth() {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const measure = () => setWidth(el.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, width];
}

/** Resolves a colour name from the theme, such as 'chart.services'. */
const colorOf = (palette, color) => color.split('.').reduce((o, k) => o?.[k], palette) ?? color;

/** Grouped bar chart. points = [{ label, [series.key]: number }], series = [{ key, label, color }] */
export function BarChart({ title, points, series, height = 280, format = formatNumber }) {
  const { palette, typography } = useTheme();
  const [ref, width] = useWidth();
  const [active, setActive] = useState(null);

  const plotW = Math.max(0, width - MARGIN.left - MARGIN.right);
  const plotH = height - MARGIN.top - MARGIN.bottom;
  const { top, step } = niceScale(Math.max(0, ...points.flatMap((p) => series.map((s) => p[s.key] ?? 0))));
  const ticks = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step);
  const yOf = (v) => MARGIN.top + plotH - (v / top) * plotH;
  const band = points.length ? plotW / points.length : 0;
  const groupW = band * (points.length <= 3 ? 0.4 : 0.7);
  const barW = groupW / series.length;
  const labelEvery = band < MIN_LABEL_BAND ? 2 : 1;
  const text = { fontSize: typography.caption.fontSize, fill: palette.text.secondary, fontFamily: typography.fontFamily };
  const describe = (p) => `${p.label}: ${series.map((s) => `${s.label} ${format(p[s.key] ?? 0)}`).join(' · ')}`;

  return (
    <Box ref={ref} sx={{ flexGrow: 1, minHeight: height }}>
      {width > 0 && (
        <svg width={width} height={height} role="img" aria-label={`${title} bar chart`} style={{ display: 'block' }}>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={MARGIN.left} x2={MARGIN.left + plotW} y1={yOf(t)} y2={yOf(t)} stroke={t === 0 ? palette.divider : palette.chart.grid} strokeDasharray={t === 0 ? undefined : '4 4'} />
              <text x={MARGIN.left - 8} y={yOf(t)} textAnchor="end" dominantBaseline="middle" style={text}>
                {formatNumber(t)}
              </text>
            </g>
          ))}
          {points.map((p, i) => {
            const x = MARGIN.left + i * band;
            return (
              <g key={p.label}>
                {series.map((s, si) => {
                  const v = p[s.key] ?? 0;
                  const h = Math.max(0, MARGIN.top + plotH - yOf(v));
                  return h > 0 ? (
                    <path
                      key={s.key}
                      d={barPath(x + (band - groupW) / 2 + si * barW + 1, yOf(v), Math.max(1, barW - 2), h)}
                      fill={colorOf(palette, s.color)}
                      opacity={active === null || active === i ? 1 : 0.5}
                      style={{ transition: 'opacity .15s' }}
                    />
                  ) : null;
                })}
                {i % labelEvery === 0 && (
                  <text x={x + band / 2} y={MARGIN.top + plotH + 18} textAnchor="middle" style={text}>
                    {p.label}
                  </text>
                )}
                <Tooltip title={describe(p)} placement="top" enterTouchDelay={0} leaveTouchDelay={3000}>
                  <rect x={x} y={MARGIN.top} width={band} height={plotH} fill="transparent" aria-label={describe(p)} onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(null)} />
                </Tooltip>
              </g>
            );
          })}
        </svg>
      )}
    </Box>
  );
}

/** Names the colours of a chart. */
export function ChartLegend({ series }) {
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 2.5, rowGap: 0.5, mt: 1.5, pl: 1 }}>
      {series.map((s) => (
        <Box key={s.key} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box sx={{ width: 10, height: 10, borderRadius: radius.xs, bgcolor: s.color, flexShrink: 0 }} />
          <Typography variant="caption" color="text.secondary">{s.label}</Typography>
        </Box>
      ))}
    </Box>
  );
}

/** Chart card with a Chart / Table toggle. `columns` = [{ key, label, format?, align? }] for the table view. */
export function ChartCard({ title, subtitle, loading, action, chart, rows = [], columns = [], height = 280 }) {
  const [view, setView] = useState('chart');

  return (
    <Card sx={{ p: cardPadding, height: '100%', display: 'flex', flexDirection: 'column' }}>
      <SectionHeader
        title={title}
        subtitle={subtitle && (loading ? <Skeleton width={180} /> : subtitle)}
        action={
          <>
            {action}
            {columns.length > 0 && (
              <ToggleButtonGroup size="small" exclusive value={view} onChange={(_, v) => v && setView(v)} aria-label={`${title} view`} sx={{ '& .MuiToggleButton-root': { px: 1, height: control.md } }}>
                <ToggleButton value="chart" aria-label="Chart view"><ChartColumn size={18} /></ToggleButton>
                <ToggleButton value="table" aria-label="Table view"><TableProperties size={18} /></ToggleButton>
              </ToggleButtonGroup>
            )}
          </>
        }
      />
      {loading ? (
        <Skeleton variant="rounded" height={height} />
      ) : view === 'chart' || !columns.length ? (
        chart
      ) : (
        <TableContainer sx={{ maxHeight: height + 40, border: 1, borderColor: 'divider', borderRadius: radius.md }}>
          <Table size="small" stickyHeader aria-label={`${title} data`}>
            <TableHead>
              <TableRow>
                {columns.map((c) => (
                  <TableCell key={c.key} align={c.align ?? (c.format ? 'right' : 'left')}>{c.label}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((row, i) => (
                <TableRow key={row.label ?? i}>
                  {columns.map((c) => (
                    <TableCell key={c.key} align={c.align ?? (c.format ? 'right' : 'left')} sx={{ fontVariantNumeric: 'tabular-nums' }}>
                      {c.format ? c.format(row[c.key]) : row[c.key]}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Card>
  );
}
