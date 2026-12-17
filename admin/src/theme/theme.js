import { createTheme, alpha } from '@mui/material/styles';

/** Same colours as the website. */
export const brand = {
  main: '#1873B3', // website blue, slightly darker for readable white text
  dark: '#2C3E50', // sidebar and login panel
  light: '#2196F3',
  accent: '#388E3C', // logo green
  accentDark: '#2E7D32',
  accentLight: '#81C784',
  ink: '#22303D',
};

/** Radius scale. Use as strings in `sx`; MUI multiplies plain numbers. */
export const radius = {
  xs: '3px', // chart legend keys
  sm: '6px', // chips, badges
  md: '8px', // buttons, inputs
  lg: '10px', // nav items, icon badges
  xl: '14px', // cards
  xxl: '16px', // dialogs
  pill: '999px',
  round: '50%',
};

/** Control heights: `md` for forms, `sm` for tables. */
export const control = { sm: 34, md: 40 };

/** Touch screens need larger targets. */
export const TOUCH = '@media (pointer: coarse)';
export const touchTarget = { minWidth: 40, minHeight: 40 };

/** Avatar sizes. Spread into `sx`. */
export const avatarSize = {
  sm: { width: control.sm, height: control.sm, fontSize: 14, fontWeight: 700 },
};

/** Icon stroke widths: `badge` for 22–26px icons, `hero` for 28px and up. */
export const iconStroke = { badge: 1.75, hero: 1.5 };

/** Card padding. */
export const cardPadding = { xs: 1.75, sm: 2 };

/** Colours on dark surfaces (sidebar, login panel). */
export const onBrand = {
  text: '#FFFFFF',
  textStrong: alpha('#FFFFFF', 0.9),
  textMuted: alpha('#FFFFFF', 0.72),
  textSubtle: alpha('#FFFFFF', 0.55),
  hover: alpha('#FFFFFF', 0.08),
  divider: alpha('#FFFFFF', 0.1),
  placeholder: alpha('#FFFFFF', 0.12),
  selected: alpha('#FFFFFF', 0.14),
  selectedHover: alpha('#FFFFFF', 0.18),
};

/** dvh excludes the mobile address bar; vh does not. */
export const fullViewportHeight = {
  minHeight: '100vh',
  '@supports (min-height: 100dvh)': { minHeight: '100dvh' },
};

/** Shadows outside MUI's scale. */
export const shadow = {
  floating: '0 8px 24px rgba(44, 62, 80, 0.14)',
  page: '0 1px 3px rgba(44, 62, 80, 0.08), 0 8px 24px rgba(44, 62, 80, 0.08)',
};

const fontFamily = '"Open Sans", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
export const headingFamily = '"Poppins", "Open Sans", system-ui, sans-serif';

