import { useState } from 'react';
import { NavLink, useLocation } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { Box, Collapse, List, ListItemButton, ListItemIcon, ListItemText, Typography } from '@mui/material';
import {
  AirVent, BriefcaseBusiness, ChevronDown, Droplets, Inbox, LayoutDashboard, MessageSquareQuote, Newspaper, Settings, Snowflake, Refrigerator, UsersRound,
} from 'lucide-react';
import { brand, onBrand, radius } from '../../theme/theme';
import { CATEGORIES, ROUTES } from '../../config/constants';
import { inboxApi } from '../../api/services';
import { queryKeys } from '../../api/queryKeys';
import { useSiteSettings } from '../../hooks/useSiteSettings';
import { BrandLogo } from '../common/BrandLogo';
import { WaterPurifierIcon } from '../common/WaterPurifierIcon';

export const SIDEBAR_WIDTH = 264;

const product = (slug, icon) => ({ label: CATEGORIES[slug].name, to: ROUTES.products(slug), icon });

// Grouped by purpose; products are alphabetical within their group.
const NAV = [
  { items: [{ label: 'Dashboard', to: ROUTES.DASHBOARD, icon: LayoutDashboard }] },
  {
    title: 'Products',
    items: [
      { label: 'AC', icon: AirVent, items: [product('split-ac'), product('commercial-ac')] },
      product('blueaab', WaterPurifierIcon),
      product('deep-freezers', Refrigerator),
      product('ice-machines', Snowflake),
      product('water-coolers', Droplets),
    ],
  },
  {
    title: 'CRM',
    items: [
      { label: 'Inbox', to: ROUTES.INBOX, icon: Inbox, badge: true },
      { label: 'Customers', to: ROUTES.CUSTOMERS, icon: UsersRound },
    ],
  },
  {
    title: 'Content',
    items: [
      { label: 'Portfolio', to: ROUTES.PORTFOLIO, icon: BriefcaseBusiness },
      { label: 'Blog', to: ROUTES.BLOG, icon: Newspaper },
      { label: 'Testimonials', to: ROUTES.TESTIMONIALS, icon: MessageSquareQuote },
    ],
  },
  { title: 'System', items: [{ label: 'Settings', to: ROUTES.SETTINGS, icon: Settings }] },
];

// Thin, translucent scrollbar for the dark sidebar. Firefox and current Chrome use the
// standard properties; older WebKit falls back to the pseudo-elements.
const navScrollbar = {
  scrollbarWidth: 'thin',
  scrollbarColor: `${onBrand.selectedHover} transparent`,
  '&:hover': { scrollbarColor: `${onBrand.textSubtle} transparent` },
  '&::-webkit-scrollbar': { width: 6 },
  '&::-webkit-scrollbar-track': { background: 'transparent' },
  '&::-webkit-scrollbar-thumb': { backgroundColor: onBrand.selectedHover, borderRadius: radius.pill },
  '&:hover::-webkit-scrollbar-thumb': { backgroundColor: onBrand.textSubtle },
  '&::-webkit-scrollbar-button': { display: 'none', height: 0 },
};

const rowStyle = (active) => ({
  mb: 0.25,
  py: 0.9,
  px: 1.5,
  color: active ? onBrand.text : onBrand.textMuted,
  bgcolor: active ? onBrand.selected : 'transparent',
  position: 'relative',
  '&:hover': { bgcolor: active ? onBrand.selectedHover : onBrand.hover, color: onBrand.text },
  '&.Mui-focusVisible': { outline: `2px solid ${onBrand.text}`, outlineOffset: -2 },
  '&::before': active
    ? { content: '""', position: 'absolute', left: -12, top: 8, bottom: 8, width: 4, borderRadius: radius.pill, bgcolor: brand.accentLight }
    : undefined,
});

