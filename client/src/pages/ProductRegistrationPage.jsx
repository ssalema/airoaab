import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { z } from 'zod';
import { CustomerDetails, CustomerLoading } from '../components/blueaab/CustomerDetails.jsx';
import { IdentifyCustomer } from '../components/blueaab/IdentifyCustomer.jsx';
import { PRODUCT_EMPTY, ProductFields, productShape } from '../components/blueaab/ProductFields.jsx';
import { ProductList } from '../components/blueaab/ProductList.jsx';
import { LoadError } from '../components/common/LoadError.jsx';
import { Field } from '../components/forms/Field.jsx';
import { ErrorBox, RequestPage, SectionTitle, SubmitButton } from '../components/forms/RequestPage.jsx';
import { useFormOptions } from '../hooks/queries.js';
import { useCaptcha } from '../hooks/useCaptcha.js';
import { useCustomer } from '../hooks/useCustomer.js';
import { usePreload } from '../hooks/usePreload.js';
import { useRequestForm } from '../hooks/useRequestForm.js';
import { api } from '../lib/api.js';
import { email, mobile, required } from '../utils/validation.js';

const addSchema = z.object(productShape);
const newSchema = z.object({
  name: required('Customer name', 100, 2),
  mobile,
  email,
  address: required('Installation address', 500, 10),
  ...productShape,
});
const loadSuccessPage = () => import('./RegistrationSuccessPage.jsx');
const submit = ({ invoice, ...values }, onProgress, captcha) => api.registerProduct(values, invoice[0], onProgress, captcha);

/** First product of a new customer. */
function NewCustomerForm({ mobile: number, onBack, onDone }) {
  const { error: loadError, data, refetch } = useFormOptions();
  const captcha = useCaptcha();
  const { form, onSubmit, error, progress, reading, setReading, sending } = useRequestForm({
    schema: newSchema,
    defaultValues: { name: '', mobile: number, email: '', address: '', ...PRODUCT_EMPTY },
    draft: `registration.${number}`,
    submit: async (values, onProgress) => submit(values, onProgress, await captcha.token()),
    onDone,
  });
  const { register, formState: { errors } } = form;
  const field = (name) => ({ registration: register(name), error: errors[name]?.message });

  if (loadError && !data) return <LoadError what="The form" error={loadError} onRetry={refetch} />;
  return (
    <form onSubmit={onSubmit} noValidate>
      <div className="text-center">
        <h2 className="fw-bold fs-3">Register Your Product Warranty</h2>
        <p className="text-muted">This mobile number is not registered yet. Please complete the form below to register your product and receive your Customer ID.</p>
      </div>
      <SectionTitle>Customer Details</SectionTitle>
      <Field label="Customer Name" required autoComplete="name" {...field('name')} />
      <Field label="Mobile Number" required type="tel" readOnly {...field('mobile')} />
      <button type="button" className="btn btn-sm btn-outline-secondary mb-3" onClick={onBack} disabled={sending}>Change Mobile Number</button>
      <Field label="Email Address" required type="email" autoComplete="email" hint="We send your Customer ID and confirmations to this address." {...field('email')} />
      <Field label="Installation Address" required as="textarea" rows={3} autoComplete="street-address" {...field('address')} />
      <ProductFields form={form} sending={sending} onReading={setReading} />
      <ErrorBox>{error}</ErrorBox>
      <div ref={captcha.ref} />
      <SubmitButton sending={sending} reading={reading} progress={progress}>Submit Warranty Registration</SubmitButton>
    </form>
  );
}

/** Another product for a known customer. */
function AddProductForm({ onCancel, onDone }) {
  const { error: loadError, data, refetch } = useFormOptions();
  const { form, onSubmit, error, progress, reading, setReading, sending } = useRequestForm({ schema: addSchema, defaultValues: PRODUCT_EMPTY, draft: 'product', submit, onDone });
  if (loadError && !data) return <LoadError what="The form" error={loadError} onRetry={refetch} />;
  return (
    <form onSubmit={onSubmit} noValidate>
      <ProductFields form={form} sending={sending} onReading={setReading} />
      <ErrorBox>{error}</ErrorBox>
      <SubmitButton sending={sending} reading={reading} progress={progress}>Submit Warranty Registration</SubmitButton>
      <button type="button" className="btn btn-outline-secondary w-100 mt-2" onClick={onCancel} disabled={sending}>Cancel</button>
    </form>
  );
}

function ExistingCustomer({ customer, addOnOpen, onDone }) {
  const [adding, setAdding] = useState(addOnOpen);
  return (
    <>
      <CustomerDetails customer={customer} />
      <SectionTitle>Registered BlueAab Products</SectionTitle>
      {customer.products.length ? <ProductList products={customer.products} /> : <p className="text-muted">No product is registered yet.</p>}
      {adding ? (
        <AddProductForm onCancel={() => setAdding(false)} onDone={onDone} />
      ) : (
        <>
          <button type="button" className="btn btn-primary btn-lg w-100 mt-4" onClick={() => setAdding(true)}>
            <i className="fas fa-plus-circle me-2" aria-hidden="true"></i>
            Add New Product
          </button>
          <Link to="/blueaab/requests" className="btn btn-outline-primary w-100 mt-3">Installation / Service Requests</Link>
        </>
      )}
    </>
  );
}

export default function ProductRegistrationPage() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { customer, loading, signIn, refresh } = useCustomer();
  const [newMobile, setNewMobile] = useState('');
  // Opened from the requests page with a Customer ID.
  const [byId, setById] = useState(Boolean(state?.customerId));

  usePreload(loadSuccessPage);

  const done = ({ token, ...result }) => {
    if (token) signIn(token);
    else refresh();
    navigate('/blueaab/registration-success', { state: { result } });
  };

  return (
    <RequestPage
      name="product-registration"
      title="Product Warranty Registration"
      subtitle="Thank you for choosing our products!"
      step={customer ? 'customer' : loading ? 'loading' : newMobile ? 'new' : byId ? 'id' : 'mobile'}
    >
      {customer ? (
        <ExistingCustomer customer={customer} addOnOpen={Boolean(state?.addProduct)} onDone={done} />
      ) : loading ? (
        <CustomerLoading />
      ) : newMobile ? (
        <NewCustomerForm mobile={newMobile} onBack={() => setNewMobile('')} onDone={done} />
      ) : byId ? (
        <IdentifyCustomer key="id" by="customerId" initial={state.customerId} help="Your new product will be added to this Customer ID.">
          <button type="button" className="btn btn-outline-secondary w-100 mt-3" onClick={() => setById(false)}>Use Mobile Number Instead</button>
        </IdentifyCustomer>
      ) : (
        <IdentifyCustomer key="mobile" by="mobile" help="We check whether you are already registered with us." onNew={setNewMobile} />
      )}
    </RequestPage>
  );
}
