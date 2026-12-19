import { useEffect, useMemo, useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Box, Card, TextField } from '@mui/material';
import { Circle, CircleCheck, CircleX, KeyRound } from 'lucide-react';
import { authApi } from '../../api/services';
import { useAuth } from '../../context/AuthContext';
import { useApiMutation } from '../../hooks/useApiMutation';
import { useDirtyForms, useReportDirty } from '../../hooks/useDirtyForms';
import { cardPadding } from '../../theme/theme';
import { applyServerErrors } from '../../utils/errors';
import { imageUrl } from '../../utils/media';
import { weaknessOf } from '../../utils/weakPassword';
import { AvatarField, revokeAvatarPreview } from '../../components/common/AvatarField';
import { PasswordField } from '../../components/common/PasswordField';
import { SaveButton } from '../../components/common/SaveButton';
import { SectionHeader } from '../../components/common/SectionHeader';
import { UnsavedChangesDialog } from '../../components/common/UnsavedChangesDialog';

const profileSchema = z.object({
  username: z.string().trim().toLowerCase().min(3, 'At least 3 characters').max(50, 'Username is too long').regex(/^[a-z0-9._@-]+$/, 'Use letters, numbers, dots, hyphens or underscores only'),
});

function ProfileCard({ onDirty }) {
  const { user, applySession } = useAuth();
  // null | { file, preview } | 'remove'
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
  useReportDirty(onDirty, 'profile', dirty && !save.isPending);

  return (
    <Card sx={{ p: cardPadding }}>
      <SectionHeader title="Profile" subtitle="Your picture and the username you sign in with." />
      <Box component="form" noValidate onSubmit={submit} sx={{ display: 'grid', gap: 2 }}>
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
        {(dirty || save.isPending) && <SaveButton saving={save.isPending} />}
      </Box>
    </Card>
  );
}

/** Must match validators/auth.validator.js on the server. */
const RULES = [
  { label: 'At least 8 characters', test: (v) => v.length >= 8 },
  { label: 'At least one lowercase letter', test: (v) => /[a-z]/.test(v) },
  { label: 'At least one uppercase letter', test: (v) => /[A-Z]/.test(v) },
  { label: 'At least one number', test: (v) => /\d/.test(v) },
];
/** The username is ruled out too, so the schema is built for the signed-in account. */
const passwordSchemaFor = (username) =>
  z
    .object({
      currentPassword: z.string().min(1, 'Enter your current password'),
      newPassword: z
        .string()
        .min(8, 'At least 8 characters')
        .refine((v) => new TextEncoder().encode(v).length <= 72, 'Password is too long')
        .regex(/[a-z]/, 'Must contain a lowercase letter')
        .regex(/[A-Z]/, 'Must contain an uppercase letter')
        .regex(/\d/, 'Must contain a number')
        .superRefine((v, ctx) => {
          const weak = weaknessOf(v, { username });
          if (weak) ctx.addIssue({ code: 'custom', message: weak.message });
        }),
      confirmPassword: z.string().min(1, 'Confirm the new password'),
    })
    .refine((v) => v.newPassword === v.confirmPassword, { path: ['confirmPassword'], message: 'Passwords do not match' });
const EMPTY = { currentPassword: '', newPassword: '', confirmPassword: '' };

function RuleItem({ ok, failed, children }) {
  const Icon = ok ? CircleCheck : failed ? CircleX : Circle;
  return (
    <Box component="li" sx={{ display: 'flex', alignItems: 'center', gap: 0.75, typography: 'body2', color: ok ? 'success.main' : failed ? 'error.main' : 'text.secondary' }}>
      <Icon size={16} aria-hidden="true" /> {children}
    </Box>
  );
}

/**
 * Live checklist of the password rules; each turns green once the typed value meets it. The last row
 * turns red with the reason when the password is guessable, and green only once it is long enough to judge.
 */
function PasswordRules({ value = '', username }) {
  const weak = weaknessOf(value, { username });
  return (
    <Box component="ul" aria-label="Password rules" aria-live="polite" sx={{ listStyle: 'none', p: 0, m: 0, display: 'flex', flexWrap: 'wrap', columnGap: 2.5, rowGap: 0.5 }}>
      {RULES.map(({ label, test }) => (
        <RuleItem key={label} ok={test(value)}>
          {label}
        </RuleItem>
      ))}
      <RuleItem ok={!weak && value.length >= 8} failed={Boolean(weak)}>
        {weak ? weak.short : 'Not easy to guess'}
      </RuleItem>
    </Box>
  );
}

function PasswordCard({ onDirty }) {
  const { user, applySession } = useAuth();
  const schema = useMemo(() => passwordSchemaFor(user.username), [user.username]);
  const { register, control, handleSubmit, reset, setError, formState: { errors, isDirty } } = useForm({ resolver: zodResolver(schema), defaultValues: EMPTY });
  const typed = useWatch({ control, name: 'newPassword' }) ?? '';
  const save = useApiMutation((body) => authApi.changePassword(body), {
    onSuccess: ({ data }) => {
      applySession(data);
      reset(EMPTY);
    },
  });
  const submit = handleSubmit((values) => save.mutateAsync(values).catch((error) => applyServerErrors(error, setError)));
  useReportDirty(onDirty, 'password', isDirty && !save.isPending);
  return (
    <Card sx={{ p: cardPadding }}>
      <SectionHeader title="Change password" subtitle="Other devices are signed out when you change it." />
      <Box component="form" noValidate onSubmit={submit} sx={{ display: 'grid', gap: 2 }}>
        {/* Tells password managers whose password this is. */}
        <input type="text" autoComplete="username" value={user.username} readOnly hidden />
        <PasswordField label="Current password" autoComplete="current-password" registration={register('currentPassword')} error={errors.currentPassword} />
        <PasswordField label="New password" autoComplete="new-password" registration={register('newPassword')} error={errors.newPassword} />
        <PasswordField label="Confirm new password" autoComplete="new-password" registration={register('confirmPassword')} error={errors.confirmPassword} />
        <PasswordRules value={typed} username={user.username} />
        {(isDirty || save.isPending) && <SaveButton label="Change password" icon={KeyRound} saving={save.isPending} />}
      </Box>
    </Card>
  );
}

export function ProfileSettings() {
  const [dirty, onDirty] = useDirtyForms();
  return (
    <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: 'minmax(0,1fr)', lg: 'minmax(0,1fr) minmax(0,1fr)' }, alignItems: 'start' }}>
      <ProfileCard onDirty={onDirty} />
      <PasswordCard onDirty={onDirty} />
      <UnsavedChangesDialog when={dirty} />
    </Box>
  );
}
