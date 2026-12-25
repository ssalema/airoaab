import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { z } from 'zod';
import { CustomerDetails, CustomerLoading } from '../components/blueaab/CustomerDetails.jsx';
import { IdentifyCustomer } from '../components/blueaab/IdentifyCustomer.jsx';
import { INSTALLATION_EMPTY, INSTALLATION_REQUIRED, InstallationFields, installationShape } from '../components/blueaab/InstallationFields.jsx';
import { NewCustomerForm } from '../components/blueaab/NewCustomerForm.jsx';
import { filled, PRODUCT_EMPTY, PRODUCT_REQUIRED, ProductFields, productShape } from '../components/blueaab/ProductFields.jsx';
import { ProductList } from '../components/blueaab/ProductList.jsx';
import { RequestHistory } from '../components/blueaab/RequestHistory.jsx';
import { LoadError } from '../components/common/LoadError.jsx';
import { ErrorBox, RequestPage, SectionTitle, SubmitButton } from '../components/forms/RequestPage.jsx';
import { useFormOptions } from '../hooks/queries.js';
import { useCustomer } from '../hooks/useCustomer.js';
import { usePreload } from '../hooks/usePreload.js';
import { useRequestForm } from '../hooks/useRequestForm.js';
import { api } from '../lib/api.js';

const addSchema = z.object({ ...installationShape, ...productShape });
const ADD_EMPTY = { ...INSTALLATION_EMPTY, ...PRODUCT_EMPTY };
const ADD_REQUIRED = [...INSTALLATION_REQUIRED, ...PRODUCT_REQUIRED];
const loadSuccessPage = () => import('./RegistrationSuccessPage.jsx');
const submit = ({ invoice, ...values }, onProgress) => api.registerProduct(values, invoice[0], onProgress);

const PATHS = [
  { key: 'new', label: 'New Customer', text: 'Register your first BlueAab product', icon: 'fa-user-plus' },
  { key: 'registered', label: 'Already Registered Customer', text: 'Open your profile with your contact number', icon: 'fa-user-check' },
];

/** First step: new or already registered. */
function ChoosePath({ onChoose }) {
  return (
    <>
      <p className="text-muted text-center mb-4">Please choose how you want to continue.</p>
      <div className="request-types">
        {PATHS.map(({ key, label, text, icon }) => (
          <button key={key} type="button" className="product-option is-choice text-start" onClick={() => onChoose(key)}>
            <i className={`fas ${icon}`} aria-hidden="true"></i>
            <span className="product-option__text">
              <strong>{label}</strong>
              <span>{text}</span>
            </span>
          </button>
        ))}
      </div>
    </>
  );
}

/** Another product for a known customer. */
function AddProductForm({ customer, onCancel, onDone }) {
  const { error: loadError, data, refetch } = useFormOptions();
  const { form, onSubmit, error, progress, reading, setReading, sending } = useRequestForm({ schema: addSchema, defaultValues: ADD_EMPTY, draft: 'product', submit, onDone, clearOnLeave: true });
  const complete = filled(form.watch(), ADD_REQUIRED);
  if (loadError && !data) return <LoadError what="The form" error={loadError} onRetry={refetch} />;
  return (
    <form onSubmit={onSubmit} noValidate>
      <SectionTitle>Installation Details</SectionTitle>
      <InstallationFields form={form} billingAddress={customer.billingAddress} canCopy={Boolean(customer.billingAddress)} sending={sending} />
      <ProductFields form={form} sending={sending} onReading={setReading} />
      <ErrorBox>{error}</ErrorBox>
      <SubmitButton sending={sending} reading={reading} progress={progress} incomplete={!complete}>Submit Warranty Registration</SubmitButton>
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
        <AddProductForm customer={customer} onCancel={() => setAdding(false)} onDone={onDone} />
      ) : (
        <>
          <RequestHistory requests={customer.requests} />
          <button type="button" className="btn btn-primary btn-lg w-100 mt-4" onClick={() => setAdding(true)}>
            <i className="fas fa-plus-circle me-2" aria-hidden="true"></i>
            Add New Product
          </button>
          <Link to="/blueaab/requests" className="btn btn-outline-primary w-100 mt-3">Installation / Service Tickets</Link>
        </>
      )}
    </>
  );
}

export default function ProductRegistrationPage() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { customer, loading, expired, refresh } = useCustomer();
  const [chosen, setChosen] = useState(state?.registered ? 'registered' : '');
  // Number typed in the form for new customers, if it is already registered.
  const [number, setNumber] = useState('');
  // Opened from the requests page with a Customer ID.
  const [byId, setById] = useState(Boolean(state?.customerId));
  const path = chosen || (expired ? 'registered' : '');

  usePreload(loadSuccessPage);

  const done = (result) => {
    refresh();
    navigate('/blueaab/registration-success', { state: { result } });
  };
  const continueRegistered = (typed) => {
    setNumber(typed);
    setChosen('registered');
    window.scrollTo({ top: 0 });
  };

  return (
    <RequestPage
      name="product-registration"
      title="Product Warranty Registration"
      subtitle="Thank you for choosing our products!"
      step={customer ? 'customer' : loading ? 'loading' : byId ? 'id' : path || 'choose'}
    >
      {customer ? (
        <ExistingCustomer customer={customer} addOnOpen={Boolean(state?.addProduct)} onDone={done} />
      ) : loading ? (
        <CustomerLoading />
      ) : byId ? (
        <IdentifyCustomer key="id" by="customerId" initial={state.customerId} help="Your new product will be added to this Customer ID.">
          <button type="button" className="btn btn-outline-secondary w-100 mt-3" onClick={() => { setById(false); setChosen('registered'); }}>Use Contact Number Instead</button>
        </IdentifyCustomer>
      ) : path === 'new' ? (
        <NewCustomerForm onRegistered={continueRegistered} onBack={() => setChosen('')} onDone={done} />
      ) : path === 'registered' ? (
        <IdentifyCustomer
          key="contactNumber"
          by="contactNumber"
          initial={number}
          help="Your registered contact number. We send an OTP to your registered email address."
          newError="This contact number is not registered with us. Please go back and continue as a New Customer."
        >
          {!expired && <button type="button" className="btn btn-outline-secondary w-100 mt-3" onClick={() => setChosen('')}>Back</button>}
        </IdentifyCustomer>
      ) : (
        <ChoosePath onChoose={(key) => { setNumber(''); setChosen(key); }} />
      )}
    </RequestPage>
  );
}
