// A planet within one arc-minute of the line between two padas. Another program,
// with an ephemeris or ayanamsa a fraction of a second different, can show the
// pada on the other side. A pada is 3°20′ (a 108th of the circle).
export const PADA_DEG = 360 / 108
export const EDGE_ARCMIN = 1

/** null, or { pada, across, nakshatra: 'same' | 'next' | 'previous', arcsec }. */
export function padaEdge(longitude, toleranceArcmin = EDGE_ARCMIN) {
  if (typeof longitude !== 'number' || !isFinite(longitude)) return null
  const x = ((((longitude % 360) + 360) % 360) / PADA_DEG)
  const q = Math.min(107, Math.floor(x + 1e-9))
  const frac = x - q
  const before = frac * PADA_DEG * 3600            // arc-seconds past the pada's start
  const after = (1 - frac) * PADA_DEG * 3600       // arc-seconds short of its end
  const tol = toleranceArcmin * 60
  if (before > tol && after > tol) return null
  const pada = (q % 4) + 1
  const up = after <= before
  const other = (((q + (up ? 1 : -1)) % 108) + 108) % 108
  const sameNak = Math.floor(other / 4) === Math.floor(q / 4)
  return {
    pada,
    across: (other % 4) + 1,
    nakshatra: sameNak ? 'same' : (up ? 'next' : 'previous'),
    arcsec: Math.min(before, after),
  }
}
