// Kundli Milan section 6: the cross-chart overlay (src/crosschart.js). Run: node web/test_crosschart.mjs
import { overlay, buildCross, crossLines, natures, navamsha, fullAspect, CROSS_TEXT, LUCK_HOUSES } from './src/crosschart.js'

let fails = 0
const ok = (label, cond, detail) => { if (!cond) fails++; console.log(`  ${cond ? 'PASS' : '**FAIL**'}  ${label}${!cond && detail ? `  → ${detail}` : ''}`) }
const styleBreak = (lines) => {
  for (const raw of lines.flat(Infinity).filter(Boolean)) for (const q of String(raw).split(/(?<=[.?।])\s+/)) {
    if (q.split(/\s+/).length > 25) return `too long: ${q}`
    if (/[;—–]/.test(q)) return `semicolon or dash: ${q}`
  }
  return null
}
// A chart from houses (Lagn sign, 0-based). Moon 5 houses after the Sun here = waxing unless lon given.
const mk = (lag, houses, dig = {}, lon = {}) => ({
  lagna_rasi: lag,
  grahas: Object.entries(houses).map(([k, b]) => ({
    key: k, bhava: b, rasi: (lag + b - 1) % 12, longitude: lon[k] ?? ((lag + b - 1) % 12) * 30 + 15,
    dignity: k === 'rahu' || k === 'ketu' ? null : { state: dig[k] || 'neutral' },
  })),
})
const N = { grahaKey: (k) => k, rasi: (i) => `sign${i}` }

