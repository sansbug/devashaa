// node web/test_padaedge.mjs
import { padaEdge, PADA_DEG } from './src/padaedge.js'
let bad = 0
const ok = (c, m) => { console.log(`  ${c ? 'OK' : 'FAIL'} ${m}`); if (!c) bad++ }
// The reference chart's Surya: 0.08″ short of 10° Mithun, the line between Ardra pada 1 and 2.
const sun = padaEdge(70 - 0.08 / 3600)
ok(sun && sun.pada === 1 && sun.across === 2 && sun.nakshatra === 'same', 'Surya 0.08″ short of 10° Mithun: pada 1, pada 2 across')
ok(Math.abs(sun.arcsec - 0.08) < 1e-3, 'the distance is reported in arc-seconds')
// Just past the line: the same pair, the other way round.
const past = padaEdge(70 + 10 / 3600)
ok(past && past.pada === 2 && past.across === 1, '10″ past the line: pada 2, pada 1 across')
// The end of a Nakshatr: pada 4, with pada 1 of the next Nakshatr across.
const end = padaEdge(13 + 20 / 60 - 5 / 3600)
ok(end && end.pada === 4 && end.across === 1 && end.nakshatra === 'next', 'end of Ashwini: pada 1 of the next Nakshatr across')
const start = padaEdge(13 + 20 / 60 + 5 / 3600)
ok(start && start.pada === 1 && start.across === 4 && start.nakshatra === 'previous', 'start of Bharani: pada 4 of the Nakshatr before')
// The circle closes: the end of Revati meets the start of Ashwini.
const wrap = padaEdge(360 - 1 / 3600), zero = padaEdge(1 / 3600)
ok(wrap && wrap.pada === 4 && wrap.across === 1 && wrap.nakshatra === 'next', 'end of Revati wraps to Ashwini')
ok(zero && zero.pada === 1 && zero.across === 4 && zero.nakshatra === 'previous', 'start of Ashwini wraps to Revati')
// Clear of any line: no note.
ok(padaEdge(70 + PADA_DEG / 2) === null, 'the middle of a pada gives no note')
ok(padaEdge(70 - 61 / 3600) === null && padaEdge(70 - 59 / 3600) !== null, 'the tolerance is one arc-minute')
ok(padaEdge(undefined) === null && padaEdge(NaN) === null, 'a missing longitude gives no note')
console.log(bad ? `\n${bad} FAILED` : '\nALL PASS ✓'); process.exit(bad ? 1 : 0)
