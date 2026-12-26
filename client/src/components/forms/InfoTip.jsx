/** Info icon with its text in a tooltip, on hover, keyboard focus or tap. `id` is for the control's aria-describedby. */
export function InfoTip({ id, label, children }) {
  return (
    <>
      <span className="info-tip" tabIndex={0} role="img" aria-label={`About ${label}`}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 16v-4M12 8h.01" />
        </svg>
      </span>
      <span id={id} role="tooltip" className="info-tip__text">{children}</span>
    </>
  );
}
