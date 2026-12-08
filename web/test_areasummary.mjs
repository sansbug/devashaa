// node web/test_areasummary.mjs — needs the local API on :5174.
// Pins the summary's rules (areasummary.js): every paragraph says what it is; the text paragraphs quote only
// BPHS ch.24 lord-in-house verses, whole; a SENSITIVE verse is never quoted; "ours" never predicts or advises.
import { buildFindings, SENSITIVE } from './src/findings.js'
import { buildAreaSummary, KIND, ORDER } from './src/areasummary.js'
import { makeNamer } from './src/naming.js'
import { loadLagnaPhal, LAGNA_READ } from './src/lagnaphal/index.js'

const CHARTS = [
  ['1975-06-25', '23:45', 28.6519, 77.2315, 'Asia/Kolkata'],  // Kumbh Lagn, 7th lord in the 5th: the source note
  ['1960-08-15', '10:00', 28.6519, 77.2315, 'Asia/Kolkata'],  // meets BPHS 16.19, a dated verse (a child at 30 or 36)
  ['1990-01-01', '12:00', 28.6519, 77.2315, 'Asia/Kolkata'],
  ['1985-08-15', '06:30', 19.076, 72.8777, 'Asia/Kolkata'],
  ['1974-07-01', '02:00', 28.6519, 77.2315, 'Asia/Kolkata'],
  ['2001-03-21', '18:45', 51.5074, -0.1278, 'Europe/London'],
  ['1990-04-14', '06:30', 28.6519, 77.2315, 'Asia/Kolkata'],  // Mesh Lagn: the placement readings (Chandra in the 8th: a "life" care)
]
const FEAR = /\b(die|dies|death|dead|short[- ]lived|short life|early end|fatal|doom\w*|curse\w*|will fall ill|disease\w*)\b/i
const FEAR_HI = /(मृत्यु|मौत|अल्पायु|अल्प आयु|मर |रोगी होगा|रोग होगा)/
const MMJ = /महामृत्युंजय/g  // the mantra's own name contains मृत्यु
let failed = 0
// Placements the book's scan lacks (a page missing), by Lagn sign index: "graha house"
const GAPS = { 0: ['jupiter 8', 'jupiter 9', 'jupiter 10'], 11: ['ketu 2', 'ketu 3', 'ketu 4'] }
const GRAHAS = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'rahu', 'ketu']
const ok = (name, cond, why = '') => { if (!cond) failed++; console.log(`  ${cond ? 'PASS' : '**FAIL**'}  ${name}${cond ? '' : `  → ${why}`}`) }

console.log('The readings by Lagn')
for (const L of LAGNA_READ) {
  const d = await loadLagnaPhal(L), gaps = GAPS[L] || []
  const missing = GRAHAS.flatMap((k) => Array.from({ length: 12 }, (_, i) => `${k} ${i + 1}`)).filter((x) => { const [k, h] = x.split(' '); return !(d[k] && d[k][h]) })
  ok(`Lagn ${L}: every planet in every house, but the known gaps`, missing.join() === gaps.join(), missing.join())
  const all = Object.values(d).flatMap((hs) => Object.values(hs))
  ok(`Lagn ${L}: every reading has both languages`, all.every((e) => e.en && e.hi))
  ok(`Lagn ${L}: a "life" care always names the mantra`, all.filter((e) => e.care === 'life').every((e) => /Mahamrityunjay/.test(e.en) && /महामृत्युंजय/.test(e.hi)))
  ok(`Lagn ${L}: no fear words`, all.every((e) => !FEAR.test(e.en) && !FEAR_HI.test(e.hi.replace(MMJ, ''))), all.filter((e) => FEAR.test(e.en) || FEAR_HI.test(e.hi.replace(MMJ, ''))).map((e) => e.en.slice(0, 80)).join(' | '))
  const br = all.flatMap((e) => ('Surya in your 1st house: ' + e.en).split(/(?<=[.?])\s+/)).filter((q) => q.split(/\s+/).length > 25 || /[;—–]/.test(q))
  ok(`Lagn ${L}: sentence style, with room for the "Graha in your Nth house:" lead`, !br.length, br.join(' | '))
}

