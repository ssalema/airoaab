import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { z } from 'zod';
import { CustomerDetails, CustomerLoading } from '../components/blueaab/CustomerDetails.jsx';
import { IdentifyCustomer } from '../components/blueaab/IdentifyCustomer.jsx';
import { ProductList } from '../components/blueaab/ProductList.jsx';
import { RequestHistory } from '../components/blueaab/RequestHistory.jsx';
import { LoadError } from '../components/common/LoadError.jsx';
import { DateField } from '../components/forms/DateField.jsx';
import { Field } from '../components/forms/Field.jsx';
import { ErrorBox, ReadOnlyDetails, RequestPage, SectionTitle, SubmitButton } from '../components/forms/RequestPage.jsx';
import { UploadBox } from '../components/forms/UploadBox.jsx';
import { useFormOptions } from '../hooks/queries.js';
import { useCustomer } from '../hooks/useCustomer.js';
import { usePreload } from '../hooks/usePreload.js';
import { useRequestForm } from '../hooks/useRequestForm.js';
import { api } from '../lib/api.js';
import { dateInput } from '../utils/date.js';
import { placeRows, productRows, STATUS_LABELS } from '../utils/details.js';
import { choice, optional, required } from '../utils/validation.js';

const loadSuccessPage = () => import('./RequestSuccessPage.jsx');
const MAX_DAYS = 180;
const TYPES = [
  { key: 'installation', label: 'Installation Ticket', text: 'Get your product installed', icon: 'fa-wrench' },
  { key: 'service', label: 'Service Ticket', text: 'Report a problem with your product', icon: 'fa-headset' },
];

const installationSchema = z.object({
  preferredDate: choice('Preferred date is required')
    .refine((v) => v >= dateInput(), 'Preferred date cannot be in the past')
    .refine((v) => v <= dateInput(MAX_DAYS), 'Choose a date within the next 6 months'),
  availability: choice('Select your availability'),
  instructions: optional('Installation instructions', 1000),
  additionalDetails: optional('Additional remarks', 1000),
});
const INSTALLATION_EMPTY = { preferredDate: '', availability: '', instructions: '', additionalDetails: '' };

function InstallationForm({ product, onDone }) {
  const { data: options, error: loadError, refetch } = useFormOptions();
  const { form, onSubmit, error, sending } = useRequestForm({
    schema: installationSchema,
    defaultValues: INSTALLATION_EMPTY,
    draft: `installation.${product._id}`,
    clearOnLeave: true,
    submit: (values) => api.requestInstallation({ ...values, registration: product._id }),
    onDone,
  });
  const { register, formState: { errors } } = form;
  const field = (name) => ({ registration: register(name), error: errors[name]?.message });

  if (loadError && !options) return <LoadError what="The form" error={loadError} onRetry={refetch} />;
  return (
    <form onSubmit={onSubmit} noValidate>
      <SectionTitle>Installation Details</SectionTitle>
      <div className="mb-3"><ReadOnlyDetails rows={placeRows(product, 'Installation')} /></div>
      <DateField label="Preferred Date" required control={form.control} name="preferredDate" min={dateInput()} max={dateInput(MAX_DAYS)} />
      <Field label="Your Availability" required as="select" options={options?.availabilitySlots} {...field('availability')} />
      <Field label="Installation Instructions" as="textarea" rows={3} placeholder="For example the floor, room, wall, water point or power point." {...field('instructions')} />
      <Field label="Additional Remarks" as="textarea" rows={3} {...field('additionalDetails')} />
      <ErrorBox>{error}</ErrorBox>
      <SubmitButton sending={sending}>Submit Installation Ticket</SubmitButton>
    </form>
  );
}

const serviceSchema = z.object({
  issueCategory: choice('Select the issue category'),
  description: required('Problem description', 2000, 10),
  additionalDetails: optional('Additional remarks', 1000),
  photos: z.array(z.any()),
});
const SERVICE_EMPTY = { issueCategory: '', description: '', additionalDetails: '', photos: [] };

