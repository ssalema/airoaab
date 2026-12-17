import { Link as RouterLink } from 'react-router';
import { Alert, Box, Button, Card, Link, Typography } from '@mui/material';
import { FileText, MessageCircle, Phone, UserRound } from 'lucide-react';
import { ROUTES } from '../../config/constants';
import { cardPadding, radius } from '../../theme/theme';
import { EMPTY_VALUE, formatDate, formatPhone, toLocalContact } from '../../utils/format';
import { fileUrl } from '../../utils/media';
import { Field } from '../../components/common/DetailParts';
import { SectionHeader } from '../../components/common/SectionHeader';
import { warrantyText } from './warranty';

const LongText = ({ children }) => <Box component="span" sx={{ whiteSpace: 'pre-wrap', fontWeight: 400 }}>{children || EMPTY_VALUE}</Box>;

/** fields = [[label, value, wide?]]. Empty ones are skipped. */
function Facts({ title, action, fields }) {
  return (
    <Card sx={{ p: cardPadding }}>
      <SectionHeader title={title} action={action} />
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(3, 1fr)' } }}>
        {fields.filter(Boolean).map(([label, value, wide]) => (
          <Box key={label} sx={{ gridColumn: wide ? '1 / -1' : undefined, minWidth: 0 }}>
            <Field label={label}>{value || EMPTY_VALUE}</Field>
          </Box>
        ))}
      </Box>
    </Card>
  );
}

export function InvoiceLink({ file, label }) {
  if (!file?.url) return EMPTY_VALUE;
  return (
    <Link href={fileUrl(file.url)} target="_blank" rel="noopener noreferrer" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
      <FileText size={16} /> {label ?? (file.name || 'Open invoice')}
    </Link>
  );
}

/** `profile`: customer id for the profile button. */
export function CustomerCard({ person, customerId = person.customerId, profile, withAddress = true }) {
  const phone = toLocalContact(person.contactNumber);
  return (
    <Facts
      title="Customer"
      action={
        <>
          {profile && <Button size="small" component={RouterLink} to={ROUTES.customer(profile)} startIcon={<UserRound size={16} />}>Profile</Button>}
          <Button size="small" href={`tel:+91${phone}`} startIcon={<Phone size={16} />}>Call</Button>
          <Button size="small" color="secondary" href={`https://wa.me/91${phone}`} target="_blank" rel="noopener noreferrer" startIcon={<MessageCircle size={16} />}>WhatsApp</Button>
        </>
      }
      fields={[
        // Enquiries have no customer.
        customerId !== undefined && ['Customer ID', customerId || 'Not issued yet'],
        ['Name', person.name],
        ['Contact number', formatPhone(person.contactNumber)],
        ['Email', person.email && <Link href={`mailto:${person.email}`}>{person.email}</Link>],
        withAddress && ['Address', person.address, true],
      ]}
    />
  );
}

function ProductCard({ product, name, registration }) {
  return (
    <Facts
      title="Product"
      fields={[
        ['Product', name],
        ['Product model', product.modelNumber],
        ['Serial number', product.serialNumber],
        ['Purchase date', formatDate(product.purchaseDate)],
        ['Dealer', registration?.dealerName],
        ['Invoice', <InvoiceLink key="invoice" file={registration?.invoice} />],
        ['Warranty', registration && warrantyText(registration.warranty)],
        registration?.warranty && ['Warranty period', `${registration.warranty.months} months`],
      ]}
    />
  );
}

function Photos({ photos }) {
  if (!photos.length) return null;
  return (
    <Card sx={{ p: cardPadding }}>
      <SectionHeader title="Photographs" subtitle="Select one to open it full size." />
      <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))' }}>
        {photos.map((photo, i) => (
          <Box key={photo.url} component="a" href={fileUrl(photo.url)} target="_blank" rel="noopener noreferrer" sx={{ display: 'block', aspectRatio: '1', borderRadius: radius.md, overflow: 'hidden', border: 1, borderColor: 'divider' }}>
            <Box component="img" src={fileUrl(photo.url)} alt={`Photograph ${i + 1}`} loading="lazy" sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
          </Box>
        ))}
      </Box>
    </Card>
  );
}

