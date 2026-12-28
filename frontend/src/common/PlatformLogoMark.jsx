export function PlatformLogoMark({ width = 32, height = 34 }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 36 38"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      {/* Top white layer */}
      <path d="M18 2L33 10L18 18L3 10L18 2Z" fill="#FFFFFF" />
      {/* Middle light-blue layer */}
      <path
        d="M3 16.5L18 24.5L33 16.5L33 19.5L18 27.5L3 19.5V16.5Z"
        fill="#70AED0"
      />
      {/* Bottom warm gold layer */}
      <path
        d="M3 23.5L18 31.5L33 23.5V26.5L18 34.5L3 26.5V23.5Z"
        fill="#E0C88F"
      />
    </svg>
  );
}