function ServiceForm({ product, onDone }) {
  const { data: options, error: loadError, refetch } = useFormOptions();
  const { form, onSubmit, error, progress, reading, setReading, sending } = useRequestForm({
    schema: serviceSchema,
    defaultValues: SERVICE_EMPTY,
    draft: `service.${product._id}`,
    clearOnLeave: true,
    submit: ({ photos, ...values }, onProgress) => api.requestService({ ...values, registration: product._id }, photos, photos.length ? onProgress : undefined),
    onDone,
  });
  const { register, setValue, watch, formState: { errors } } = form;
  const field = (name) => ({ registration: register(name), error: errors[name]?.message });

  if (loadError && !options) return <LoadError what="The form" error={loadError} onRetry={refetch} />;
  return (
    <form onSubmit={onSubmit} noValidate>
      <SectionTitle>Service Details</SectionTitle>
      <div className="mb-3"><ReadOnlyDetails rows={placeRows(product, 'Service')} /></div>
      <Field label="Issue Category" required as="select" options={options?.issueCategories} {...field('issueCategory')} />
      <Field label="Problem Description" required as="textarea" rows={3} {...field('description')} />
      <UploadBox
        label="Photographs"
        title="Upload Photographs"
        formats="JPG, PNG or WEBP"
        accept="image/jpeg,image/png,image/webp"
        maxFiles={5}
        value={watch('photos')}
        onChange={(files) => setValue('photos', files)}
        onReading={setReading}
        error={errors.photos?.message}
        disabled={sending}
      />
      <Field label="Additional Remarks" as="textarea" rows={3} {...field('additionalDetails')} />
      <ErrorBox>{error}</ErrorBox>
      <SubmitButton sending={sending} reading={reading} progress={progress}>Submit Service Ticket</SubmitButton>
    </form>
  );
}

const NotRegistered = ({ customerId }) => (
  <p className="small text-muted text-center mt-4 mb-0">
    Product is not registered yet? <Link to="/blueaab/product-registration" state={{ customerId, addProduct: true }}>Register your product first</Link>
  </p>
);

function RequestForm({ customer, type, onType, onDone }) {
  const [selected, setSelected] = useState('');
  const { customerId, products } = customer;
  const blocked = (p) => {
    if (p.status === 'rejected') return 'This registration was not approved, so requests are not possible.';
    if (type === 'installation' && p.installation) {
      const { number, status } = p.installation;
      return status === 'completed'
        ? `This product is already installed (installation ticket ${number}), so it cannot be requested again.`
        : `Installation ticket ${number} is already open for this product. Status: ${STATUS_LABELS[status]}.`;
    }
    return '';
  };
  const product = products.find((p) => p._id === selected && !blocked(p));
  const Form = type === 'service' ? ServiceForm : InstallationForm;

  return (
    <>
      <CustomerDetails customer={customer} />
      <SectionTitle>What Do You Need?</SectionTitle>
      <div className="request-types" role="radiogroup" aria-label="Type of request">
        {TYPES.map(({ key, label, text, icon }) => (
          <label key={key} className={`product-option is-choice${type === key ? ' is-selected' : ''}`}>
            <input type="radio" className="visually-hidden" name="type" checked={type === key} onChange={() => onType(key)} />
            <i className={`fas ${icon}`} aria-hidden="true"></i>
            <span className="product-option__text">
              <strong>{label}</strong>
              <span>{text}</span>
            </span>
          </label>
        ))}
      </div>
      {!type && <RequestHistory requests={customer.requests} />}
      {type && (
        <>
          <SectionTitle>Select Your Product</SectionTitle>
          {products.length ? (
            <ProductList products={products} selected={product?._id} onSelect={setSelected} blocked={blocked} />
          ) : (
            <p className="text-muted">No product is registered with this Customer ID yet.</p>
          )}
          <NotRegistered customerId={customerId} />
        </>
      )}
      {type && product && (
        <>
          <SectionTitle>Product Details</SectionTitle>
          <ReadOnlyDetails rows={productRows(product)} />
          <Form key={`${type}${product._id}`} product={product} onDone={(result) => onDone(type, result)} />
        </>
      )}
    </>
  );
}

export default function CustomerRequestsPage() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { customer, loading, refresh } = useCustomer();
  const type = TYPES.find((t) => t.key === params.get('type'))?.key ?? '';

  usePreload(loadSuccessPage);

  const done = (kind, result) => {
    refresh();
    navigate('/blueaab/request-success', { state: { kind, result } });
  };

  return (
    <RequestPage name="customer-requests" title="Installation / Service Tickets" subtitle="For BlueAab products registered with us" step={customer ? 'form' : loading ? 'loading' : 'lookup'}>
      {customer ? (
        <RequestForm customer={customer} type={type} onType={(key) => setParams({ type: key }, { replace: true, preventScrollReset: true })} onDone={done} />
      ) : loading ? (
        <CustomerLoading />
      ) : (
        <IdentifyCustomer by="customerId" help="We emailed it to you for your first BlueAab product. An OTP is sent to your registered email address.">
          {(customerId) => (
            <>
              <NotRegistered customerId={customerId} />
              <p className="small text-muted text-center mt-2 mb-0">
                Do not have your Customer ID? <Link to="/blueaab/product-registration" state={{ registered: true }}>Find it with your contact number</Link>
              </p>
            </>
          )}
        </IdentifyCustomer>
      )}
    </RequestPage>
  );
}