for (const [date, time, latitude, longitude, timezone] of CHARTS) {
  const r = await fetch('http://127.0.0.1:5174/api/chart', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ date, time, latitude, longitude, timezone }) })
  const c = await r.json()
  const namer = makeNamer('common')
  const S = buildAreaSummary(c, buildFindings(c, namer), namer, Date.now(), await loadLagnaPhal(c.lagna_rasi))
  console.log(`\n${date} ${time}`)
  const paras = S.flatMap((A) => A.paras)
  ok('the areas come in the summary order', S.map((A) => A.key).join() === ORDER.join(), S.map((A) => A.key).join())
  ok('every paragraph has a known kind and both languages', paras.every((p) => KIND[p.kind] && p.en && p.hi))
  const quotes = paras.filter((p) => p.kind === 'text' && p.cite)
  ok('quoted verses are BPHS ch.24 only', quotes.every((p) => /ch\.24\b/.test(p.cite)), quotes.map((p) => p.cite).join())
  ok('no quoted verse is a sensitive one', quotes.every((p) => !SENSITIVE.en.test(p.en)))
  ok('each area has a chart paragraph first', S.every((A) => A.paras[0].kind === 'chart'))
  const rendered = paras.filter((p) => p.kind === 'rendered')
  ok('rendered readings carry a citation and are not held ones', rendered.every((p) => p.cite && !SENSITIVE.en.test(p.en)), rendered.map((p) => p.cite).join())
  ok('rendered readings are the other classical texts, never BPHS', rendered.every((p) => !/BPHS/.test(p.cite)))
  const ours = paras.filter((p) => p.kind === 'ours')
  // owner's rule 2026-11-26: guidance is allowed when it states its basis; only a remedy for sale and fear are out
  ok('"ours" states its basis in the chart', ours.every((p) => /Basis:|factors? against it/.test(p.en)), ours.map((p) => p.en).join(' | '))
  ok('"ours" sells nothing and prescribes no remedy', ours.every((p) => !/\b(gem|gemstone|ritual|puja|mantra|charity|donat\w*|wear|buy|consult us|book a)\b/i.test(p.en)))
  ok('"ours" does not frighten', ours.every((p) => !/\b(danger|doom\w*|disaster|death|die|curse\w*|ruin\w*)\b/i.test(p.en)))
  const dated = paras.filter((p) => p.kind === 'dated')
  ok('a dated verse is BPHS, cited, and gives its age in this native’s calendar dates',
    dated.every((p) => /^BPHS I ch\.(15|16|20|22) /.test(p.cite) && /in your dates/.test(p.en) && /\b(19|20)\d\d\b/.test(p.en)), dated.map((p) => p.cite).join())
  ok('no dated paragraph speaks of a death, a disease or a danger', dated.every((p) => !SENSITIVE.en.test(p.en) && !/\b(disease|danger|fatal|fever)\b/i.test(p.en)))
  if (date === '1960-08-15') ok('this chart shows BPHS 16.19 under children', S.find((A) => A.key === 'children').paras.some((p) => p.kind === 'dated' && /ch\.16 v\.19/.test(p.cite)))
  const notes = paras.filter((p) => p.kind === 'note')
  ok('a source note never claims BPHS teaches the love-marriage rule', notes.every((p) => /did not find that rule in BPHS/.test(p.en)))
  // placement readings (lagnaphal.js; owner 2026-12-08): never cited, fear regulated, one per planet at most
  const place = paras.filter((p) => p.kind === 'placement')
  ok('placement readings carry no citation', place.every((p) => !p.cite && !p.source))
  ok('placement readings do not frighten (EN and HI)', place.every((p) => !FEAR.test(p.en) && !FEAR_HI.test(p.hi.replace(MMJ, ""))), place.filter((p) => FEAR.test(p.en) || FEAR_HI.test(p.hi.replace(MMJ, ""))).map((p) => p.en).join(' | '))
  ok('a "life" care points to the Mahamrityunjay mantra, sells nothing', place.filter((p) => p.care === 'life').every((p) => /Mahamrityunjay/.test(p.en) && /महामृत्युंजय/.test(p.hi) && !/\b(buy|book|pay|gem\w*|donat\w*|charity)\b/i.test(p.en)))
  ok('each planet has at most one placement reading', new Set(place.map((p) => p.graha)).size === place.length)
  // the placement readings are OUR words, so the site's sentence style holds (at most 25 words, no semicolon or dash)
  const breaks = place.flatMap((p) => p.en.split(/(?<=[.?])\s+/)).filter((q) => q.split(/\s+/).length > 25 || /[;—–]/.test(q))
  ok('placement readings keep the sentence style', !breaks.length, breaks.join(' | '))
  if (LAGNA_READ.includes(c.lagna_rasi)) {
    const gaps = GAPS[c.lagna_rasi] || []
    ok('a read Lagn shows the placement reading of every planet but the known gaps', place.length === c.grahas.filter((g) => !gaps.includes(`${g.key} ${g.bhava}`)).length, place.length)
    if (date === '1990-04-14') ok('Chandra in the 8th is told under "You", as a care for health and long life', S.find((A) => A.key === 'self').paras.some((p) => p.kind === 'placement' && p.graha === 'moon' && p.care === 'life'))
  } else ok('no placement reading for a Lagn not yet read', place.length === 0, c.lagna_rasi)
  ok('no planet name is lower-cased in a factor line', paras.every((p) => !/[;:] (surya|chandra|mangal|budh|guru|shukr|shani|rahu|ketu)\b/.test(p.en)))
}
console.log(failed ? `\n${failed} FAILED` : '\nall passed')
process.exit(failed ? 1 : 0)
