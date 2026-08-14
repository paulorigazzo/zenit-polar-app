type ZenitPolarLogoProps = {
  size?: number;
  className?: string;
};

export function ZenitPolarLogo({ size = 44, className = '' }: ZenitPolarLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 48"
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id="zp-bg" x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
          <stop stopColor="#6366f1" />
          <stop offset="1" stopColor="#2563eb" />
        </linearGradient>
        <linearGradient id="zp-ring" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ffffff" stopOpacity="0.18" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.04" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="14" fill="url(#zp-bg)" />
      <rect
        x="1"
        y="1"
        width="46"
        height="46"
        rx="13"
        fill="none"
        stroke="url(#zp-ring)"
        strokeWidth="1"
      />
      <path
        d="M24 8.5l1.35 2.7 3 .45-2.17 2.12.5 3L24 14.9l-2.68 1.42.5-3-2.17-2.12 3-.45L24 8.5z"
        fill="#fff"
        opacity="0.95"
      />
      <text
        x="24"
        y="24.5"
        textAnchor="middle"
        fontFamily="ui-monospace, 'JetBrains Mono', monospace"
        fontSize="5.5"
        fontWeight="700"
        fill="#c7d2fe"
        letterSpacing="0.5"
      >
        Z E N I T
      </text>
      <text
        x="24"
        y="29.5"
        textAnchor="middle"
        fontFamily="ui-monospace, 'JetBrains Mono', monospace"
        fontSize="4"
        fill="#ffffff"
        opacity="0.45"
        letterSpacing="1"
      >
        ↕ ↕ ↕ ↕ ↕
      </text>
      <text
        x="24"
        y="34.5"
        textAnchor="middle"
        fontFamily="ui-monospace, 'JetBrains Mono', monospace"
        fontSize="5.5"
        fontWeight="700"
        fill="#67e8f9"
        letterSpacing="0.5"
      >
        P O L A R
      </text>
    </svg>
  );
}
