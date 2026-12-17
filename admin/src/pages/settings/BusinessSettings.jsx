import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Box, Button, Card, CircularProgress, InputAdornment, TextField, Typography } from '@mui/material';
import { Facebook, Instagram, Linkedin, MessageCircle, RotateCcw, Save, Twitter } from 'lucide-react';
import { settingsApi } from '../../api/services';
import { useApiMutation } from '../../hooks/useApiMutation';
import { cardPadding, radius } from '../../theme/theme';
import { applyServerErrors } from '../../utils/errors';
import { formatDateTime, toLocalContact } from '../../utils/format';
import { ActionIconButton } from '../../components/common/ActionIconButton';
import { CONTACT_PATTERN, PhoneField } from '../../components/common/PhoneField';
import { SectionHeader } from '../../components/common/SectionHeader';
import { UnsavedChangesDialog } from '../../components/common/UnsavedChangesDialog';
import { BrandingCard } from './BrandingCard';

/** One settings card: its own fields and Save button. Saving sends only these fields. */
function useCardForm({ data, onDirty }, schema) {
  const names = Object.keys(schema.shape);
  const values = Object.fromEntries(names.map((name) => [name, data[name] ?? '']));
  const form = useForm({ resolver: zodResolver(schema), defaultValues: values });
  const { errors, isDirty } = form.formState;

  // Takes over newly saved values. Keyed on the text, so a background refresh never clears what is being typed.
  const key = JSON.stringify(values);
  useEffect(() => form.reset(JSON.parse(key)), [key, form]);

  const save = useApiMutation((body) => settingsApi.update(body));
  const card = names[0];
  const unsaved = isDirty && !save.isPending;
  useEffect(() => onDirty(card, unsaved), [onDirty, card, unsaved]);

  return {
    form,
    errors,
    submit: form.handleSubmit((body) => save.mutateAsync(body).catch((error) => applyServerErrors(error, form.setError))),
    field: (name) => ({ ...form.register(name), error: Boolean(errors[name]), helperText: errors[name]?.message }),
    button: (
      <Button type="submit" variant="contained" disabled={!isDirty || save.isPending} startIcon={save.isPending ? <CircularProgress size={16} color="inherit" /> : <Save size={18} />} sx={{ justifySelf: { sm: 'start' } }}>
        Save changes
      </Button>
    ),
  };
}

function LastUpdated({ data, fields }) {
  const times = fields.map((f) => data.fieldUpdatedAt?.[f]).filter(Boolean).sort();
  return <Typography variant="caption" color="text.secondary">{times.length ? `Updated ${formatDateTime(times.at(-1))}` : 'Never updated'}</Typography>;
}

const mobile = z.string().trim().refine((v) => v === '' || CONTACT_PATTERN.test(v), 'Enter a valid 10-digit mobile number');

const generalSchema = z.object({
  businessName: z.string().trim().min(1, 'Business name is required').max(120, 'Business name is too long'),
  tagline: z.string().trim().max(160, 'Tagline is too long'),
  email: z.union([z.literal(''), z.string().trim().pipe(z.email('Enter a valid email address'))]),
  contactNumber: mobile,
  address: z.string().trim().max(500, 'Address is too long'),
});

function GeneralCard(props) {
  const { form, errors, submit, field, button } = useCardForm(props, generalSchema);
  return (
    <Card sx={{ p: cardPadding, height: '100%' }}>
      <SectionHeader title="General information" subtitle="Shown in the website footer, on the Contact page and in emails to customers." sx={{ mb: 2 }} />
      <Box component="form" noValidate onSubmit={submit} sx={{ display: 'grid', gap: 2 }}>
        <TextField label="Business name" required {...field('businessName')} />
        <TextField label="Tagline" {...field('tagline')} />
        <TextField label="Email" type="email" {...field('email')} />
        <PhoneField label="Contact number" registration={form.register('contactNumber')} error={errors.contactNumber} />
        <TextField label="Address" multiline rows={3} {...field('address')} />
        {button}
      </Box>
    </Card>
  );
}

const MAP_ADDRESS = /^https:\/\/(www\.)?google\.[a-z.]+\/maps\/embed\?/;
const mapSchema = z.object({
  mapEmbedUrl: z.string().trim().max(2000, 'Link is too long').refine((v) => !v || MAP_ADDRESS.test(v), 'In Google Maps choose Share, then "Embed a map", and paste the code here'),
});

/** Google gives a whole <iframe>; only its address is kept. */
const addressOf = (text) =>
  /<iframe/i.test(text) ? (new DOMParser().parseFromString(text, 'text/html').querySelector('iframe')?.getAttribute('src') ?? text) : text;

