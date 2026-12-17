/** Filter buttons. `options` are [value, label] pairs. */
export function FilterPills({ label, options, value, onChange }) {
  return (
    <div className="filter-pills" role="group" aria-label={label}>
      {options.map(([key, text]) => (
        <button key={key} type="button" className={`btn btn-outline-primary${value === key ? ' active' : ''}`} aria-pressed={value === key} onClick={() => onChange(key)}>
          {text}
        </button>
      ))}
    </div>
  );
}
