import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Alert, Box, Button, CircularProgress, InputAdornment, TextField, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { Inbox, LockKeyhole, Package, Settings, UserRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSiteSettings } from '../../hooks/useSiteSettings';
import { BrandLogo } from '../../components/common/BrandLogo';
import { PasswordField } from '../../components/common/PasswordField';
import { now } from '../../utils/appTime';
import { getErrorMessage } from '../../utils/errors';
import { brand, fullViewportHeight, iconStroke, onBrand, radius } from '../../theme/theme';

const schema = z.object({
  username: z.string().trim().min(1, 'Username is required').regex(/^\S+$/, 'Username cannot contain spaces'),
  password: z.string().min(1, 'Password is required'),
});

const POINTS = [
  { icon: Package, text: 'Products, portfolio and blog' },
  { icon: Inbox, text: 'Registrations, installation and service tickets' },
  { icon: Settings, text: 'Business details and branding' },
];

const startIcon = (Icon) => <InputAdornment position="start"><Icon size={18} /></InputAdornment>;

export default function LoginPage() {
  const { login } = useAuth();
  const { siteName, tagline } = useSiteSettings();
  const [formError, setFormError] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { username: '', password: '' },
  });

  // GuestRoute redirects after sign-in.
  const onSubmit = async (values) => {
    setFormError('');
    try {
      await login(values);
    } catch (error) {
      setFormError(getErrorMessage(error, 'Unable to sign in'));
    }
  };

  const copyright = `© ${now().year()} ${siteName}. All rights reserved.`;
  const logoBox = { alignItems: 'center', justifyContent: 'center', bgcolor: 'common.white', borderRadius: radius.xl, px: 0.5, py: 0.5, overflow: 'hidden' };

  return (
    <Box sx={{ ...fullViewportHeight, display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.05fr 1fr' }, bgcolor: { xs: brand.dark, md: 'background.default' } }}>
      <Box
        component="aside"
        sx={{ display: { xs: 'none', md: 'flex' }, flexDirection: 'column', justifyContent: 'space-between', gap: 4, p: { md: 5, lg: 6 }, color: onBrand.text, bgcolor: brand.dark, minWidth: 0 }}
      >
        <Box sx={{ ...logoBox, display: 'flex', alignSelf: 'flex-start', width: 240, height: 84, maxWidth: '100%' }}>
          <BrandLogo height={76} zoom={1.12} />
        </Box>
        <Box sx={{ maxWidth: 480, minWidth: 0 }}>
          <Typography variant="h3" sx={{ mb: 1.5 }}>{siteName}</Typography>
          {tagline && <Typography variant="subtitle1" sx={{ color: brand.accentLight, fontWeight: 500, mb: 4 }}>{tagline}</Typography>}
          <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 1.75 }}>
            {POINTS.map(({ icon: Icon, text }) => (
              <Box component="li" key={text} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, color: onBrand.textStrong }}>
                <Box sx={{ width: 40, height: 40, flexShrink: 0, borderRadius: radius.lg, bgcolor: brand.accent, display: 'grid', placeItems: 'center' }}>
                  <Icon size={20} strokeWidth={iconStroke.badge} />
                </Box>
                {text}
              </Box>
            ))}
          </Box>
        </Box>
        <Typography variant="body2" sx={{ color: onBrand.textSubtle }}>{copyright}</Typography>
      </Box>

      <Box component="main" sx={{ display: 'grid', placeItems: 'center', p: { xs: 2.5, sm: 4 }, pb: 'calc(20px + var(--safe-bottom))' }}>
        <Box sx={{ width: '100%', maxWidth: 400, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <Box sx={{ ...logoBox, display: { xs: 'flex', md: 'none' }, mb: 3, width: 190, height: 68 }}>
            <BrandLogo height={60} zoom={1.12} />
          </Box>
          <Box
            sx={{
              width: '100%',
              bgcolor: { xs: 'background.paper', md: 'transparent' },
              borderRadius: { xs: radius.xl, md: 0 },
              p: { xs: 3, md: 0 },
              boxShadow: { xs: `0 24px 48px ${alpha('#000', 0.3)}`, md: 'none' },
            }}
          >
            <Typography variant="h4" component="h1" sx={{ mb: 1 }}>Welcome back</Typography>
            <Typography color="text.secondary" sx={{ mb: 4 }}>Sign in to the admin panel</Typography>
            {formError && <Alert severity="error" sx={{ mb: 2.5 }} onClose={() => setFormError('')}>{formError}</Alert>}
            <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate sx={{ display: 'grid', gap: 2.5 }}>
              <TextField
                label="Username"
                autoComplete="username"
                autoCapitalize="none"
                autoFocus
                size="medium"
                error={Boolean(errors.username)}
                helperText={errors.username?.message}
                {...register('username')}
                slotProps={{ htmlInput: { spellCheck: false }, input: { startAdornment: startIcon(UserRound) } }}
              />
              <PasswordField label="Password" autoComplete="current-password" size="medium" error={errors.password} registration={register('password')} startAdornment={startIcon(LockKeyhole)} />
              <Button type="submit" variant="contained" size="large" disabled={isSubmitting} sx={{ py: 1.4, mt: 0.5 }} startIcon={isSubmitting ? <CircularProgress size={16} color="inherit" /> : null}>
                {isSubmitting ? 'Signing in…' : 'Sign in'}
              </Button>
            </Box>
          </Box>
          <Typography variant="body2" sx={{ display: { xs: 'block', md: 'none' }, mt: 3, textAlign: 'center', color: onBrand.textSubtle }}>{copyright}</Typography>
        </Box>
      </Box>
    </Box>
  );
}
