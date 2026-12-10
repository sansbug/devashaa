// Ravan Samhita's Yogs: the words and the checks in src/ravansamhita.js.
// Run: node web/test_ravansamhita.mjs [port]   (with the local API up it also prints the reference chart)
import { RS_YOGS, RS_NOTE, RS_SOURCE, RS_LEFT_OUT, rsYogs } from './src/ravansamhita.js'

let fails = 0
const ok = (label, cond, detail) => { if (!cond) fails++; console.log(`  ${cond ? 'PASS' : '**FAIL**'}  ${label}${!cond && detail ? `  → ${detail}` : ''}`) }
const styleBreak = (lines) => {
  for (const raw of lines.flat(Infinity).filter(Boolean)) for (const q of String(raw).split(/(?<=[.?।])\s+/)) {
    if (q.split(/\s+/).length > 25) return `too long: ${q}`
    if (/[;—–]/.test(q)) return `semicolon or dash: ${q}`
  }
  return null
}
const words = (l) => RS_YOGS.flatMap((y) => [y.rule[l], y.effect?.[l], y.unchecked?.[l], y.partialNote?.[l]])

console.log('The words:')
{
  const en = [words('en'), RS_NOTE.en, RS_SOURCE.en, RS_LEFT_OUT.en]
  const hi = [words('hi'), RS_NOTE.hi, RS_SOURCE.hi, RS_LEFT_OUT.hi]
  ok('our sentences are short with one idea each', !styleBreak(en), styleBreak(en))
  ok('the Hindi too', !styleBreak(hi), styleBreak(hi))
  ok('every Yog has both languages', RS_YOGS.every((y) => y.name.en && y.name.hi && y.rule.en && y.rule.hi && (y.unchecked || (y.effect.en && y.effect.hi))))
  ok('every page is in the chapter (PDF pp.864-891)', RS_YOGS.every((y) => y.p.split('-').every((n) => +n >= 864 && +n <= 891)), RS_YOGS.find((y) => !y.p.split('-').every((n) => +n >= 864 && +n <= 891))?.id)
  ok('ids are unique', new Set(RS_YOGS.map((y) => y.id)).size === RS_YOGS.length)
  const eff = JSON.stringify(RS_YOGS.map((y) => [y.effect, y.rule]))
  ok('no lifespan or death in any result', !/hundred|100 years|lifespan|long life|\bdeath|\bdie|poison|short life|आयु|मृत्यु|सौ वर्ष|दीर्घायु|अल्पायु|विष(?![मय])/i.test(eff))
  ok('nothing is prescribed or sold', !/you should|\bmust\b|\bbuy\b|₹|remedy|उपाय/i.test(eff))
  ok('a hardship reading is a caution', RS_YOGS.filter((y) => y.care).every((y) => /caution/.test(y.effect.en) && /सावधानी/.test(y.effect.hi)))
  ok('every unchecked Yog says why', RS_YOGS.filter((y) => !y.test).every((y) => y.unchecked?.en && y.unchecked?.hi))
  ok('the source says modern compilation', /modern/.test(RS_SOURCE.en) && /not a classical text/.test(RS_SOURCE.en))
  ok('Hindi lines are all Devanāgarī', [RS_NOTE.hi, words('hi')].flat().filter(Boolean).every((s) => !/[A-Za-z]/.test(s)))
  ok('the owner\'s spellings', !/Jupiter|Mercury|Venus|Saturn|Yoga\b/.test(JSON.stringify(RS_YOGS.map((y) => [y.name.en, y.rule.en, y.effect?.en]))))
}

// A chart from houses: Lagn sign L (0-based), planet → house, optional dignity states, longitudes and D9 signs.
const mk = (L, houses, states = {}, more = {}) => ({
  lagna_rasi: L, lagna_vargas: { D9: more.lagD9 ?? 0 },
  grahas: Object.entries(houses).map(([k, b]) => ({
    key: k, bhava: b, rasi: (L + b - 1) % 12, retrograde: false, longitude: more.lon?.[k] ?? ((L + b - 1) % 12) * 30 + 15,
    dignity: k === 'rahu' || k === 'ketu' ? null : { state: states[k] || 'neutral', exaltation: { sign: -1 } },
    vargas: { D9: more.d9?.[k] ?? 0 },
  })),
})
const res = (chart, id) => rsYogs(chart).find((y) => y.id === id)
const BASE = { sun: 1, moon: 2, mars: 3, mercury: 1, jupiter: 6, venus: 12, saturn: 9, rahu: 3, ketu: 9 }

