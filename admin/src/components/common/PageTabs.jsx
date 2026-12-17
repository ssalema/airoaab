import { Box, Chip, Tab, Tabs } from '@mui/material';

/** Section tabs under a page header. tabs = [{ value, label, icon, count? }] */
export function PageTabs({ value, onChange, tabs, ariaLabel }) {
  return (
    <Box sx={{ borderBottom: 1, borderColor: 'divider', mt: { xs: -1, sm: -1.5 }, mb: 2 }}>
      <Tabs value={value} onChange={(_, next) => onChange(next)} variant="scrollable" scrollButtons="auto" allowScrollButtonsMobile aria-label={ariaLabel}>
        {tabs.map(({ value: tab, label, icon: Icon, count }) => (
          <Tab
            key={tab}
            value={tab}
            icon={<Icon size={18} />}
            iconPosition="start"
            label={
              <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}>
                {label}
                {count > 0 && <Chip size="small" color="warning" label={count} aria-label={`${count} pending`} sx={{ height: 20 }} />}
              </Box>
            }
            sx={{ minHeight: 48, fontWeight: 600 }}
          />
        ))}
      </Tabs>
    </Box>
  );
}
