import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

/** `narrow`: a small window for a short message. */
export function Modal({ open, onClose, label, narrow = false, children }) {
  const panel = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const opener = document.activeElement;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key !== 'Tab') return;
      // Keep keyboard focus inside the dialog.
      const items = [...panel.current.querySelectorAll('a[href],button:not([disabled])')];
      const edge = e.shiftKey ? items[0] : items.at(-1);
      if (document.activeElement === edge || !panel.current.contains(document.activeElement)) {
        e.preventDefault();
        (e.shiftKey ? items.at(-1) : items[0])?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    panel.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      opener?.focus?.();
    };
  }, [open, onClose]);

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="tw:fixed tw:inset-0 tw:z-[1080] tw:flex tw:items-center tw:justify-center tw:bg-black/60 tw:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            tabIndex={-1}
            className={`tw:relative tw:max-h-[90dvh] tw:w-full ${narrow ? 'tw:max-w-[440px]' : 'tw:max-w-[900px]'} tw:overflow-y-auto tw:overscroll-contain tw:rounded-lg tw:bg-white tw:p-5 tw:shadow-2xl tw:outline-none tw:md:p-8`}
            initial={{ y: 24 }}
            animate={{ y: 0 }}
            exit={{ y: 24 }}
            transition={{ duration: 0.2 }}
          >
            <button type="button" className="modal-x" onClick={onClose} aria-label="Close">
              <i className="fas fa-times" aria-hidden="true"></i>
            </button>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