console.log('\nThe checks:')
{
  ok('Gaj-Kesari: Guru 4th from Chandra', res(mk(0, { ...BASE, moon: 2, jupiter: 5 }), 'gajkesari').status === 'met')
  ok('Gaj-Kesari: Guru 3rd from Chandra is not', res(mk(0, { ...BASE, moon: 2, jupiter: 4 }), 'gajkesari').status === 'not')
  ok('Hans: Guru in Kark in the 4th from Mesh Lagn', res(mk(0, { ...BASE, jupiter: 4 }, { jupiter: 'exalted' }), 'hans').status === 'met')
  ok('Hans: Guru in Kark in the 5th from Mithun is not', res(mk(2, { ...BASE, jupiter: 2 }), 'hans').status === 'not')
  const kem = mk(0, { sun: 3, moon: 6, mars: 1, mercury: 3, jupiter: 9, venus: 3, saturn: 10, rahu: 4, ketu: 10 })
  ok('Kamadrum: nothing beside Chandra', res(kem, 'kamadrum').status === 'met' && res(kem, 'kamadrum').care)
  ok('Kamadrum: Surya beside Chandra does not count', res(mk(0, { ...BASE, moon: 6, sun: 7, mercury: 3, jupiter: 9, venus: 3, mars: 1, saturn: 10, rahu: 4, ketu: 10 }), 'kamadrum').status === 'met')
  ok('Sunapha and Anapha read 2nd and 12th from Chandra', res(mk(0, { ...BASE, moon: 6, mars: 7, saturn: 5 }), 'sunapha').status === 'met' && res(mk(0, { ...BASE, moon: 6, mars: 7, saturn: 5 }), 'anapha').status === 'met')
  const bud = res(mk(0, { ...BASE, sun: 1, mercury: 1 }, {}, { lon: { sun: 10, mercury: 18 } }), 'budhaditya')
  ok('Budhaditya: the gap is stated', bud.status === 'met' && /8\.0 degrees apart, inside/.test(bud.extra.en), bud.extra?.en)
  // Mesh Lagn: 4th Kark (Chandra), 10th Makar (Shani). Exchange = Chandra in the 10th, Shani in the 4th.
  ok('Simhasan: 4th and 10th lords exchange', res(mk(0, { ...BASE, moon: 10, saturn: 4 }), 'simhasan').status === 'met')
  ok('Simhasan: one way only is not', res(mk(0, { ...BASE, moon: 10, saturn: 5 }), 'simhasan').status === 'not')
  ok('Panchanan: nine planets in five houses', res(mk(0, { sun: 1, moon: 1, mars: 2, mercury: 2, jupiter: 3, venus: 3, saturn: 4, rahu: 4, ketu: 10 }), 'panchanan').status === 'met')
  ok('Samajik needs all seven in 1-3', res(mk(0, { sun: 1, moon: 2, mars: 3, mercury: 1, jupiter: 2, venus: 3, saturn: 1, rahu: 5, ketu: 11 }), 'samajik').status === 'met'
    && res(mk(0, { ...BASE }), 'samajik').status === 'not')
  ok('Raj Yog: three strong planets', res(mk(0, BASE, { sun: 'exalted', mars: 'own', venus: 'moolatrikona' }), 'raj_three').status === 'met')
  ok('Chandra with Rahu is a caution', res(mk(0, { ...BASE, moon: 3 }), 'ck_rahu').status === 'met' && res(mk(0, BASE), 'ck_rahu').status === 'not')
  ok('Lakshmi is only ever "partly"', ['partial', 'not'].includes(res(mk(0, { ...BASE, jupiter: 9 }, { jupiter: 'own' }), 'lakshmi').status)
    && res(mk(0, { ...BASE, jupiter: 9 }, { jupiter: 'own' }), 'lakshmi').status === 'partial')
  ok('Videsh lists Rahu in the 3rd', res(mk(0, BASE), 'videsh').keys.includes('rahu'))
  ok('the chart line names planet, house and sign', res(mk(0, { ...BASE, moon: 2, jupiter: 5 }), 'gajkesari').chart.en === 'In your chart, Chandra in the 2nd (Vrish). Guru in the 5th (Simha).')
  ok('the Hindi line uses words for houses', /चंद्र दूसरे भाव \(वृष\) में/.test(res(mk(0, { ...BASE, moon: 2, jupiter: 5 }), 'gajkesari').chart.hi))
  ok('an empty chart leaves everything unchecked', rsYogs({}).every((y) => y.status === 'unchecked'))
  ok('the classical twin is flagged only when the engine found it', res({ ...mk(0, { ...BASE, moon: 2, jupiter: 5 }), analysis: { yogas: { detected: [{ name: 'Gajakesari Yoga' }] } } }, 'gajkesari').inClassical
    && !res(mk(0, { ...BASE, moon: 2, jupiter: 5 }), 'gajkesari').inClassical)
}

const port = process.argv[2] || 5174
try {
  const r = await fetch(`http://127.0.0.1:${port}/api/chart`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ date: '1990-01-01', time: '12:00', latitude: 28.6214, longitude: 77.2148, timezone: 'Asia/Kolkata' }),
  })
  const chart = r.ok ? await r.json() : null
  if (chart) {
    console.log('\nThe reference chart:')
    const all = rsYogs(chart)
    for (const y of all.filter((x) => x.status === 'met' || x.status === 'partial')) console.log(`    ${y.status.padEnd(7)} ${y.name.en}${y.form ? ` (${y.form.en})` : ''}  ${y.chart.en}${y.extra ? ' ' + y.extra.en : ''}`)
    ok('the reference chart reads in plain sentences', !styleBreak(all.map((y) => [y.chart?.en, y.extra?.en])))
    ok('every checkable Yog was checked', all.filter((y) => y.test).every((y) => y.status !== 'unchecked'))
  }
} catch { console.log('\n(no local API: the real-chart check is skipped)') }

console.log(fails ? `\n${fails} FAILED` : '\nall passed')
process.exit(fails ? 1 : 0)
