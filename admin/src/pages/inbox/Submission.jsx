import { useState } from 'react';
import { Link as RouterLink } from 'react-router';
import { Box, Button, Card, Link, Typography } from '@mui/material';
import { FileText, Phone, UserRound } from 'lucide-react';
import { WhatsAppIcon } from '../../components/common/WhatsAppIcon';
import { ROUTES } from '../../config/constants';
import { cardPadding, radius } from '../../theme/theme';
import { EMPTY_VALUE, formatDate, formatPhone, toLocalContact } from '../../utils/format';
import { imageUrl } from '../../utils/media';
import { Facts, Field, LongText } from '../../components/common/DetailParts';
import { FilePreviewDialog } from '../../components/common/FilePreviewDialog';
import { ImageGalleryDialog } from '../../components/common/ImageGalleryDialog';
import { SectionHeader } from '../../components/common/SectionHeader';
import { warrantyText } from './warranty';

/** Opens the invoice in a dialog on this page. */
export function InvoiceLink({ file, label }) {
  const [open, setOpen] = useState(false);
  if (!file?.url) return EMPTY_VALUE;
  return (
    <>
      <Link component="button" type="button" onClick={() => setOpen(true)} sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, verticalAlign: 'baseline', font: 'inherit', textAlign: 'left' }}>
        <FileText size={16} /> {label ?? (file.name || 'Open invoice')}
      </Link>
      <FilePreviewDialog open={open} file={file} title={file.name ? `Invoice · ${file.name}` : 'Invoice'} onClose={() => setOpen(false)} />
    </>
  );
}

/** An address, with the line breaks the customer typed. */
const MultiLine = ({ children }) => <Box component="span" sx={{ whiteSpace: 'pre-line' }}>{children || EMPTY_VALUE}</Box>;

/** Where the product of a record is. `kind`: Installation or Service. */
const placeFields = (r, kind) => [
  [`${kind} address`, <MultiLine key="place">{r.installationAddress}</MultiLine>, true],
  [`${kind} contact number`, formatPhone(r.installationContactNumber)],
];

/** `profile`: customer id for the profile button. `wideAddress`: gives the billing address its own row. */
export function CustomerCard({ person, customerId = person.customerId, profile, wideAddress = true }) {
  const phone = toLocalContact(person.contactNumber);
  // Enquiries have no customer.
  const isCustomer = customerId !== undefined;
  return (
    <Facts
      title={isCustomer ? 'Customer details' : 'Customer'}
      action={
        <>
          {profile && <Button size="small" component={RouterLink} to={ROUTES.customer(profile)} startIcon={<UserRound size={16} />}>Profile</Button>}
          <Button size="small" href={`tel:+91${phone}`} startIcon={<Phone size={16} />}>Call</Button>
          <Button size="small" color="secondary" href={`https://wa.me/91${phone}`} target="_blank" rel="noopener noreferrer" startIcon={<WhatsAppIcon size={16} />}>WhatsApp</Button>
        </>
      }
      fields={[
        isCustomer && ['Customer ID', customerId || 'Not issued yet'],
        [isCustomer ? 'Company / Individual name' : 'Name', person.name],
        ['Contact number', formatPhone(person.contactNumber)],
        [isCustomer ? 'Email ID' : 'Email', person.email && <Link href={`mailto:${person.email}`}>{person.email}</Link>],
        isCustomer && ['Billing address', <MultiLine key="billing">{person.billingAddress}</MultiLine>, wideAddress],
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
        registration?.installedAt && ['Installed on', formatDate(registration.installedAt)],
      ]}
    />
  );
}

/** Each photograph opens in the gallery dialog on this page. */
function Photos({ photos }) {
  const [openAt, setOpenAt] = useState(null);
  if (!photos.length) return null;
  return (
    <Card sx={{ p: cardPadding }}>
      <SectionHeader title="Photographs" subtitle="Select one to open it full size." />
      <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))' }}>
        {photos.map((photo, i) => (
          <Box
            key={photo.url}
            component="button"
            type="button"
            onClick={() => setOpenAt(i)}
            aria-label={`View photograph ${i + 1}`}
            sx={{ position: 'relative', display: 'block', width: '100%', p: 0, cursor: 'zoom-in', aspectRatio: '1', borderRadius: radius.md, overflow: 'hidden', border: 1, borderColor: 'divider', bgcolor: 'surface.subtle', '&:hover, &:focus-visible': { borderColor: 'primary.main' } }}
          >
            <Box component="img" src={imageUrl(photo.url, 220)} alt={`Photograph ${i + 1}`} loading="lazy" sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />
          </Box>
        ))}
      </Box>
      <ImageGalleryDialog open={openAt !== null} images={photos} index={openAt ?? 0} title="Photographs" onClose={() => setOpenAt(null)} />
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
        ...placeFields(installation, 'Installation'),
        ['Installation instructions', <LongText key="instructions">{installation.instructions}</LongText>, true],
        ['Additional remarks', <LongText key="additional">{installation.additionalDetails}</LongText>, true],
      ]}
    />
  );
}

/** Old and requested details side by side. */
function ComparisonCard({ r }) {
  // Only older requests change the installation address.
  const rows = r.requested.address ? [['Email', 'email'], ['Installation address', 'address']] : [['Email', 'email'], ['Billing address', 'billingAddress']];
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

/** What the customer sent. `r` is the record. */
export function Submission({ type, r }) {
  if (type === 'enquiries') {
    return (
      <>
        <Facts title="Message" fields={[['Subject', r.subject, true], ['Message', <LongText key="message">{r.message}</LongText>, true]]} />
        <CustomerCard person={r} />
      </>
    );
  }
  const customer = <CustomerCard person={r.customer} customerId={r.customerId} profile={r.customerRef} />;
  if (type === 'updates') return <><ComparisonCard r={r} />{customer}</>;
  if (type === 'registrations') return <>{customer}<Facts title="Installation details" fields={placeFields(r, 'Installation')} /><ProductCard product={r} name={r.productName} registration={r} /></>;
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
              ...placeFields(r, 'Service'),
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
