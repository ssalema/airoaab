import { useState } from 'react';
import { Link } from 'react-router';
import { z } from 'zod';
import { CustomerDetails, CustomerLoading } from '../components/blueaab/CustomerDetails.jsx';
import { IdentifyCustomer } from '../components/blueaab/IdentifyCustomer.jsx';
import { RequestHistory } from '../components/blueaab/RequestHistory.jsx';
import { Field } from '../components/forms/Field.jsx';
import { ErrorBox, RequestPage, SectionTitle, SubmitButton, SuccessPanel } from '../components/forms/RequestPage.jsx';
import { useCustomer } from '../hooks/useCustomer.js';
import { useRequestForm } from '../hooks/useRequestForm.js';
import { api } from '../lib/api.js';
import { optional, optionalEmail } from '../utils/validation.js';

const CHANGES = [
  { value: 'email', label: 'Email Address' },
  { value: 'address', label: 'Billing Address' },
  { value: 'both', label: 'Email Address and Billing Address' },
];
const wantsEmail = (change) => change === 'email' || change === 'both';
const wantsAddress = (change) => change === 'address' || change === 'both';

const schema = z
  .object({
    change: z.enum(['email', 'address', 'both'], { error: 'Select what you would like to change' }),
    email: z.string().trim(),
    billingAddress: z.string().trim(),
    reason: optional('Reason', 500),
  })
  // Only the fields shown for the chosen change are checked; a hidden one never blocks the form.
  .superRefine((v, ctx) => {
    const issue = (path, message) => ctx.addIssue({ code: 'custom', path: [path], message });
    if (wantsEmail(v.change)) {
      if (!v.email) issue('email', 'Enter your new email address');
      else {
        const result = optionalEmail.safeParse(v.email);
        if (!result.success) issue('email', result.error.issues[0].message);
      }
    }
    if (wantsAddress(v.change)) {
      if (!v.billingAddress) issue('billingAddress', 'Enter your new billing address');
      else if (v.billingAddress.length < 10 || v.billingAddress.length > 500) issue('billingAddress', 'Billing address must be 10 to 500 characters');
    }
  });
const EMPTY = { change: '', email: '', billingAddress: '', reason: '' };

// Send only the details picked in the dropdown, so a hidden field typed earlier is never submitted.
const submitUpdate = ({ change, email, billingAddress, ...rest }) =>
  api.requestDetailsUpdate({ ...rest, email: wantsEmail(change) ? email : '', billingAddress: wantsAddress(change) ? billingAddress : '' });

function UpdateForm({ onDone }) {
  const { form, onSubmit, error, sending } = useRequestForm({ schema, defaultValues: EMPTY, draft: 'update', submit: submitUpdate, onDone });
  const { register, watch, formState: { errors } } = form;
  const field = (name) => ({ registration: register(name), error: errors[name]?.message });
  const change = watch('change');
  return (
    <form onSubmit={onSubmit} noValidate>
      <SectionTitle>New Details</SectionTitle>
      <Field label="What would you like to change?" required as="select" options={CHANGES} {...field('change')} />
      {wantsEmail(change) && <Field label="New Email Address" required type="email" autoComplete="email" {...field('email')} />}
      {wantsAddress(change) && (
        <Field label="New Billing Address" required as="textarea" rows={3} autoComplete="street-address" {...field('billingAddress')} />
      )}
      <Field label="Reason for the Change" as="textarea" rows={2} {...field('reason')} />
      <ErrorBox>{error}</ErrorBox>
      <SubmitButton sending={sending}>Submit Update Request</SubmitButton>
    </form>
  );
}

export default function UpdateDetailsPage() {
  const { customer, loading, refresh } = useCustomer();
  const [result, setResult] = useState(null);
  const done = (r) => {
    refresh();
    setResult(r);
    window.scrollTo({ top: 0 });
  };

  return (
    <RequestPage
      name="update-details"
      title="Customer Details Update"
      subtitle="Request a change of your email or billing address"
      step={result ? 'done' : customer ? 'form' : loading ? 'loading' : 'lookup'}
    >
      {result ? (
        <SuccessPanel
          title="Update Request Submitted"
          label="Customer ID"
          number={result.customerId}
          note="Our team will review your request. Your details stay as they are until it is approved, and we will email you the decision."
          emailSentTo={result.emailSentTo}
        >
          <Link to="/blueaab" className="btn btn-primary">Back to BlueAab</Link>
        </SuccessPanel>
      ) : customer ? (
        <>
          <CustomerDetails customer={customer} canUpdate={false} />
          {customer.pendingUpdate ? (
            <div className="alert alert-info mt-4 mb-0" role="status">Your request to change these details is already being reviewed. We will contact you once it is decided.</div>
          ) : (
            <UpdateForm onDone={done} />
          )}
          <RequestHistory requests={customer.requests} type="update" />
        </>
      ) : loading ? (
        <CustomerLoading />
      ) : (
        <IdentifyCustomer by="contactNumber" help="Your registered contact number. We send an OTP to your registered email address." newError="This contact number is not registered with us." />
      )}
    </RequestPage>
  );
}
