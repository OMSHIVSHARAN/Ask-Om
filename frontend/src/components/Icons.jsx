/* Crisp, colorful, filled icons (no wireframes, no emojis) */

export function WifiIcon({ size = 15, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M2.5 8.82A14.5 14.5 0 0 1 21.5 8.82"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M5.8 12.45a9.75 9.75 0 0 1 12.4 0"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M9.15 15.95a4.9 4.9 0 0 1 5.7 0"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <circle cx="12" cy="19.1" r="1.6" fill="currentColor" />
    </svg>
  )
}

export function SearchIcon({ size = 14, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="2.2" />
      <path d="M16 16L20.5 20.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  )
}

export function InfoIcon({ size = 14, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z" />
    </svg>
  )
}

export function SparkleIcon({ size = 16, color = '#2563eb', className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={color}
      className={className}
      aria-hidden="true"
    >
      <path d="M12 2C12.6 7.4 16.6 11.4 22 12C16.6 12.6 12.6 16.6 12 22C11.4 16.6 7.4 12.6 2 12C7.4 11.4 11.4 7.4 12 2Z" />
      <path d="M19.5 3.5C19.75 5.25 20.75 6.25 22.5 6.5C20.75 6.75 19.75 7.75 19.5 9.5C19.25 7.75 18.25 6.75 16.5 6.5C18.25 6.25 19.25 5.25 19.5 3.5Z" opacity="0.8" />
    </svg>
  )
}

export function PaperPlaneIcon({ size = 16, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M2.3 3.3a1 1 0 0 1 1.07-.18l18 8a1 1 0 0 1 0 1.82l-18 8a1 1 0 0 1-1.36-1.22L4.28 13H12a1 1 0 1 0 0-2H4.28L2.01 4.28A1 1 0 0 1 2.3 3.3Z" />
    </svg>
  )
}

/* Crisp sky-blue Folder SVG for Desktop icons */
export function FolderIcon({ size = 60, idSuffix = 'default' }) {
  const backGradId = `folder-back-${idSuffix}`
  const frontGradId = `folder-front-${idSuffix}`

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
    >
      <defs>
        <linearGradient id={backGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#1d4ed8" />
        </linearGradient>
        <linearGradient id={frontGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#60a5fa" />
          <stop offset="14%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#60a5fa" />
        </linearGradient>
      </defs>
      {/* Back tab & body */}
      <path
        d="M6 15.5C6 12.46 8.46 10 11.5 10H23.2c1.64 0 3.19.74 4.22 2.02L29.6 14.7c.57.71 1.43 1.12 2.34 1.12H52.5C55.54 15.82 58 18.28 58 21.32V49c0 3.31-2.69 6-6 6H12c-3.31 0-6-2.69-6-6V15.5Z"
        fill={`url(#${backGradId})`}
      />
      {/* Inner subtle sheet edge */}
      <rect x="8.5" y="18.2" width="47" height="5" rx="2.5" fill="#bfdbfe" fillOpacity="0.55" />
      {/* Front glossy flap */}
      <rect x="5" y="21" width="54" height="34" rx="5.5" fill={`url(#${frontGradId})`} />
    </svg>
  )
}

/* Crisp white folded-corner Document SVG for Resume.pdf */
export function DocumentIcon({ size = 58 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
    >
      <defs>
        <linearGradient id="doc-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#e5e7eb" />
        </linearGradient>
        <linearGradient id="doc-fold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f3f4f6" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </linearGradient>
      </defs>
      {/* Main paper sheet */}
      <path
        d="M14 6h25l13 13v35c0 2.76-2.24 5-5 5H14c-2.76 0-5-2.24-5-5V11c0-2.76 2.24-5 5-5Z"
        fill="url(#doc-bg)"
      />
      {/* Folded corner */}
      <path d="M39 6l13 13H43.5A4.5 4.5 0 0 1 39 14.5V6Z" fill="url(#doc-fold)" />
      {/* Mini blue header accent */}
      <rect x="17" y="16" width="16" height="4" rx="2" fill="#0ea5e9" />
      {/* Mini text lines */}
      <rect x="17" y="25" width="27" height="2.6" rx="1.3" fill="#94a3b8" />
      <rect x="17" y="31" width="27" height="2.6" rx="1.3" fill="#cbd5e1" />
      <rect x="17" y="37" width="22" height="2.6" rx="1.3" fill="#cbd5e1" />
      <rect x="17" y="43" width="25" height="2.6" rx="1.3" fill="#cbd5e1" />
      {/* Small PDF badge */}
      <rect x="20" y="49" width="21" height="7" rx="2" fill="#ef4444" />
      <text
        x="30.5"
        y="54.2"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="5.2"
        fontWeight="700"
      >
        PDF
      </text>
    </svg>
  )
}

/* ===== Crisp colorful Dock app icons (44x44 rounded squares) ===== */

export function FinderDockIcon({ size = 44 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="dock-finder-blue" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#1d4ed8" />
        </linearGradient>
        <linearGradient id="dock-finder-right" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#dbeafe" />
        </linearGradient>
        <clipPath id="dock-finder-clip">
          <rect width="48" height="48" rx="11" />
        </clipPath>
      </defs>
      <g clipPath="url(#dock-finder-clip)">
        <rect width="48" height="48" fill="url(#dock-finder-blue)" />
        {/* Right half light smiling face panel */}
        <path
          d="M27.5 0H48V48H22.5C24.2 40.5 23.8 33 20.5 28H26.5C25.2 19 25.5 9.5 27.5 0Z"
          fill="url(#dock-finder-right)"
        />
        {/* Subtle face divider line */}
        <path
          d="M27.5 0C25.5 9.5 25.2 19 26.5 28H20.5C23.8 33 24.2 40.5 22.5 48"
          stroke="#1e3a8a"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          opacity="0.35"
        />
        {/* Eyes */}
        <rect x="13.5" y="13.5" width="3.2" height="6.8" rx="1.6" fill="#0f172a" />
        <rect x="31.5" y="13.5" width="3.2" height="6.8" rx="1.6" fill="#0f172a" />
        {/* Smile */}
        <path
          d="M12.5 31.5C16.2 37.2 31.8 37.2 35.5 31.5"
          stroke="#0f172a"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </g>
      <rect x="0.5" y="0.5" width="47" height="47" rx="10.5" stroke="rgba(255,255,255,0.35)" />
    </svg>
  )
}

export function SafariDockIcon({ size = 44 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="dock-safari-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f8fafc" />
          <stop offset="100%" stopColor="#e2e8f0" />
        </linearGradient>
        <linearGradient id="dock-safari-compass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="50%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#1d4ed8" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="11" fill="url(#dock-safari-bg)" />
      <circle cx="24" cy="24" r="18.5" fill="url(#dock-safari-compass)" />
      <circle cx="24" cy="24" r="16.5" stroke="rgba(255,255,255,0.45)" strokeWidth="0.9" />
      {/* Compass tick marks */}
      <g stroke="rgba(255,255,255,0.85)" strokeWidth="1.2" strokeLinecap="round">
        <line x1="24" y1="7.5" x2="24" y2="10.5" />
        <line x1="24" y1="37.5" x2="24" y2="40.5" />
        <line x1="7.5" y1="24" x2="10.5" y2="24" />
        <line x1="37.5" y1="24" x2="40.5" y2="24" />
        <line x1="12.3" y1="12.3" x2="14.2" y2="14.2" />
        <line x1="33.8" y1="33.8" x2="35.7" y2="35.7" />
        <line x1="35.7" y1="12.3" x2="33.8" y2="14.2" />
        <line x1="14.2" y1="33.8" x2="12.3" y2="35.7" />
      </g>
      {/* Red/White needle pointing NE */}
      <polygon points="34.2,13.8 26.8,26.8 21.2,21.2" fill="#ef4444" />
      <polygon points="13.8,34.2 21.2,21.2 26.8,26.8" fill="#ffffff" />
      <circle cx="24" cy="24" r="1.4" fill="#cbd5e1" />
      <rect x="0.5" y="0.5" width="47" height="47" rx="10.5" stroke="rgba(255,255,255,0.55)" />
    </svg>
  )
}

export function NotesDockIcon({ size = 44 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="dock-notes-top" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
        <clipPath id="dock-notes-clip">
          <rect width="48" height="48" rx="11" />
        </clipPath>
      </defs>
      <g clipPath="url(#dock-notes-clip)">
        <rect width="48" height="48" fill="#fffbeb" />
        {/* Yellow notepad header */}
        <rect width="48" height="14" fill="url(#dock-notes-top)" />
        {/* Subtle dashed tear line */}
        <line
          x1="0"
          y1="14"
          x2="48"
          y2="14"
          stroke="#d97706"
          strokeWidth="1"
          strokeDasharray="2 2"
          opacity="0.5"
        />
        {/* Ruled note lines */}
        <line x1="6" y1="22" x2="42" y2="22" stroke="#cbd5e1" strokeWidth="1.2" />
        <line x1="6" y1="29" x2="42" y2="29" stroke="#cbd5e1" strokeWidth="1.2" />
        <line x1="6" y1="36" x2="42" y2="36" stroke="#cbd5e1" strokeWidth="1.2" />
        {/* Mini handwriting strokes */}
        <rect x="8" y="18" width="18" height="2.4" rx="1.2" fill="#475569" opacity="0.7" />
        <rect x="8" y="25" width="26" height="2.2" rx="1.1" fill="#64748b" opacity="0.6" />
        <rect x="8" y="32" width="21" height="2.2" rx="1.1" fill="#64748b" opacity="0.55" />
      </g>
      <rect x="0.5" y="0.5" width="47" height="47" rx="10.5" stroke="rgba(255,255,255,0.45)" />
    </svg>
  )
}

export function TerminalDockIcon({ size = 44 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="dock-term-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="11" fill="url(#dock-term-bg)" />
      <rect x="3.5" y="3.5" width="41" height="41" rx="8" fill="#111827" stroke="#475569" strokeWidth="1" />
      {/* >_ prompt */}
      <path
        d="M12 16.5L19.5 22L12 27.5"
        stroke="#f8fafc"
        strokeWidth="2.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line
        x1="22.5"
        y1="28.5"
        x2="33"
        y2="28.5"
        stroke="#38bdf8"
        strokeWidth="2.9"
        strokeLinecap="round"
      />
      <rect x="0.5" y="0.5" width="47" height="47" rx="10.5" stroke="rgba(255,255,255,0.28)" />
    </svg>
  )
}

export function ResumeDockIcon({ size = 44 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="dock-resume-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#e2e8f0" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="11" fill="url(#dock-resume-bg)" />
      <rect x="10" y="9" width="14" height="3.5" rx="1.75" fill="#0ea5e9" />
      <rect x="10" y="16.5" width="28" height="2.4" rx="1.2" fill="#64748b" />
      <rect x="10" y="22" width="25" height="2.4" rx="1.2" fill="#94a3b8" />
      <rect x="10" y="27.5" width="28" height="2.4" rx="1.2" fill="#94a3b8" />
      <rect x="10" y="33" width="18" height="2.4" rx="1.2" fill="#cbd5e1" />
      <rect x="29" y="33" width="10" height="6" rx="1.8" fill="#ef4444" />
      <text
        x="34"
        y="37.6"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="4"
        fontWeight="700"
        fontFamily="Inter, -apple-system, sans-serif"
      >
        PDF
      </text>
      <rect x="0.5" y="0.5" width="47" height="47" rx="10.5" stroke="rgba(255,255,255,0.65)" />
    </svg>
  )
}
