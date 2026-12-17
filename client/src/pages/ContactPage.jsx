import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { SocialIcons } from '../components/common/SocialIcons.jsx';
import { Field } from '../components/forms/Field.jsx';
import { PageMain } from '../components/layout/PageMain.jsx';
import { formatPhone, whatsappLink } from '../config/site.js';
import { useSite } from '../hooks/queries.js';
import { api } from '../lib/api.js';
import { newRequestId } from '../utils/requestId.js';
import { email, mobile, optional, required } from '../utils/validation.js';
import '../styles/pages/contact.css';

const schema = z.object({
  name: required('Name', 100, 2),
  email,
  mobile,
  subject: optional('Subject', 200),
  message: required('Message', 3000),
});
const EMPTY = { name: '', email: '', mobile: '', subject: '', message: '' };

const messageText = ({ name, email: address, mobile: phone, subject, message }) =>
  [`Name: ${name}`, `Email: ${address}`, `Mobile: ${phone}`, ...(subject ? [`Subject: ${subject}`] : []), '', message].join('\n');

/** Keeps a copy for the business. The WhatsApp message is what reaches them, so a failure here stays quiet. */
async function saveCopy(data, attempts = 3) {
  for (let i = 0; i < attempts; i += 1) {
    try {
      return await api.sendEnquiry(data);
    } catch (err) {
      if (!err.offline && err.status < 500) return undefined;
      await new Promise((r) => { setTimeout(r, 2000 * (i + 1)); });
    }
  }
  return undefined;
}

function ContactForm({ whatsapp }) {
  const [link, setLink] = useState('');
  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(schema), defaultValues: EMPTY });
  const field = (name) => ({ registration: register(name), error: errors[name]?.message });

  const onSubmit = handleSubmit((values) => {
    const url = whatsappLink(whatsapp, messageText(values));
    const tab = window.open(url, '_blank');
    if (tab) tab.opener = null;
    setLink(url);
    saveCopy({ ...values, requestId: newRequestId() });
    reset();
  });

  return (
    <form onSubmit={onSubmit} noValidate>
      <Field label="Your Name" autoComplete="name" {...field('name')} />
      <Field label="Your Email" type="email" autoComplete="email" {...field('email')} />
      <Field label="Your Mobile Number" type="tel" inputMode="tel" autoComplete="tel" {...field('mobile')} />
      <Field label="Subject" {...field('subject')} />
      <Field label="Your Message" as="textarea" rows={5} {...field('message')} />
      <button type="submit" className="btn btn-primary btn-lg">Send Message</button>
      {link && (
        <div className="alert alert-success mt-4 mb-0" role="status">
          Your message is ready in WhatsApp. Press send there to reach us. If WhatsApp did not open, <a href={link} target="_blank" rel="noopener noreferrer">open it here</a>.
        </div>
      )}
    </form>
  );
}

export default function ContactPage() {
  const { address, contactNumber, email: businessEmail, whatsapp, mapEmbedUrl, businessName } = useSite();
  return (
    <PageMain name="contact">
      <section className="py-5 bg-light-gray text-center" style={{ marginTop: '100px' }}>
        <div className="container">
          <h1 className="section-title mb-3">Get in Touch with Airoaab Technologies</h1>
          <p className="lead">We're here to answer your questions and provide expert solutions.</p>
        </div>
      </section>
      <section id="contact-content" className="py-5">
        <div className="container">
          <div className="row g-5">
            <div className="col-lg-6">
              <h3 className="mb-4 fw-bold">Send Us a Message</h3>
              <div className="contact-form">
                <ContactForm whatsapp={whatsapp || contactNumber} />
              </div>
            </div>
            <div className="col-lg-6">
              <h3 className="mb-4 fw-bold">Our Contact Information</h3>
              <div className="contact-info-card">
                {address && <p><i className="fas fa-map-marker-alt text-success"></i> {address}</p>}
                {contactNumber && <p><i className="fas fa-phone-alt text-success"></i> {formatPhone(contactNumber)}</p>}
                {businessEmail && <p><i className="fas fa-envelope text-success"></i> {businessEmail}</p>}
                <p className="mt-4">Connect with us on social media:</p>
                <SocialIcons size="fa-2x" color="text-primary" />
              </div>
              {mapEmbedUrl && (
                <>
                  <h3 className="mb-4 fw-bold">Find Us on the Map</h3>
                  <div className="map-container">
                    <iframe src={mapEmbedUrl} title={`${businessName} on Google Maps`} width="600" height="450" allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade"></iframe>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </PageMain>
  );
}
