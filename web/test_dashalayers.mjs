// node web/test_dashalayers.mjs [port] — needs a local API (default :5174) with Chalit and varga_verdicts.
// Pins the layered period reading (dashalayers.js): Chalit, D9 and the area's D chart under each period, in the
// site's sentence style, never naming the 6th/8th/12th a D chart, no fear words, and "our reading" labelled.
import { makeLayers, HOUSE_D, D_USE, LAYERS_BASIS } from './src/dashalayers.js'
import { buildDashaReading } from './src/dashareading.js'
import { makeNamer } from './src/naming.js'

const PORT = process.argv[2] || '5174'
const CHARTS = [
  ['1975-06-25', '23:45', 28.6519, 77.2315, 'Asia/Kolkata'],  // Kumbh Lagn at 28°: five planets shift by Chalit
  ['1985-08-15', '06:30', 19.076, 72.8777, 'Asia/Kolkata'],   // eight shift
  ['1990-01-01', '12:00', 28.6519, 77.2315, 'Asia/Kolkata'],  // none shift
  ['1960-08-15', '10:00', 28.6519, 77.2315, 'Asia/Kolkata'],
  ['2001-03-21', '18:45', 51.5074, -0.1278, 'Europe/London'],
]
let bad = 0
const ok = (name, cond, info = '') => { if (!cond) bad++; console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}${cond ? '' : `  ${info}`}`) }
const styleBreak = (s) => s.split(/(?<=[.?!])\s+/).filter((q) => q.split(/\s+/).length > 25 || /[;—–]/.test(q))
const FEAR = /\b(die|death|danger|disaster|doom\w*|curse\w*|ruin\w*|illness|disease)\b/i

ok('no D chart for the 6th, 8th or 12th house', ![6, 8, 12].some((h) => HOUSE_D[h]))
ok('every D chart used has its ch.7 topic in both languages', Object.values(HOUSE_D).every((D) => D_USE[D] && D_USE[D].en && D_USE[D].hi))
ok('the basis names our steps', /our steps/.test(LAYERS_BASIS.en) && /BPHS I ch\.7/.test(LAYERS_BASIS.en))
ok('the basis keeps the sentence style', !styleBreak(LAYERS_BASIS.en).length, styleBreak(LAYERS_BASIS.en).join(' | '))
ok('a shared chart (no Dasha) gets no layers', makeLayers({ grahas: [] }, makeNamer('common'), makeNamer('devanagari')) === null)

for (const [date, time, latitude, longitude, timezone] of CHARTS) {
  const c = await (await fetch(`http://127.0.0.1:${PORT}/api/chart`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ date, time, latitude, longitude, timezone }) })).json()
  console.log(`\n${date} ${time}  (Chalit shifts: ${(c.chalit.shifts || []).map((s) => `${s.graha} ${s.rasi_house}→${s.chalit_house}`).join(', ') || 'none'})`)
  const en = makeNamer('common'), hi = makeNamer('devanagari')
  const lay = makeLayers(c, en, hi)
  ok('layers are built for a chart with its Dasha', !!lay)
  const R = buildDashaReading(c, en)
  for (const r of R.rows) {
    const Y = lay(r.lord)
    ok(`${r.role} ${r.lord}: Chalit first, then D9`, Y.steps[0].key === 'chalit' && Y.steps[1].key === 'D9')
    const sh = c.chalit.houses[r.lord] !== c.grahas.find((x) => x.key === r.lord).bhava
    ok(`${r.role} ${r.lord}: Chalit says ${sh ? 'the shift' : 'no shift'}`, sh ? /not the/.test(Y.steps[0].line.en) : /does not change/.test(Y.steps[0].line.en))
    ok(`${r.role} ${r.lord}: at most two area D charts, never D9 twice`, Y.steps.length <= 4 && Y.steps.filter((s) => s.key === 'D9').length === 1)
    const all = [...Y.steps.flatMap((s) => [s.title.en, s.line.en]), Y.short.en]
    ok(`${r.role} ${r.lord}: sentence style`, !all.flatMap(styleBreak).length, all.flatMap(styleBreak).join(' | '))
    ok(`${r.role} ${r.lord}: no fear words`, !all.some((s) => FEAR.test(s)))
    ok(`${r.role} ${r.lord}: Hindi for every line`, Y.steps.every((s) => s.line.hi && s.title.hi) && !!Y.short.hi)
    ok(`${r.role} ${r.lord}: "firm support" only with no unfavourable or mixed check`, !/firm support/.test(Y.short.en) || /, 0 unfavourable\./.test(Y.short.en), Y.short.en)
    ok(`${r.role} ${r.lord}: the summary is labelled ours`, /^In short \(our reading\)/.test(Y.short.en) && /हमारा पढ़ना/.test(Y.short.hi))
    if (date === '1975-06-25' && r.role === 'maha') {
      console.log('   ' + [...Y.steps.map((s) => `[${s.key}] ${s.line.en}`), Y.short.en].join('\n   '))
    }
  }
}
console.log(bad ? `\n${bad} FAILED` : '\nall ok')
process.exit(bad ? 1 : 0)
