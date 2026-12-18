import { useRef } from 'react';
import { Modal } from '../common/Modal.jsx';
import { ProductDetails } from './ProductDetails.jsx';

/** `actions` ({ to, title, icon }) are shown next to "Enquire Now". */
export function ProductModal({ product, onClose, actions = [] }) {
  // Keep the last product visible while the window fades out.
  const last = useRef(product);
  if (product) last.current = product;
  const p = last.current;

  return (
    <Modal open={Boolean(product)} onClose={onClose} label={p?.name}>
      {p && <ProductDetails product={p} actions={actions} />}
    </Modal>
  );
}