function RowContent({ item, active, children }) {
  const Icon = item.icon;
  return (
    <>
      <ListItemIcon sx={{ minWidth: 36, color: active ? brand.accentLight : 'inherit' }}>
        {Icon ? <Icon size={20} strokeWidth={active ? 2.2 : 1.9} /> : <Box sx={{ width: 5, height: 5, ml: 0.9, borderRadius: radius.round, bgcolor: 'currentColor' }} />}
      </ListItemIcon>
      <ListItemText primary={item.label} slotProps={{ primary: { variant: 'body2', fontWeight: active ? 600 : 500 } }} />
      {children}
    </>
  );
}

function NavItem({ item, active, count, onNavigate }) {
  return (
    <ListItemButton component={NavLink} to={item.to} onClick={onNavigate} aria-current={active ? 'page' : undefined} sx={rowStyle(active)}>
      <RowContent item={item} active={active}>
        {count > 0 && (
          <Box
            component="span"
            aria-label={`${count} pending`}
            sx={{ minWidth: 22, px: 0.75, borderRadius: radius.pill, bgcolor: brand.accentLight, color: brand.dark, typography: 'caption', fontWeight: 700, textAlign: 'center' }}
          >
            {count > 99 ? '99+' : count}
          </Box>
        )}
      </RowContent>
    </ListItemButton>
  );
}

function NavGroup({ item, isActive, onNavigate }) {
  const hasActive = item.items.some((i) => isActive(i.to));
  const [open, setOpen] = useState(true);
  return (
    <>
      <ListItemButton onClick={() => setOpen((o) => !o)} aria-expanded={open} sx={rowStyle(hasActive && !open)}>
        <RowContent item={item} active={hasActive && !open}>
          <Box component={ChevronDown} size={16} sx={{ transform: open ? 'none' : 'rotate(-90deg)', transition: 'transform .15s' }} />
        </RowContent>
      </ListItemButton>
      <Collapse in={open}>
        <List component="div" disablePadding sx={{ pl: 1.5 }}>
          {item.items.map((i) => <NavItem key={i.to} item={i} active={isActive(i.to)} onNavigate={onNavigate} />)}
        </List>
      </Collapse>
    </>
  );
}

export function Sidebar({ onNavigate }) {
  const { pathname } = useLocation();
  const { siteName } = useSiteSettings();
  const { data: counts } = useQuery({
    queryKey: queryKeys.inboxCounts,
    queryFn: () => inboxApi.counts().then((r) => r.data),
    // Shows new submissions without a reload.
    refetchInterval: 60_000,
    staleTime: 30_000,
  });
  const open = Object.values(counts ?? {}).reduce((a, b) => a + b, 0);
  const isActive = (to) => pathname === to || pathname.startsWith(`${to}/`);

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: brand.dark, color: onBrand.text }}>
      <Box sx={{ px: 2.5, pt: 2.5, pb: 1.5 }}>
        <Box sx={{ bgcolor: 'common.white', borderRadius: radius.lg, px: 0.5, py: 0.5, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', height: 64 }}>
          <BrandLogo height={56} zoom={1.12} />
        </Box>
      </Box>
      <Box sx={{ flexGrow: 1, overflowY: 'auto', px: 1.5, py: 1, ...navScrollbar }}>
        {NAV.map((section, i) => (
          <List
            key={section.title ?? 'main'}
            component="div"
            role="group"
            aria-label={section.title}
            disablePadding
            sx={{ mt: i ? 2 : 0 }}
            subheader={section.title && (
              <Typography
                component="div"
                variant="overline"
                sx={{ px: 1.5, pb: 0.5, display: 'block', color: onBrand.textSubtle, textTransform: 'uppercase' }}
              >
                {section.title}
              </Typography>
            )}
          >
            {section.items.map((item) =>
              item.items ? (
                <NavGroup key={item.label} item={item} isActive={isActive} onNavigate={onNavigate} />
              ) : (
                <NavItem key={item.label} item={item} active={isActive(item.to)} count={item.badge ? open : 0} onNavigate={onNavigate} />
              ),
            )}
          </List>
        ))}
      </Box>
      <Box sx={{ px: 3, py: 2, borderTop: 1, borderColor: onBrand.divider }}>
        <Typography variant="caption" sx={{ color: onBrand.textSubtle, display: 'block', lineHeight: 1.4 }}>{siteName}</Typography>
      </Box>
    </Box>
  );
}
