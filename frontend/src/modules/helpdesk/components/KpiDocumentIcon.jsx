/**
 * Crisp document-badge glyph matching the four KPI cards in the Module 3 reference.
 */
export function KpiDocumentIcon({ fillColor }) {
  return (
    <svg
      width="22"
      height="24"
      viewBox="0 0 22 24"
      fill="none"
      aria-hidden="true"
    >
      <rect x="2" y="1" width="18" height="22" rx="4" fill={fillColor} />
      <rect x="6" y="7" width="10" height="2" rx="1" fill="#FFFFFF" />
      <rect x="6" y="11" width="10" height="2" rx="1" fill="#FFFFFF" />
      <rect x="6" y="15" width="7" height="2" rx="1" fill="#FFFFFF" />
    </svg>
  );
}
