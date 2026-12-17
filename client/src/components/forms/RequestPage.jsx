import { AnimatePresence, motion } from 'framer-motion';
import { Check, CheckCircle2, Copy } from 'lucide-react';
import { useState } from 'react';
import { useSite } from '../../hooks/queries.js';
import { PageMain } from '../layout/PageMain.jsx';

/** Shared frame of the BlueAab forms. `step` names the visible part, for the change between them. */
export function RequestPage({ name, seo, title, subtitle, step, children }) {
  const { businessName } = useSite();
  return (
    <PageMain name={name} seo={seo}>
      <section className="py-5 bg-light-gray" style={{ marginTop: '100px' }}>
        <div className="container">
          <div className="request-card">
            <div className="request-card__head">
              <h1>{businessName}</h1>
              <p className="fs-5">{title}</p>
              <p className="small mt-1">{subtitle}</p>
            </div>
            <div className="request-card__body">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={step} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                  {children}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>
    </PageMain>
  );
}

export const SectionTitle = ({ children }) => <h3 className="request-section">{children}</h3>;

export const ErrorBox = ({ children }) => (children ? <div className="alert alert-danger" role="alert">{children}</div> : null);

export function SubmitButton({ sending, progress = 0, children }) {
  return (
    <>
      <button type="submit" className="request-submit mt-2" disabled={sending}>
        {sending ? (progress > 0 && progress < 100 ? `Uploading ${progress}%` : 'Submitting…') : children}
      </button>
      {sending && progress > 0 && (
        <div className="progress mt-2" style={{ height: 6 }}>
          <div className="progress-bar" style={{ width: `${progress}%` }} role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Upload" />
        </div>
      )}
    </>
  );
}

export function ReadOnlyDetails({ rows }) {
  return (
    <dl className="readonly-details">
      {rows.filter(([, value]) => value).map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** The end of a form: a number to keep, what was sent in and where to go next. */
export function SuccessPanel({ title, label, number, rows, note, emailSentTo, children }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(number);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Copying is not allowed in this browser; the number stays on screen.
    }
  };
  const Icon = copied ? Check : Copy;
  return (
    <div className="text-center py-3" role="status">
      <CheckCircle2 size={64} className="text-success tw:mx-auto" aria-hidden="true" />
      <h2 className="fw-bold fs-3 mt-3">{title}</h2>
      {number && (
        <>
          <p className="text-muted mb-1">{label}</p>
          <p className="fs-3 fw-bold text-primary mb-2 tw:break-all">{number}</p>
          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={copy}>
            <Icon size={16} className="me-1" aria-hidden="true" /> {copied ? 'Copied' : 'Copy Number'}
          </button>
        </>
      )}
      <p className="mt-4 mb-1">{note}</p>
      {emailSentTo && <p className="text-muted">A confirmation email will be sent to {emailSentTo}.</p>}
      {rows && <div className="text-start mt-4"><ReadOnlyDetails rows={rows} /></div>}
      <div className="d-flex flex-wrap justify-content-center gap-2 mt-4">{children}</div>
    </div>
  );
}