// Weights: 400 regular, 500 medium, 600 semibold, 700 bold.
export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: brand.main, dark: brand.dark, light: brand.light, contrastText: '#FFFFFF' },
    // Darker green, readable as small text on white.
    secondary: { main: brand.accentDark, dark: '#1B5E20', light: brand.accentLight, contrastText: '#FFFFFF' },
    // Status colours pass WCAG AA contrast.
    success: { main: '#2E7D32' },
    warning: { main: '#9D620B' },
    error: { main: '#C8372D' },
    info: { main: '#3B6E91', contrastText: '#FFFFFF' },
    background: { default: '#F4F7FA', paper: '#FFFFFF' },
    text: { primary: brand.ink, secondary: '#5A6878' },
    divider: '#E2E8EF',
    /** Input borders, at least 3:1 contrast. */
    outline: { main: '#7F8C9C' },
    /** Neutral fills: table heads, read-only fields, selected hover. */
    surface: { subtle: '#F7F9FC', muted: '#EEF2F7', strong: '#E3E9F1' },
    /** Colour-blind safe. One colour per inbox type. */
    chart: { registrations: '#1A7BBD', installations: '#E8833A', services: '#7A58C1', enquiries: '#3E9B4F', updates: '#455468', grid: '#E6ECF2' },
    overlay: { scrim: alpha(brand.ink, 0.5), toolbar: alpha(brand.ink, 0.85) },
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily,
    h3: { fontFamily: headingFamily, fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1.15 },
    h4: {
      fontFamily: headingFamily,
      fontWeight: 700,
      letterSpacing: '-0.02em',
      fontSize: '1.625rem',
      '@media (min-width:600px)': { fontSize: '1.875rem' },
    },
    h5: {
      fontFamily: headingFamily,
      fontWeight: 700,
      letterSpacing: '-0.01em',
      fontSize: '1.375rem',
      '@media (min-width:600px)': { fontSize: '1.625rem' },
    },
    h6: { fontFamily: headingFamily, fontWeight: 600 },
    subtitle1: { fontFamily: headingFamily, fontWeight: 600 },
    subtitle2: { fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 600 },
    overline: { fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.06em', lineHeight: 1.5 },
    /** Dashboard figures. */
    kpi: {
      fontFamily: headingFamily,
      fontSize: '1.375rem',
      fontWeight: 700,
      letterSpacing: '-0.02em',
      lineHeight: 1.25,
      fontVariantNumeric: 'tabular-nums',
      '@media (min-width:600px)': { fontSize: '1.5rem' },
      '@media (min-width:1200px)': { fontSize: '1.3125rem' },
      '@media (min-width:1536px)': { fontSize: '1.5625rem' },
    },
    /** Large status numbers (e.g. 404). */
    display: { fontSize: '4.5rem', fontWeight: 700, lineHeight: 1 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        ':root': {
          '--safe-top': 'env(safe-area-inset-top, 0px)',
          '--safe-bottom': 'env(safe-area-inset-bottom, 0px)',
          '--safe-left': 'env(safe-area-inset-left, 0px)',
          '--safe-right': 'env(safe-area-inset-right, 0px)',
        },
        html: {
          // Stops phones enlarging text in landscape.
          WebkitTextSizeAdjust: '100%',
          textSizeAdjust: '100%',
        },
        body: {
          WebkitFontSmoothing: 'antialiased',
          // Removes the grey tap flash on Android.
          WebkitTapHighlightColor: 'transparent',
        },
        // Smooth scrolling on older iOS.
        '.MuiTableContainer-root': { WebkitOverflowScrolling: 'touch' },
        '::selection': { backgroundColor: alpha(brand.main, 0.18) },
        // Hides the arrows on number fields.
        'input[type=number]': { MozAppearance: 'textfield', appearance: 'textfield' },
        'input[type=number]::-webkit-outer-spin-button, input[type=number]::-webkit-inner-spin-button': {
          WebkitAppearance: 'none',
          margin: 0,
        },
      },
    },
    MuiTypography: {
      defaultProps: { variantMapping: { kpi: 'p', display: 'p' } },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: radius.md, paddingInline: 16 },
        sizeMedium: { minHeight: control.md },
        sizeSmall: { paddingInline: 12, [TOUCH]: { minHeight: 40 } },
      },
    },
    MuiIconButton: {
      styleOverrides: { root: { borderRadius: radius.md, [TOUCH]: touchTarget } },
    },
    // Keep the size the field reserves for these buttons.
    MuiAutocomplete: {
      styleOverrides: {
        popupIndicator: { [TOUCH]: { minWidth: 0, minHeight: 0 } },
        clearIndicator: { [TOUCH]: { minWidth: 0, minHeight: 0 } },
      },
    },
    MuiPaper: {
      styleOverrides: { rounded: { borderRadius: radius.xl } },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: ({ theme: t }) => ({ border: `1px solid ${t.palette.divider}`, borderRadius: radius.xl }),
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: ({ theme: t }) => ({
          borderRadius: radius.md,
          backgroundColor: t.palette.background.paper,
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: brand.main },
        }),
        notchedOutline: ({ theme: t }) => ({ borderColor: t.palette.outline.main }),
        // Multi-line text scrolls without a scrollbar.
        inputMultiline: {
          scrollbarWidth: 'none',
          '&::-webkit-scrollbar': { display: 'none' },
        },
      },
    },
    MuiTextField: { defaultProps: { size: 'small', fullWidth: true } },
    MuiSelect: { defaultProps: { size: 'small' } },
    MuiTableCell: {
      styleOverrides: {
        root: ({ theme: t }) => ({
          borderBottom: `1px solid ${t.palette.divider}`,
          paddingBlock: 12,
          // Tighter table cells on phones.
          [t.breakpoints.down('sm')]: { paddingInline: 12, paddingBlock: 10, fontSize: '0.8125rem' },
        }),
        sizeSmall: ({ theme: t }) => ({ [t.breakpoints.down('sm')]: { paddingBlock: 8 } }),
        head: ({ theme: t }) => ({
          ...t.typography.overline,
          textTransform: 'uppercase',
          color: t.palette.text.secondary,
          backgroundColor: t.palette.surface.subtle,
          whiteSpace: 'nowrap',
        }),
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          '&:last-child td': { borderBottom: 0 },
          '&.MuiTableRow-hover:hover': { backgroundColor: alpha(brand.main, 0.035) },
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          paddingTop: 'var(--safe-top)',
          paddingBottom: 'var(--safe-bottom)',
          paddingLeft: 'var(--safe-left)',
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        // Smaller dialog margins on phones.
        paper: ({ theme: t }) => ({
          borderRadius: radius.xxl,
          [t.breakpoints.down('sm')]: { margin: 16 },
        }),
        paperScrollPaper: ({ theme: t }) => ({ [t.breakpoints.down('sm')]: { maxHeight: 'calc(100% - 32px)' } }),
        paperFullWidth: ({ theme: t }) => ({ [t.breakpoints.down('sm')]: { width: 'calc(100% - 32px)' } }),
        // Leaves room for the phone's status bar and home bar.
        paperFullScreen: {
          paddingTop: 'var(--safe-top)',
          paddingBottom: 'var(--safe-bottom)',
          paddingLeft: 'var(--safe-left)',
          paddingRight: 'var(--safe-right)',
          borderRadius: 0,
        },
      },
    },
    MuiDialogTitle: {
      // Less empty space in dialogs.
      styleOverrides: { root: { fontFamily: headingFamily, fontWeight: 600, fontSize: 18, paddingTop: 16, paddingBottom: 8 } },
    },
    MuiDialogContent: {
      styleOverrides: { root: { paddingBottom: 8 } },
    },
    MuiDialogActions: {
      styleOverrides: { root: { paddingInline: 24, paddingTop: 8, paddingBottom: 16 } },
    },
    MuiChip: {
      styleOverrides: { root: { fontWeight: 600, borderRadius: radius.sm } },
    },
    MuiTooltip: {
      defaultProps: { arrow: true },
      styleOverrides: { tooltip: { fontSize: 12, backgroundColor: brand.ink }, arrow: { color: brand.ink } },
    },
    MuiListItemButton: {
      styleOverrides: { root: { borderRadius: radius.lg } },
    },
    MuiSkeleton: {
      defaultProps: { animation: 'wave' },
    },
  },
});
