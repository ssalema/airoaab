import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { SocialIcons } from '../components/common/SocialIcons.jsx';
import { Field } from '../components/forms/Field.jsx';
import { PhoneField } from '../components/forms/PhoneField.jsx';
import { PageMain } from '../components/layout/PageMain.jsx';
import { IconList } from '../components/sections/IconList.jsx';
import { PageHero } from '../components/sections/PageHero.jsx';
import { PageSection } from '../components/sections/PageSection.jsx';
import { formatPhone, phoneLink, whatsappLink } from '../config/site.js';
import { useCaptcha } from '../hooks/useCaptcha.js';
import { useSite } from '../hooks/queries.js';
import { api } from '../lib/api.js';
import { NETWORK_ISSUES } from '../lib/connection.js';
import { newRequestId } from '../utils/requestId.js';
import { email, contactNumber, optional, required } from '../utils/validation.js';

const schema = z.object({
  name: required('Name', 100, 2),
  email,
  contactNumber,
  subject: optional('Subject', 200),
  message: required('Message', 3000),
});
const EMPTY = { name: '', email: '', contactNumber: '', subject: '', message: '' };

const messageText = ({ name, email: address, contactNumber: phone, subject, message }) =>
  [`Name: ${name}`, `Email: ${address}`, `Contact Number: ${formatPhone(phone)}`, ...(subject ? [`Subject: ${subject}`] : []), '', message].join('\n');

const ATTEMPTS = 3;

/** Saves a copy of the message for the business. Throws if it fails. */
async function saveCopy(data, captcha, attempt = 1) {
  try {
    await api.sendEnquiry(data, await captcha.token());
  } catch (err) {
    const pointless = (!err.offline && err.status < 500) || ['offline', 'noInternet'].includes(err.networkIssue);
    if (pointless || attempt >= ATTEMPTS) throw err;
    await new Promise((r) => { setTimeout(r, 2000 * attempt); });
    await saveCopy(data, captcha, attempt + 1);
  }
}

/** Saves the copy in the background and retries when back online. */
function useEnquiryCopy(captcha) {
  const [failure, setFailure] = useState(null);
  const [saving, setSaving] = useState(false);
  const latest = useRef(null);

  const save = async (data) => {
    latest.current = data;
    setSaving(true);
    let error = null;
    try {
      await saveCopy(data, captcha);
    } catch (err) {
      error = err;
    }
    // A newer message replaced this one.
    if (latest.current !== data) return;
    setFailure(error);
    setSaving(false);
  };
  // Same request id, so the copy is stored once.
  const retry = () => save(latest.current);

  useEffect(() => {
    if (!failure || saving) return undefined;
    window.addEventListener('online', retry);
    return () => window.removeEventListener('online', retry);
  });
  return { save, retry, saving, failure };
}

function ContactForm({ whatsapp }) {
  const [link, setLink] = useState('');
  const captcha = useCaptcha();
  const copy = useEnquiryCopy(captcha);
  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(schema), defaultValues: EMPTY });
  const field = (name) => ({ registration: register(name), error: errors[name]?.message });

  const onSubmit = handleSubmit((values) => {
    const url = whatsappLink(whatsapp, messageText(values));
    const tab = window.open(url, '_blank');
    if (tab) tab.opener = null;
    setLink(url);
    copy.save({ ...values, requestId: newRequestId() });
    reset();
  });

  return (
    <form onSubmit={onSubmit} noValidate>
      <Field label="Your Name" required autoComplete="name" {...field('name')} />
      <Field label="Your Email" required type="email" autoComplete="email" {...field('email')} />
      <PhoneField label="Your Contact Number" required {...field('contactNumber')} />
      <Field label="Subject" {...field('subject')} />
      <Field label="Your Message" required as="textarea" rows={5} {...field('message')} />
      <div ref={captcha.ref} />
      <button type="submit" className="btn btn-primary btn-lg w-100 mt-2">Send Message</button>
      {link && (
        <div className="alert alert-success mt-4 mb-0" role="status">
          Your message is ready in WhatsApp. Press send there to reach us. If WhatsApp did not open, <a href={link} target="_blank" rel="noopener noreferrer">open it here</a>.
        </div>
      )}
      {copy.failure && (
        <div className="alert alert-warning mt-3 mb-0" role="alert">
          <p className="mb-2">
            {NETWORK_ISSUES[copy.failure.networkIssue]?.lead ?? copy.failure.message} Your message has not reached us from this website yet, so please make sure you press send in WhatsApp.
          </p>
          <button type="button" className="btn btn-sm btn-outline-primary" onClick={copy.retry} disabled={copy.saving}>
            {copy.saving ? 'Sending…' : 'Try Again'}
          </button>
        </div>
      )}
    </form>
  );
}

export default function ContactPage() {
  const { address, contactNumber, email: businessEmail, whatsapp, mapEmbedUrl, businessName } = useSite();
  const details = [
    address && { icon: 'fa-map-marker-alt', title: 'Address', text: address },
    contactNumber && { icon: 'fa-phone-alt', title: 'Contact Number', text: <a href={phoneLink(contactNumber)}>{formatPhone(contactNumber)}</a> },
    businessEmail && { icon: 'fa-envelope', title: 'Email', text: <a href={`mailto:${businessEmail}`}>{businessEmail}</a> },
  ].filter(Boolean);
  return (
    <PageMain name="contact">
      <PageHero title="Get in Touch with Airoaab Technologies" text="We're here to answer your questions and provide expert solutions." image="/img/hero-slide-2.jpg" compact />
      <PageSection id="contact-content" tinted>
        <div className="row g-5">
          <div className="col-lg-6">
            <h2 className="section-title">Send Us a Message</h2>
            <div className="surface surface--padded">
              <ContactForm whatsapp={whatsapp || contactNumber} />
            </div>
          </div>
          <div className="col-lg-6">
            <h2 className="section-title">Our Contact Information</h2>
            <div className="surface surface--padded">
              <IconList items={details} />
              <h3 className="fs-5">Connect with Us</h3>
              <SocialIcons />
            </div>
            {mapEmbedUrl && (
              <>
                <h2 className="section-title mt-5">Find Us on the Map</h2>
                <iframe src={mapEmbedUrl} title={`${businessName} on Google Maps`} className="content-image" height="400" allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade"></iframe>
              </>
            )}
          </div>
        </div>
      </PageSection>
    </PageMain>
  );
}
