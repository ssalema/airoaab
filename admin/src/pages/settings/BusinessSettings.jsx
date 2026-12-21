import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Box, Card, InputAdornment, TextField } from '@mui/material';
import { Facebook, Instagram, Linkedin, Twitter } from 'lucide-react';
import { WhatsAppIcon } from '../../components/common/WhatsAppIcon';
import { settingsApi } from '../../api/services';
import { useApiMutation } from '../../hooks/useApiMutation';
import { useSaveBar, useSaveBarForm } from '../../hooks/useSaveBar';
import { cardPadding } from '../../theme/theme';
import { applyServerErrors } from '../../utils/errors';
import { toLocalContact } from '../../utils/format';
import { CONTACT_PATTERN, PhoneField } from '../../components/common/PhoneField';
import { preventEnterSubmit } from '../../components/common/FormActionBar';
import { SaveBar } from '../../components/common/SaveBar';
import { SectionHeader } from '../../components/common/SectionHeader';
import { BrandingCard } from './BrandingCard';

/** Form of one settings card. Saves only its own fields, from the page's save bar. */
function useCardForm({ data, bar }, schema) {
  const names = Object.keys(schema.shape);
  const values = Object.fromEntries(names.map((name) => [name, data[name] ?? '']));
  const form = useForm({ resolver: zodResolver(schema), defaultValues: values });
  const { errors, isDirty } = form.formState;

  // Load new values only when they really change, so typed text is not lost.
  const key = JSON.stringify(values);
  useEffect(() => form.reset(JSON.parse(key)), [key, form]);

  const save = useApiMutation((body) => settingsApi.update(body));
  const submit = form.handleSubmit((body) => save.mutateAsync(body).catch((error) => applyServerErrors(error, form.setError)));
  useSaveBarForm(bar, names[0], { dirty: isDirty, saving: save.isPending, save: submit, cancel: () => form.reset() });

  return {
    form,
    errors,
    submit,
    field: (name) => ({ ...form.register(name), error: Boolean(errors[name]), helperText: errors[name]?.message }),
  };
}

const contactNumber = z.string().trim().refine((v) => v === '' || CONTACT_PATTERN.test(v), 'Enter a valid 10-digit contact number');

const MAP_ADDRESS = /^https:\/\/www\.google\.com\/maps\/embed\?/;
const mapSchema = z.object({
  mapEmbedUrl: z.string().trim().max(2000, 'Link is too long').refine((v) => !v || MAP_ADDRESS.test(v), 'In Google Maps choose Share, then "Embed a map", and paste the code here'),
});

/** Takes the address out of Google's <iframe> code. */
const addressOf = (text) =>
  /<iframe/i.test(text) ? (new DOMParser().parseFromString(text, 'text/html').querySelector('iframe')?.getAttribute('src') ?? text) : text;

const generalSchema = z.object({
  businessName: z.string().trim().min(1, 'Business name is required').max(120, 'Business name is too long'),
  tagline: z.string().trim().max(160, 'Tagline is too long'),
  email: z.union([z.literal(''), z.string().trim().pipe(z.email('Enter a valid email address'))]),
  contactNumber,
  address: z.string().trim().max(500, 'Address is too long'),
  ...mapSchema.shape,
});

function GeneralCard(props) {
  const { form, errors, submit, field } = useCardForm(props, generalSchema);
  const { onChange: onMapChange, ...mapRegistration } = form.register('mapEmbedUrl');
  return (
    <Card sx={{ p: cardPadding, height: '100%' }}>
      <SectionHeader title="General information" subtitle="Shown in the website footer, on the Contact page and in emails to customers." />
      <Box component="form" noValidate onSubmit={submit} onKeyDown={preventEnterSubmit} sx={{ display: 'grid', gap: 2 }}>
        <TextField label="Business name" required {...field('businessName')} />
        <TextField label="Tagline" {...field('tagline')} />
        <TextField label="Email" type="email" {...field('email')} />
        <PhoneField label="Contact number" registration={form.register('contactNumber')} error={errors.contactNumber} />
        <TextField label="Address" multiline rows={3} {...field('address')} />
        <TextField
          label="Google Maps embed"
          multiline
          minRows={3}
          maxRows={6}
          error={Boolean(errors.mapEmbedUrl)}
          helperText={errors.mapEmbedUrl?.message ?? 'Map on the Contact page and in the site footer. Google Maps → Share → Embed a map → Copy HTML, then paste it here.'}
          {...mapRegistration}
          onChange={(e) => {
            e.target.value = addressOf(e.target.value);
            onMapChange(e);
          }}
        />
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
  { name: 'whatsapp', label: 'WhatsApp', Icon: WhatsAppIcon, placeholder: '9876543210', phone: true },
  { name: 'facebook', label: 'Facebook', Icon: Facebook, placeholder: 'https://www.facebook.com/yourpage' },
  { name: 'linkedin', label: 'LinkedIn', Icon: Linkedin, placeholder: 'https://www.linkedin.com/company/yourpage' },
];
const socialSchema = z.object({
  instagram: socialLink('Instagram', 'instagram.com'),
  twitter: socialLink('X (Twitter)', 'x.com', 'twitter.com'),
  whatsapp: contactNumber,
  facebook: socialLink('Facebook', 'facebook.com', 'fb.com'),
  linkedin: socialLink('LinkedIn', 'linkedin.com'),
});

function SocialCard(props) {
  const { form, errors, submit } = useCardForm(props, socialSchema);
  return (
    <Card sx={{ p: cardPadding }}>
      <SectionHeader title="Social profiles" subtitle="Icons in the website footer; empty ones are hidden." />
      <Box component="form" noValidate onSubmit={submit} onKeyDown={preventEnterSubmit} sx={{ display: 'grid', gap: 2 }}>
        {SOCIAL.map(({ name, label, Icon, placeholder, phone }) => {
          const { onChange, ...registration } = form.register(name);
          return (
            <TextField
              key={name}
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
          );
        })}
      </Box>
    </Card>
  );
}

export function BusinessSettings({ data }) {
  const bar = useSaveBar();
  const card = { data, bar };
  return (
    <>
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: 'minmax(0,1fr)', lg: 'minmax(0,1fr) minmax(0,1fr)' }, alignItems: 'start' }}>
        <GeneralCard {...card} />
        <BrandingCard {...card} />
      </Box>
      <SaveBar bar={bar} />
    </>
  );
}

export function SocialSettings({ data }) {
  const bar = useSaveBar();
  return (
    <>
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: 'minmax(0,1fr)', lg: 'minmax(0,1fr) minmax(0,1fr)' }, alignItems: 'start' }}>
        <SocialCard data={data} bar={bar} />
      </Box>
      <SaveBar bar={bar} />
    </>
  );
}
