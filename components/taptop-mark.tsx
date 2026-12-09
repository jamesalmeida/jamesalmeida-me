export function TapTopMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden className={className}>
      <rect
        x="1"
        y="1"
        width="30"
        height="30"
        rx="8"
        fill="#121826"
        stroke="rgba(255,255,255,0.12)"
      />
      {/* Upper display half (above the fold) */}
      <rect
        x="7"
        y="6.5"
        width="18"
        height="9.5"
        rx="2.2"
        fill="#1A2333"
        stroke="#F5B83D"
        strokeWidth="1.4"
      />
      <rect x="9.5" y="9.2" width="6.5" height="1.6" rx="0.8" fill="#F2F5FA" fillOpacity="0.85" />
      <rect x="9.5" y="12" width="4" height="1.4" rx="0.7" fill="#3EDC81" />
      {/* Hinge line */}
      <line
        x1="6.5"
        y1="18.2"
        x2="25.5"
        y2="18.2"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="1"
      />
      {/* Lower keyboard half (below the fold) */}
      <rect x="7" y="20.2" width="3.5" height="2.2" rx="0.7" fill="#2B374D" />
      <rect x="11.5" y="20.2" width="3.5" height="2.2" rx="0.7" fill="#2B374D" />
      <rect x="16" y="20.2" width="3.5" height="2.2" rx="0.7" fill="#2B374D" />
      <rect x="20.5" y="20.2" width="4.5" height="2.2" rx="0.7" fill="#F5B83D" fillOpacity="0.9" />
      <rect x="9.5" y="23.4" width="13" height="2.1" rx="0.8" fill="#232D3F" />
    </svg>
  );
}
