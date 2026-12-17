/** List with icons: { icon, title, text }. `columns` uses two columns on wide screens. */
export function IconList({ items, columns = false }) {
  return (
    <ul className={`icon-list${columns ? ' icon-list--columns' : ''}`}>
      {items.map(({ icon, title, text }) => (
        <li key={title}>
          <i className={`fas ${icon}`} aria-hidden="true"></i>
          <div>
            <h3>{title}</h3>
            {text && <p>{text}</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}
