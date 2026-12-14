/**
 * The Janm Patrika's cover: the owner's family patrika cover (owner, 2026-12-14: "Use my family's art"), from their
 * photo. The photo was straightened, the shadow across it lifted, and the hand-written name and date covered and the printer's line
 * at the foot removed (owner asked), so
 * nobody's details travel with the file (`public/patrika-cover.jpg`, 940×1540). The name box is drawn over it here:
 * रा.रा. and the person's name ONLY (owner: "no dob either, all the details are inside").
 */
const RED = '#c8281a', NAVY = '#1f3a8a'
const FONT = "'Noto Serif Devanagari','Mangal','Nirmala UI',serif"

export default function PatrikaCover({ name }) {
  const n = String(name || '')
  // the box's writing line is ~520 units long: shrink a long name to fit it
  const size = Math.min(54, Math.max(24, 520 / Math.max(1, n.length * 0.62)))
  return (
    <svg className="jp-coverart" viewBox="0 0 940 1540" role="img" aria-label={`अथ श्री जन्मपत्रिका · ${n}`}>
      <image href="/patrika-cover.jpg?v=2" x="0" y="0" width="940" height="1540" preserveAspectRatio="none" />
      <text x="284" y="1370" fontSize="30" fill={RED} fontFamily={FONT}>रा.रा.</text>
      <text x="608" y="1366" textAnchor="middle" fontSize={size} fill={NAVY} fontFamily={FONT}>{n}</text>
    </svg>
  )
}
