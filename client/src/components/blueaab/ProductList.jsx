import { formatDate } from '../../utils/date.js';
import { reasonText, warrantyText } from '../../utils/details.js';

function Summary({ product, note }) {
  return (
    <span className="product-option__text">
      <strong>{product.name}</strong>
      <span>Model: {product.modelNumber}</span>
      <span>Serial No: {product.serialNumber}</span>
      <span>Purchased: {formatDate(product.purchaseDate)}</span>
      <span>Warranty: {warrantyText(product.warranty)}</span>
      {note && <small>{note}</small>}
      {product.reason && <small>{reasonText(product.status, product.reason)}</small>}
    </span>
  );
}

/** `onSelect` makes products selectable. `blocked` returns why a product cannot be chosen. */
export function ProductList({ products, selected, onSelect, blocked = () => '' }) {
  return (
    <div className="tw:grid tw:gap-3" role={onSelect ? 'radiogroup' : undefined} aria-label={onSelect ? 'Registered products' : undefined}>
      {products.map((p) => {
        const reason = blocked(p);
        if (!onSelect) return <div key={p._id} className="product-option"><Summary product={p} note={p.status === 'rejected' && 'This registration was not approved.'} /></div>;
        return (
          <label key={p._id} className={`product-option is-choice${selected === p._id ? ' is-selected' : ''}${reason ? ' is-blocked' : ''}`}>
            <input type="radio" className="form-check-input" name="product" value={p._id} checked={selected === p._id} disabled={Boolean(reason)} onChange={() => onSelect(p._id)} />
            <Summary product={p} note={reason} />
          </label>
        );
      })}
    </div>
  );
}
