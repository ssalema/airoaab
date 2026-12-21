import { zodResolver } from '@hookform/resolvers/zod';
import { useCallback, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Modal } from '../components/common/Modal.jsx';
import { Field } from '../components/forms/Field.jsx';
import { PhoneField } from '../components/forms/PhoneField.jsx';
import { PageMain } from '../components/layout/PageMain.jsx';
import { IconList } from '../components/sections/IconList.jsx';
import { PageHero } from '../components/sections/PageHero.jsx';
import { PageSection } from '../components/sections/PageSection.jsx';
import { formatPhone, phoneLink } from '../config/site.js';
import { useCaptcha } from '../hooks/useCaptcha.js';
import { useSite } from '../hooks/queries.js';
import { api } from '../lib/api.js';
import { NETWORK_ISSUES } from '../lib/connection.js';
import { newRequestId } from '../utils/requestId.js';
import { email, contactNumber, required } from '../utils/validation.js';

const schema = z.object({
  name: required('Name', 100, 2),
  email,
  contactNumber,
  subject: required('Subject', 200),
  message: required('Message', 3000),
});
const EMPTY = { name: '', email: '', contactNumber: '', subject: '', message: '' };

const ATTEMPTS = 3;

/** Sends the message, retrying brief server or network failures. Throws if it fails. */
async function sendEnquiry(data, captcha, attempt = 1) {
  try {
    await api.sendEnquiry(data, await captcha.token());
  } catch (err) {
    const pointless = (!err.offline && err.status < 500) || ['offline', 'noInternet'].includes(err.networkIssue);
    if (pointless || attempt >= ATTEMPTS) throw err;
    await new Promise((r) => { setTimeout(r, 2000 * attempt); });
    await sendEnquiry(data, captcha, attempt + 1);
  }
}

function ThanksModal({ open, onClose }) {
  return (
    <Modal open={open} onClose={onClose} label="Thanks for contacting us" narrow>
      <div className="text-center pt-2">
        <div className="tw:mx-auto tw:mb-3 tw:grid tw:size-14 tw:place-items-center tw:rounded-full tw:border tw:border-green-200 tw:bg-green-50 tw:text-green-600">
          <i className="fas fa-check fs-4" aria-hidden="true"></i>
        </div>
        <h2 className="fs-3 mb-2">Thanks for contacting us</h2>
        <p className="text-muted mb-0">We have received your enquiry and will be in touch shortly.</p>
      </div>
    </Modal>
  );
}

function ContactForm() {
  const captcha = useCaptcha();
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState(null);
  const [thanks, setThanks] = useState(false);
  // Kept until the message is sent, so a retry is stored only once.
  const requestId = useRef(newRequestId());
  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(schema), defaultValues: EMPTY });
  const field = (name) => ({ registration: register(name), error: errors[name]?.message });
  const closeThanks = useCallback(() => setThanks(false), []);

  const onSubmit = handleSubmit(async (values) => {
    if (sending) return;
    setSending(true);
    setFailure(null);
    try {
      await sendEnquiry({ ...values, requestId: requestId.current }, captcha);
      requestId.current = newRequestId();
      reset();
      setThanks(true);
    } catch (err) {
      setFailure(err);
    } finally {
      setSending(false);
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate>
      <Field label="Name" required autoComplete="name" placeholder="First name + Last name" {...field('name')} />
      <Field label="Email" required type="email" autoComplete="email" placeholder="name@company.com" {...field('email')} />
      <PhoneField label="Contact Number" required {...field('contactNumber')} />
      <Field label="Subject" required placeholder="What is your enquiry about?" {...field('subject')} />
      <Field label="Message" required as="textarea" rows={4} placeholder="Tell us which product or service you need, and any specifications." {...field('message')} />
      <div ref={captcha.ref} />
      <button type="submit" className="btn btn-primary btn-lg w-100 mt-1" disabled={sending} aria-busy={sending}>
        {sending ? 'Sending…' : 'Send Message'}
      </button>
      {failure && (
        <div className="alert alert-warning mt-3 mb-0" role="alert">
          {NETWORK_ISSUES[failure.networkIssue]?.lead ?? failure.message} Your message has not been sent yet. Please try again.
        </div>
      )}
      <ThanksModal open={thanks} onClose={closeThanks} />
    </form>
  );
}

export default function ContactPage() {
  const { address, contactNumber, email: businessEmail, mapEmbedUrl, businessName } = useSite();
  const details = [
    address && { icon: 'fa-map-marker-alt', title: 'Address', text: address },
    contactNumber && { icon: 'fa-phone-alt', title: 'Contact Number', text: <a href={phoneLink(contactNumber)}>{formatPhone(contactNumber)}</a> },
    businessEmail && { icon: 'fa-envelope', title: 'Email', text: <a href={`mailto:${businessEmail}`}>{businessEmail}</a> },
  ].filter(Boolean);
  return (
    <PageMain name="contact">
      <PageHero title="Get in Touch with Airoaab Technologies" text="We're here to answer your questions and provide expert solutions." image="/img/home/hero-slide-2.jpg" compact />
      <PageSection id="contact-content" tinted>
        <div className="row g-4">
          {/* Both cards stretch to the same height. */}
          <div className="col-lg-6 d-flex flex-column">
            <h2 className="section-title">Send Us a Message</h2>
            <div className="surface surface--padded flex-grow-1">
              <ContactForm />
            </div>
          </div>
          <div className="col-lg-6 d-flex flex-column">
            <h2 className="section-title">Our Contact Information</h2>
            <div className="surface surface--padded flex-grow-1 d-flex flex-column">
              <IconList items={details} />
              {mapEmbedUrl && (
                <>
                  <h3 className="contact-map-title">Find Us on the Map</h3>
                  {/* Fills the rest of the card. */}
                  <iframe
                    src={mapEmbedUrl}
                    title={`${businessName} on Google Maps`}
                    className="contact-map"
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  ></iframe>
                </>
              )}
            </div>
          </div>
        </div>
      </PageSection>
    </PageMain>
  );
}
