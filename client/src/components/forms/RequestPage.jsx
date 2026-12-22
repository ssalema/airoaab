import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { useSite } from '../../hooks/queries.js';
import { PageMain } from '../layout/PageMain.jsx';

/** Shared layout of the BlueAab forms. `step` names the visible part. */
export function RequestPage({ name, seo, title, subtitle, step, children }) {
  const { businessName } = useSite();
  return (
    <PageMain name={name} seo={seo}>
      <section className="page-section bg-light-gray">
        <div className="container">
          <div className="request-card surface">
            <div className="request-card__head on-dark">
              <p>{businessName}</p>
              <h1>{title}</h1>
              <p>{subtitle}</p>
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

export const SectionTitle = ({ children }) => <h2 className="request-section">{children}</h2>;

export const ErrorBox = ({ children }) => (children ? <div className="alert alert-danger" role="alert">{children}</div> : null);

export function SubmitButton({ sending, reading = false, progress = 0, incomplete = false, children }) {
  return (
    <>
      <button type="submit" className="btn btn-primary btn-lg w-100 mt-2" disabled={sending || reading || incomplete}>
        {sending ? (progress > 0 && progress < 100 ? `Uploading ${progress}%` : 'Submitting…') : reading ? 'Preparing File…' : children}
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

/** Shown after a form is sent. */
export function SuccessPanel({ title, label, number, rows, note, emailSentTo, children }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(number);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Copying is blocked; the number stays on screen.
    }
  };
  return (
    <div className="text-center py-3" role="status">
      <i className="fas fa-check-circle success-icon" aria-hidden="true"></i>
      <h2 className="fw-bold fs-3 mt-3">{title}</h2>
      {number && (
        <>
          <p className="text-muted mb-1">{label}</p>
          <p className="fs-3 fw-bold text-primary mb-2 tw:break-all">{number}</p>
          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={copy}>
            <i className={`fas ${copied ? 'fa-check' : 'fa-copy'} me-1`} aria-hidden="true"></i> {copied ? 'Copied' : 'Copy Number'}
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
