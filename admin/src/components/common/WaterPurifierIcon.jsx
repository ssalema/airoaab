/**
 * Water purifier line icon for BlueAab. Drawn on lucide's 24px grid with the same
 * stroke rules and props (size, strokeWidth, color), so it sits with the other menu icons.
 */
export function WaterPurifierIcon({ size = 24, strokeWidth = 2, color = 'currentColor', ...props }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <rect x="4" y="2" width="16" height="20" rx="3" />
      <path d="M4 12h16" />
      <path d="M12 4.5c-1.3 1.6-2 2.7-2 3.6a2 2 0 0 0 4 0c0-.9-.7-2-2-3.6z" />
      <path d="M12 12v2" />
      <path d="M9.5 16h5l-.6 3.5h-3.8z" />
    </svg>
  );
}