function MapCard(props) {
  const { form, errors, submit, button } = useCardForm(props, mapSchema);
  const { onChange, ...registration } = form.register('mapEmbedUrl');
  const { data } = props;
  return (
    <Card sx={{ p: cardPadding }}>
      <SectionHeader title="Google Maps embed" subtitle="Map on the Contact page." action={<LastUpdated data={data} fields={['mapEmbedUrl']} />} sx={{ mb: 2 }} />
      <Box component="form" noValidate onSubmit={submit} sx={{ display: 'grid', gap: 2 }}>
        <TextField
          label="Embed code or link"
          multiline
          minRows={3}
          maxRows={6}
          error={Boolean(errors.mapEmbedUrl)}
          helperText={errors.mapEmbedUrl?.message ?? 'Google Maps → Share → Embed a map → Copy HTML, then paste it here.'}
          {...registration}
          onChange={(e) => {
            e.target.value = addressOf(e.target.value);
            onChange(e);
          }}
        />
        {MAP_ADDRESS.test(data.mapEmbedUrl ?? '') && (
          <Box component="iframe" src={data.mapEmbedUrl} title="Saved map" loading="lazy" referrerPolicy="no-referrer-when-downgrade" sx={{ width: '100%', height: 220, border: 1, borderColor: 'divider', borderRadius: radius.md }} />
        )}
        {button}
      </Box>
    </Card>
  );
}

const socialLink = (label, ...hosts) =>
  z.string().trim().max(300, 'Link is too long').refine((v) => {
    if (!v) return true;
    if (!URL.canParse(v)) return false;
    const { protocol, hostname } = new URL(v);
    return protocol === 'https:' && hosts.some((h) => hostname === h || hostname.endsWith(`.${h}`));
  }, `Enter the full ${label} link, starting with https://`);

const SOCIAL = [
  { name: 'instagram', label: 'Instagram', Icon: Instagram, placeholder: 'https://www.instagram.com/yourpage' },
  { name: 'twitter', label: 'Twitter (X)', Icon: Twitter, placeholder: 'https://x.com/yourpage' },
  { name: 'whatsapp', label: 'WhatsApp', Icon: MessageCircle, placeholder: '9876543210', phone: true },
  { name: 'facebook', label: 'Facebook', Icon: Facebook, placeholder: 'https://www.facebook.com/yourpage' },
  { name: 'linkedin', label: 'LinkedIn', Icon: Linkedin, placeholder: 'https://www.linkedin.com/company/yourpage' },
];
const socialSchema = z.object({
  instagram: socialLink('Instagram', 'instagram.com'),
  twitter: socialLink('X (Twitter)', 'x.com', 'twitter.com'),
  whatsapp: mobile,
  facebook: socialLink('Facebook', 'facebook.com', 'fb.com'),
  linkedin: socialLink('LinkedIn', 'linkedin.com'),
});

function SocialCard(props) {
  const { form, errors, submit, button } = useCardForm(props, socialSchema);
  const { dirtyFields } = form.formState;
  return (
    <Card sx={{ p: cardPadding }}>
      <SectionHeader
        title="Social profiles"
        subtitle="Icons in the website footer; empty ones are hidden. The WhatsApp number also receives Contact Us messages."
        action={<LastUpdated data={props.data} fields={SOCIAL.map((s) => s.name)} />}
        sx={{ mb: 2, flexWrap: 'nowrap' }}
      />
      <Box component="form" noValidate onSubmit={submit} sx={{ display: 'grid', gap: 2 }}>
        {SOCIAL.map(({ name, label, Icon, placeholder, phone }) => {
          const { onChange, ...registration } = form.register(name);
          return (
            <Box key={name} sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
              <TextField
                label={label}
                placeholder={placeholder}
                error={Boolean(errors[name])}
                helperText={errors[name]?.message}
                {...registration}
                onChange={(e) => {
                  if (phone) e.target.value = toLocalContact(e.target.value).slice(0, 10);
                  onChange(e);
                }}
                slotProps={{
                  inputLabel: { shrink: true },
                  htmlInput: { inputMode: phone ? 'numeric' : 'url' },
                  input: { startAdornment: <InputAdornment position="start"><Icon size={18} />{phone && <Box component="span" sx={{ ml: 1 }}>+91</Box>}</InputAdornment> },
                }}
              />
              <ActionIconButton title={`Undo changes to ${label}`} size="md" disabled={!dirtyFields[name]} disabledReason="No changes to undo" onClick={() => form.resetField(name)}>
                <RotateCcw size={17} />
              </ActionIconButton>
            </Box>
          );
        })}
        {button}
      </Box>
    </Card>
  );
}

export function BusinessSettings({ data }) {
  const [dirtyCards, setDirtyCards] = useState({});
  const onDirty = useCallback((card, dirty) => setDirtyCards((c) => (Boolean(c[card]) === dirty ? c : { ...c, [card]: dirty })), []);
  const card = { data, onDirty };
  return (
    <>
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: 'minmax(0,1fr)', lg: 'minmax(0,1fr) minmax(0,1fr)' }, alignItems: 'start' }}>
        <GeneralCard {...card} />
        <BrandingCard data={data} />
        <MapCard {...card} />
        <SocialCard {...card} />
      </Box>
      <UnsavedChangesDialog when={Object.values(dirtyCards).some(Boolean)} />
    </>
  );
}