console.log('the two rules')
ok('every planet fully aspects the 7th sign', ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn'].every((k) => fullAspect(k, 0, 6)))
ok('Mangal 4 and 8, Guru 5 and 9, Shani 3 and 10', fullAspect('mars', 0, 3) && fullAspect('mars', 0, 7) && fullAspect('jupiter', 0, 4) && fullAspect('jupiter', 0, 8) && fullAspect('saturn', 0, 2) && fullAspect('saturn', 0, 9))
ok('no other full aspect', !fullAspect('sun', 0, 3) && !fullAspect('jupiter', 0, 3) && !fullAspect('venus', 0, 0))
ok('Rahu and Ketu cast none', !fullAspect('rahu', 0, 6) && !fullAspect('ketu', 0, 6))
const A = mk(0, { sun: 1, moon: 5, mars: 7, mercury: 2, jupiter: 9, venus: 12, saturn: 4, rahu: 3, ketu: 9 }, { venus: 'debilitated', saturn: 'enemy' })
const nA = natures(A)
ok('natures by ch.3 v.11', nA.sun === 'malefic' && nA.jupiter === 'benefic' && nA.venus === 'benefic' && nA.rahu === 'malefic' && nA.moon === 'benefic' && nA.mercury === 'benefic')
ok('a waning Moon is malefic', natures(mk(0, { sun: 5, moon: 1 })).moon === 'malefic')
ok('Budh with a malefic is malefic', natures(mk(0, { sun: 1, mercury: 1 })).mercury === 'malefic')
ok('the engine column wins when present', natures({ ...A, analysis: { planet_matrix: { planets: [{ graha: 'moon', natural: 'malefic' }] } } }).moon === 'malefic')

console.log('the overlay')
// Partner: Guru in A's 4th sign (on A's Shani), Shani in A's 1st sign, Shukr exalted.
const B = mk(3, { jupiter: 1, saturn: 10, venus: 9, sun: 6, moon: 11, mars: 6, mercury: 6, rahu: 2, ketu: 8 }, { venus: 'exalted' })
const o = overlay(A, B)
const row = (h) => o.rows.find((r) => r.house === h)
ok('twelve rows', o.rows.length === 12)
ok("A's 4th is under strain (own Shani sits)", row(4).strained && row(4).own.malIn.includes('saturn'))
ok("B's Guru sits on A's 4th", row(4).partner.benIn.includes('jupiter'))
ok("B's Guru fully aspects A's 8th and 12th (5th and 9th from it) and the 10th", row(8).partner.benAsp.includes('jupiter') && row(12).partner.benAsp.includes('jupiter') && row(10).partner.benAsp.includes('jupiter'))
ok("B's Shani sits on A's 1st: more pressure or both", row(1).partner.malIn.includes('saturn') && ['pressure', 'both'].includes(row(1).state))
ok('the strained lists hold only strained houses, each once', (() => { const all = Object.values(o.strained).flat(); return all.length === new Set(all).size && all.every((h) => row(h).strained) && o.rows.filter((r) => r.strained).length === all.length })())
ok('luck rows are the 2nd, 5th, 9th and 11th', o.luck.map((r) => r.house).join() === '2,5,9,11' && LUCK_HOUSES.join() === '2,5,9,11')
ok('weak planets: Shukr in fall, Shani in an enemy sign, no other', o.planets.map((p) => `${p.graha}:${p.weak}`).join() === 'venus:fall,saturn:enemy')
ok("the partner's own Shukr is exalted", o.planets[0].partnerSame === 'exalted' && o.planets[1].partnerSame === null)
ok('both directions', (() => { const x = buildCross(A, B); return x.a.rows.length === 12 && x.b.rows.length === 12 })())
ok('a chart without planets gives nothing', overlay({}, B) === null && overlay(A, {}) === null)
const blob = JSON.stringify(buildCross(A, B))
ok('no score, net, total or percent key', !/"(score|net|total|percent|verdict|points|rank)"/.test(blob))

console.log('the D9')
// D9 signs given outright. A: D9 Lagn Mesh, Shukr in Kanya (fall), Guru in Kark (exalted). B: Guru in Kanya.
const d9 = (c, lag, signs) => ({ ...c, lagna_vargas: { D9: lag }, grahas: c.grahas.map((x) => ({ ...x, vargas: { D1: x.rasi, D9: signs[x.key] ?? 0 } })) })
const A9 = d9(A, 0, { venus: 5, jupiter: 3, saturn: 9, sun: 2, moon: 1, mars: 8, mercury: 2, rahu: 4, ketu: 10 })
const B9 = d9(B, 6, { jupiter: 5, venus: 0, saturn: 2, sun: 7, moon: 8, mars: 10, mercury: 7, rahu: 1, ketu: 7 })
const nA9 = navamsha(A9)
ok('houses are counted from the D9 Lagn', nA9.lagna_rasi === 0 && nA9.grahas.find((x) => x.key === 'venus').bhava === 6)
ok('fall and exaltation by sign only', nA9.grahas.find((x) => x.key === 'venus').dignity.state === 'debilitated' && nA9.grahas.find((x) => x.key === 'jupiter').dignity.state === 'exalted' && nA9.grahas.find((x) => x.key === 'saturn').dignity === null)
ok("the natures are the birth chart's", JSON.stringify(nA9.natures) === JSON.stringify(natures(A9)))
const X = buildCross(A9, B9)
ok('D9 overlay both ways, apart from the D1', X.d9 && X.d9.a.rows.length === 12 && X.d9.b.rows.length === 12 && X.a.rows.length === 12)
ok("A's D9 Shukr is weak, and B's D9 Guru sits on it", X.d9.a.planets.length === 1 && X.d9.a.planets[0].graha === 'venus' && X.d9.a.planets[0].partner.benIn.includes('jupiter'))
ok('the D1 overlay is unchanged by the D9', JSON.stringify(X.a) === JSON.stringify(overlay(A, B)))
ok('no D9 block when a chart lacks its D9', buildCross(A, B).d9 === null && navamsha(A) === null)
ok('D9 lines keep the style', !styleBreak([crossLines(X.d9.a, { L: 'en', N, self: 'Asha', partner: 'Ravi' })].flatMap((s) => [s.strained, s.luck, s.planets.map((p) => p.lines)])))

console.log('the words')
for (const L of ['en', 'hi']) {
  const s = crossLines(o, { L, N, self: 'Asha', partner: 'Ravi' })
  const all = [s.strained, s.luck, s.planets.map((p) => p.lines), Object.values(CROSS_TEXT).flatMap((v) => (v[L] ? [v[L]] : Object.values(v).map((w) => w[L])))]
  ok(`${L}: sentence style`, !styleBreak(all), styleBreak(all))
  const text = JSON.stringify(all)
  ok(`${L}: never "removes", "cancels", "cures" or a remedy`, !/remov|cancel|cure|nullif|remedy|हटा|नष्ट|निवारण|उपाय/i.test(text))
  ok(`${L}: no fear words`, !/death|die|widow|ruin|fatal|मृत्यु|वैधव्य|नाश/i.test(text))
  ok(`${L}: the reader is not addressed`, !/\byou\b|\byour\b|आपक/i.test(text))
  ok(`${L}: a luck line for each of the four houses`, s.luck.length >= 4)
  ok(`${L}: a line set for each weak planet`, s.planets.length === 2 && s.planets.every((p) => p.lines.length >= 2))
}
ok('hi: no Latin words in our Hindi', (() => { const s = crossLines(o, { L: 'hi', N: { grahaKey: () => 'ग्रह', rasi: () => 'राशि' }, self: 'आशा', partner: 'रवि' }); return !/[A-Za-z]{3,}/.test([s.strained, s.luck, s.planets.map((p) => p.lines)].flat(Infinity).join(' ')) })())
ok('hi: common-Hindi nasals', !/न्त|न्द|ङ्ग|ञ्च|म्ब/.test(JSON.stringify(Object.values(CROSS_TEXT))))
ok('the basis says it is ours and that no text gives the rule', /our own reading/.test(CROSS_TEXT.basis.en) && /No classical text/.test(CROSS_TEXT.basis.en))

console.log(fails ? `\n${fails} FAILED` : '\nALL PASS ✓')
process.exit(fails ? 1 : 0)
