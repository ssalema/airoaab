/** Page numbers around the current one, e.g. 1 … 4 5 6 … 20 (null marks a gap). */
function pageNumbers(page, total) {
  const wanted = [...new Set([1, page - 1, page, page + 1, total])].filter((n) => n >= 1 && n <= total);
  return wanted.flatMap((n, i) => (i && n - wanted[i - 1] > 1 ? [null, n] : [n]));
}

export function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  const item = (label, target, { disabled, active } = {}) => (
    <li key={label} className={`page-item${disabled ? ' disabled' : ''}${active ? ' active' : ''}`}>
      <button type="button" className="page-link" disabled={disabled} aria-current={active ? 'page' : undefined} onClick={() => onChange(target)}>
        {label}
      </button>
    </li>
  );
  return (
    <nav aria-label="Pages" className="mt-5">
      <ul className="pagination justify-content-center">
        {item('Previous', page - 1, { disabled: page <= 1 })}
        {pageNumbers(page, totalPages).map((n, i) =>
          n ? item(n, n, { active: n === page }) : (
            <li key={`gap${i}`} className="page-item disabled">
              <span className="page-link">…</span>
            </li>
          ),
        )}
        {item('Next', page + 1, { disabled: page >= totalPages })}
      </ul>
    </nav>
  );
}
