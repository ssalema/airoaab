import { useEffect, useRef, useState } from 'react';
import { z } from 'zod';
import { useFormOptions } from '../../hooks/queries.js';
import { useCaptcha } from '../../hooks/useCaptcha.js';
import { useRequestForm } from '../../hooks/useRequestForm.js';
import { api } from '../../lib/api.js';
import { contactNumber, email, localPhone, required } from '../../utils/validation.js';
import { LoadError } from '../common/LoadError.jsx';
import { Field } from '../forms/Field.jsx';
import { PhoneField } from '../forms/PhoneField.jsx';
import { ErrorBox, SectionTitle, SubmitButton } from '../forms/RequestPage.jsx';
import { INSTALLATION_EMPTY, INSTALLATION_REQUIRED, InstallationFields, installationShape } from './InstallationFields.jsx';
import { filled, PRODUCT_EMPTY, PRODUCT_REQUIRED, ProductFields, productShape } from './ProductFields.jsx';

const schema = z.object({
  name: required('Company / individual name', 100, 2),
  contactNumber,
  email,
  billingAddress: required('Billing address', 500, 10),
  ...installationShape,
  ...productShape,
});
const EMPTY = { name: '', contactNumber: '', email: '', billingAddress: '', ...INSTALLATION_EMPTY, ...PRODUCT_EMPTY };
const REQUIRED = ['name', 'contactNumber', 'email', 'billingAddress', ...INSTALLATION_REQUIRED, ...PRODUCT_REQUIRED];

/** Why a number cannot be used for a new customer. */
const TAKEN = {
  registered: 'This contact number is already registered. Please continue as an Already Registered Customer.',
  pending: 'A registration with this contact number is already being reviewed. We will contact you once it is decided.',
};

/** Checks a complete contact number once, as soon as it is typed. The server checks it again on submit. */
function useNumberCheck(captcha) {
  const last = useRef({ number: '' });
  const [known, setKnown] = useState({ number: '', status: '' });

  /** Resolves to the status, or to nothing if it could not be checked. */
  const check = (typed) => {
    const number = localPhone(typed);
    if (!contactNumber.safeParse(number).success) return undefined;
    if (last.current.number !== number) {
      const entry = { number };
      entry.status = captcha.token().then((token) => api.checkContactNumber(number, token)).then(
        ({ status }) => {
          if (last.current === entry) setKnown({ number, status });
          return status;
        },
        () => {
          if (last.current === entry) last.current = { number: '' };
        },
      );
      last.current = entry;
    }
    return last.current.status;
  };
  return { check, statusOf: (typed) => (known.number === localPhone(typed) ? known.status : '') };
}

/** First product of a new customer. */
export function NewCustomerForm({ onRegistered, onBack, onDone }) {
  const { error: loadError, data, refetch } = useFormOptions();
  const captcha = useCaptcha();
  const { check, statusOf } = useNumberCheck(captcha);
  const { form, onSubmit, error, progress, reading, setReading, sending } = useRequestForm({
    schema,
    defaultValues: EMPTY,
    draft: 'registration',
    clearOnLeave: true,
    submit: async ({ invoice, ...values }, onProgress) => {
      const taken = TAKEN[await check(values.contactNumber)];
      if (taken) throw Object.assign(new Error(taken), { fields: [{ field: 'contactNumber', message: taken }] });
      return api.registerProduct(values, invoice[0], onProgress, await captcha.token());
    },
    onDone,
  });
  const { register, getValues, watch, formState: { errors } } = form;
  const field = (name) => ({ registration: register(name), error: errors[name]?.message });
  const number = field('contactNumber');
  const status = statusOf(watch('contactNumber'));
  const complete = filled(watch(), REQUIRED);

  // A number kept from before a reload.
  useEffect(() => {
    check(getValues('contactNumber'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loadError && !data) return <LoadError what="The form" error={loadError} onRetry={refetch} />;
  return (
    <form onSubmit={onSubmit} noValidate>
      <div className="text-center">
        <h2 className="fw-bold fs-3">Register Your Product Warranty</h2>
        <p className="text-muted">Please complete the form below. Our team reviews it and issues your Customer ID once it is approved.</p>
      </div>
      <SectionTitle>Customer Details</SectionTitle>
      <Field label="Company Name / Individual Name" required autoComplete="name" {...field('name')} />
      <PhoneField
        label="Contact Number"
        required
        registration={number.registration}
        error={number.error ?? TAKEN[status]}
        hint={
          <>
            <i className="fas fa-info-circle text-primary me-1" aria-hidden="true"></i>
            Please use the same contact number that was provided during product billing. If the contact number does not match your purchase invoice, your warranty registration request may be rejected.
          </>
        }
        onChange={(e) => {
          number.registration.onChange(e);
          check(e.target.value);
        }}
      />
      {status === 'registered' && (
        <button type="button" className="btn btn-sm btn-outline-primary mb-3" onClick={() => onRegistered(localPhone(getValues('contactNumber')))} disabled={sending}>
          Continue as Already Registered Customer
        </button>
      )}
      <Field label="Email ID" required type="email" autoComplete="email" hint="We send your Customer ID, OTPs and confirmations to this address." {...field('email')} />
      <Field label="Billing Address" required as="textarea" rows={3} autoComplete="street-address" {...field('billingAddress')} />
      <InstallationFields form={form} billingAddress={watch('billingAddress')} sending={sending} />
      <ProductFields form={form} sending={sending} onReading={setReading} />
      <ErrorBox>{error}</ErrorBox>
      <div ref={captcha.ref} />
      <SubmitButton sending={sending} reading={reading} progress={progress} incomplete={!complete}>Submit Warranty Registration</SubmitButton>
      <button type="button" className="btn btn-outline-secondary w-100 mt-2" onClick={onBack} disabled={sending}>Back</button>
    </form>
  );
}
