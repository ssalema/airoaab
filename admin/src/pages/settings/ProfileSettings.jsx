import { useEffect, useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Box, Button, Card, CircularProgress, TextField } from '@mui/material';
import { Circle, CircleCheck, KeyRound, Save } from 'lucide-react';
import { authApi } from '../../api/services';
import { useAuth } from '../../context/AuthContext';
import { useApiMutation } from '../../hooks/useApiMutation';
import { cardPadding } from '../../theme/theme';
import { applyServerErrors } from '../../utils/errors';
import { imageUrl } from '../../utils/media';
import { AvatarField, revokeAvatarPreview } from '../../components/common/AvatarField';
import { PasswordField } from '../../components/common/PasswordField';
import { SectionHeader } from '../../components/common/SectionHeader';
import { UnsavedChangesDialog } from '../../components/common/UnsavedChangesDialog';

const profileSchema = z.object({
  username: z.string().trim().toLowerCase().min(3, 'At least 3 characters').max(50, 'Username is too long').regex(/^[a-z0-9._@-]+$/, 'Use letters, numbers, dots, hyphens or underscores only'),
});

function ProfileCard() {
  const { user, applySession } = useAuth();
  // null, { file, preview } or 'remove'
  const [avatar, setAvatar] = useState(null);
  const [progress, setProgress] = useState(null);
  const latest = useRef(null);
  latest.current = avatar;
  const { register, handleSubmit, reset, setError, formState: { errors, isDirty } } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: { username: user.username },
  });
  const stage = (next) => {
    revokeAvatarPreview(latest.current);
    setAvatar(next);
  };
  useEffect(() => () => revokeAvatarPreview(latest.current), []);

  const save = useApiMutation(
    ({ username }) => {
      setProgress(avatar?.file ? 0 : null);
      return authApi.updateProfile({ username, removeAvatar: avatar === 'remove' }, avatar?.file, setProgress);
    },
    {
      onSuccess: ({ data }) => {
        applySession({ user: data });
        reset({ username: data.username });
        stage(null);
      },
    },
  );
  const submit = handleSubmit((values) => save.mutateAsync(values).catch((error) => applyServerErrors(error, setError)));
  const dirty = isDirty || Boolean(avatar);

  return (
    <Card sx={{ p: cardPadding }}>
      <SectionHeader title="Profile" subtitle="Your picture and the username you sign in with." sx={{ mb: 2 }} />
      <Box component="form" noValidate onSubmit={submit} sx={{ display: 'grid', gap: 2.5 }}>
        <AvatarField
          photo={imageUrl(user.avatar?.url, 96)}
          username={user.username}
          pending={avatar}
          busy={save.isPending && Boolean(avatar)}
          progress={progress}
          onPick={(file) => stage({ file, preview: URL.createObjectURL(file) })}
          onRemove={() => stage(avatar?.file ? null : 'remove')}
        />
        <TextField
          label="Username"
          autoComplete="username"
          required
          error={Boolean(errors.username)}
          helperText={errors.username?.message}
          {...register('username')}
          slotProps={{ htmlInput: { autoCapitalize: 'none', spellCheck: false } }}
        />
        <Button type="submit" variant="contained" disabled={!dirty || save.isPending} startIcon={save.isPending ? <CircularProgress size={16} color="inherit" /> : <Save size={18} />} sx={{ justifySelf: { sm: 'start' } }}>
          Save profile
        </Button>
      </Box>
      <UnsavedChangesDialog when={dirty && !save.isPending} />
    </Card>
  );
}

/** The same rules as the server (validators/auth.validator.js). */
const RULES = [
  { label: 'At least 8 characters', test: (v) => v.length >= 8 },
  { label: 'Contains a letter', test: (v) => /[A-Za-z]/.test(v) },
  { label: 'Contains a number', test: (v) => /\d/.test(v) },
];
const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password'),
    newPassword: z
      .string()
      .refine((v) => RULES.every((r) => r.test(v)), 'Must meet all three rules')
      .refine((v) => new TextEncoder().encode(v).length <= 72, 'Password is too long'),
    confirmPassword: z.string().min(1, 'Confirm the new password'),
  })
  .refine((v) => v.newPassword === v.confirmPassword, { path: ['confirmPassword'], message: 'Passwords do not match' });
const EMPTY = { currentPassword: '', newPassword: '', confirmPassword: '' };

function PasswordCard() {
  const { user, applySession } = useAuth();
  const { register, control, handleSubmit, reset, setError, formState: { errors } } = useForm({ resolver: zodResolver(passwordSchema), defaultValues: EMPTY });
  const typed = useWatch({ control, name: 'newPassword' });
  const save = useApiMutation((body) => authApi.changePassword(body), {
    onSuccess: ({ data }) => {
      applySession(data);
      reset(EMPTY);
    },
  });
  const submit = handleSubmit((values) => save.mutateAsync(values).catch((error) => applyServerErrors(error, setError)));
  return (
    <Card sx={{ p: cardPadding }}>
      <SectionHeader title="Change password" subtitle="Other devices are signed out when you change it." sx={{ mb: 2 }} />
      <Box component="form" noValidate onSubmit={submit} sx={{ display: 'grid', gap: 2 }}>
        {/* Tells password managers whose password this is. */}
        <input type="text" autoComplete="username" value={user.username} readOnly hidden />
        <PasswordField label="Current password" autoComplete="current-password" registration={register('currentPassword')} error={errors.currentPassword} />
        <PasswordField label="New password" autoComplete="new-password" registration={register('newPassword')} error={errors.newPassword} />
        <Box component="ul" aria-label="Password rules" aria-live="polite" sx={{ listStyle: 'none', p: 0, m: 0, display: 'flex', flexWrap: 'wrap', columnGap: 2.5, rowGap: 0.5 }}>
          {RULES.map(({ label, test }) => {
            const met = test(typed);
            const Icon = met ? CircleCheck : Circle;
            return (
              <Box component="li" key={label} sx={{ display: 'flex', alignItems: 'center', gap: 0.75, typography: 'body2', color: met ? 'success.main' : 'text.secondary' }}>
                <Icon size={16} aria-hidden="true" /> {label}
              </Box>
            );
          })}
        </Box>
        <PasswordField label="Confirm new password" autoComplete="new-password" registration={register('confirmPassword')} error={errors.confirmPassword} />
        <Button type="submit" variant="contained" disabled={save.isPending} startIcon={save.isPending ? <CircularProgress size={16} color="inherit" /> : <KeyRound size={18} />} sx={{ justifySelf: { sm: 'start' } }}>
          Change password
        </Button>
      </Box>
    </Card>
  );
}

export function ProfileSettings() {
  return (
    <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: 'minmax(0,1fr)', lg: 'minmax(0,1fr) minmax(0,1fr)' }, alignItems: 'start' }}>
      <ProfileCard />
      <PasswordCard />
    </Box>
  );
}
