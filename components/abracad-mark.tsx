export function AbraCADMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden className={className}>
      {/* Precision drafting frame */}
      <rect
        x="1"
        y="1"
        width="30"
        height="30"
        rx="7"
        fill="#0F172A"
        stroke="#273549"
        strokeWidth="1"
      />
      {/* Corner registration hairlines */}
      <path
        d="M5 8V5H8M24 5H27V8M27 24V27H24M8 27H5V24"
        stroke="#475569"
        strokeWidth="1"
        strokeLinecap="square"
      />
      {/* Isometric parametric solid: top face */}
      <path
        d="M16 7.5L23.5 11.8L16 16.1L8.5 11.8L16 7.5Z"
        fill="#EFF6FF"
        stroke="#60A5FA"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      {/* Left extruded face */}
      <path
        d="M8.5 11.8L16 16.1V24.5L8.5 20.2V11.8Z"
        fill="#2563EB"
        stroke="#93C5FD"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      {/* Right extruded face */}
      <path
        d="M23.5 11.8L16 16.1V24.5L23.5 20.2V11.8Z"
        fill="#1E3A8A"
        stroke="#60A5FA"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      {/* Caliper / push-pull datum dot */}
      <circle cx="16" cy="11.8" r="2" fill="#D94826" />
    </svg>
  );
}
