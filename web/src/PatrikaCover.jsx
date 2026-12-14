/**
 * The Janm Patrika's cover (owner, 2026-12-14): the cover image the owner supplied, in the style of their family
 * patrika (`public/patrika-cover.jpg`, 1086×1448). "name appears in that yellow tile": the person's NAME only is
 * written on the tile's line (owner: "no dob either, all the details are inside"). Never a date, place or address.
 * The tile is x 315-975, y 1203-1368; its line is at y 1253, x 360-940.
 */
const NAVY = '#1f3a8a'
const FONT = "'Noto Serif Devanagari','Mangal','Nirmala UI',serif"

export default function PatrikaCover({ name }) {
  const n = String(name || '')
  // the line is ~580 units long: shrink a long name to fit it
  const size = Math.min(46, Math.max(22, 560 / Math.max(1, n.length * 0.6)))
  return (
    <svg className="jp-coverart" viewBox="0 0 1086 1448" role="img" aria-label={`अथ श्री जन्मपत्रिका · ${n}`}>
      <image href="/patrika-cover.jpg?v=4" x="0" y="0" width="1086" height="1448" preserveAspectRatio="none" />
      <text x="650" y="1243" textAnchor="middle" fontSize={size} fontWeight="600" fill={NAVY} fontFamily={FONT}>{n}</text>
    </svg>
  )
}