function InstallationCard({ installation }) {
  return (
    <Facts
      title="Installation details"
      fields={[
        ['Preferred date', formatDate(installation.preferredDate)],
        ['Availability', installation.availability],
        ['Visit date', formatDate(installation.scheduledDate)],
        ['Installation instructions', <LongText key="instructions">{installation.instructions}</LongText>, true],
        ['Additional remarks', <LongText key="additional">{installation.additionalDetails}</LongText>, true],
      ]}
    />
  );
}

/** Old and requested details side by side. */
function ComparisonCard({ r }) {
  const rows = [['Email', 'email'], ['Installation address', 'address']];
  return (
    <Card sx={{ p: cardPadding }}>
      <SectionHeader title="Requested change" subtitle="Compare the existing details with the requested ones." />
      <Box sx={{ display: 'grid', gap: 2 }}>
        {rows.map(([label, key]) => {
          const requested = r.requested[key];
          return (
            <Box key={key} sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
              <Box sx={{ p: 1.5, borderRadius: radius.md, bgcolor: 'surface.muted', minWidth: 0 }}>
                <Field label={`Existing ${label.toLowerCase()}`}>{r.current[key] || EMPTY_VALUE}</Field>
              </Box>
              <Box sx={{ p: 1.5, borderRadius: radius.md, border: 1, borderColor: requested ? 'primary.main' : 'divider', minWidth: 0 }}>
                <Field label={`Requested ${label.toLowerCase()}`}>{requested || 'No change'}</Field>
              </Box>
            </Box>
          );
        })}
        <Field label="Reason"><LongText>{r.reason}</LongText></Field>
      </Box>
    </Card>
  );
}

/** Whether the registration's contact number is in the billing records. */
function BillingCheck({ billing: { result, reference }, status }) {
  if (result === 'matched') return <Alert severity="success" variant="outlined">The contact number matches our billing records{reference && `: ${reference}`}.</Alert>;
  const settings = <Link component={RouterLink} to={ROUTES.settingsTab('billing')}>Settings, Billing records</Link>;
  if (result === 'no_records') return <Alert severity="info" variant="outlined">The contact number could not be compared: there are no billing records yet. Add them in {settings}.</Alert>;
  return (
    <Alert severity="warning" variant="outlined">
      The contact number is not in our billing records.{status === 'pending' && ' Please check the invoice before you approve or reject this registration.'} See {settings}.
    </Alert>
  );
}

/** What the customer sent. `r` is the record. */
export function Submission({ type, r }) {
  if (type === 'enquiries') {
    return (
      <>
        <Facts title="Message" fields={[['Subject', r.subject, true], ['Message', <LongText key="message">{r.message}</LongText>, true]]} />
        <CustomerCard person={r} withAddress={false} />
      </>
    );
  }
  const customer = <CustomerCard person={r.customer} customerId={r.customerId} profile={r.customerRef} />;
  if (type === 'updates') return <><ComparisonCard r={r} />{customer}</>;
  if (type === 'registrations') return <><BillingCheck billing={r.billing} status={r.status} />{customer}<ProductCard product={r} name={r.productName} registration={r} /></>;
  const { registration } = r.linked;
  return (
    <>
      {type === 'installations' ? (
        <InstallationCard installation={r} />
      ) : (
        <>
          <Facts
            title="Reported issue"
            fields={[
              ['Issue', r.issueCategory],
              ['Visit date', formatDate(r.scheduledDate)],
              ['Description', <LongText key="description">{r.description}</LongText>, true],
              ['Additional remarks', <LongText key="additional">{r.additionalDetails}</LongText>, true],
            ]}
          />
          <Photos photos={r.photos} />
        </>
      )}
      {customer}
      <ProductCard product={r.product} name={r.product.name} registration={registration} />
      {!registration && <Typography variant="body2" color="text.secondary">The product registration is no longer available.</Typography>}
    </>
  );
}
