/**
 * Devashaa mark — the Janm Patrika's top medallion (owner, 2026-12-17: "take this as logo from janm patrika").
 *
 * The same drawing as JanmPatrika.jsx's Medallion: ॐ inside a ring of sixteen petals, in the patrika's
 * vermilion, set on the patrika's paper. It is a fixed colour, not a theme colour, so the mark looks the
 * same on every theme (on Midnight the paper disc keeps it readable). The ॐ is a text glyph: every
 * system with a Devanagari font draws it (Nirmala UI on Windows, Noto on Android, Kohinoor on Apple).
 *
 * public/favicon.svg and the PNG icons are this drawing too: change them together.
 */

export const MARK_RED = '#d8361b'
export const MARK_PAPER = '#fff8ec'
const PETALS = Array.from({ length: 16 }, (_, i) => i * 22.5)

export function LogoMark({ size = 48, className = '' }) {
  return (
    <svg
      className={`logo-mark ${className}`}
      width={size} height={size} viewBox="0 0 64 64"
      role="img" aria-label="Devashaa"
    >
      <circle cx="32" cy="32" r="31" fill={MARK_PAPER} />
      <g fill="none" stroke={MARK_RED}>
        <circle cx="32" cy="32" r="29.6" strokeWidth="2.4" />
        <circle cx="32" cy="32" r="26.2" strokeWidth=".8" />
        {PETALS.map((a) => (
          <ellipse key={a} cx="32" cy="10.6" rx="2.7" ry="4.7" strokeWidth="1"
                   transform={`rotate(${a} 32 32)`} />
        ))}
        <circle cx="32" cy="32" r="16" strokeWidth="1.4" />
      </g>
      <text x="32" y="39.6" textAnchor="middle" fill={MARK_RED} fontSize="20" fontWeight="700"
            fontFamily="'Nirmala UI','Noto Sans Devanagari','Kohinoor Devanagari','Mangal',sans-serif">ॐ</text>
    </svg>
  )
}

export default function Logo() {
  return (
    <div className="logo">
      <LogoMark />
      <div className="logo-text">
        <span className="logo-word">devashaa</span>
        <span className="logo-tag">Jyotiṣa · Vedic birth charts</span>
      </div>
    </div>
  )
}
