// The Yog and Rin tab: the words and the checks in src/lalkitab.js.
// Run: node web/test_lalkitab.mjs [port]   (with the local API up it also checks a real chart)
import { INTRO, RIN_FACTS, RIN_ABSENT, rinChecks, CHARITY, charityChecks, CHARITY_NOTE, giveTake, GIVE_TAKE, PLANETS, NINE, GENERAL, RED_FLAGS, YOG_NOTE, LK_SOURCE } from './src/lalkitab.js'

let fails = 0
const ok = (label, cond, detail) => { if (!cond) fails++; console.log(`  ${cond ? 'PASS' : '**FAIL**'}  ${label}${!cond && detail ? `  → ${detail}` : ''}`) }
const styleBreak = (lines) => {
  for (const raw of lines.flat(Infinity).filter(Boolean)) for (const q of String(raw).split(/(?<=[.?।])\s+/)) {
    if (q.split(/\s+/).length > 25) return `too long: ${q}`
    if (/[;—–]/.test(q)) return `semicolon or dash: ${q}`
  }
  return null
}
const PAGE = /^\d{2,4}(-A)?(-\d{2,4})?(, \d{2,4}(-\d{2,4})?)*$|^\d{3}-A-\d{3}$/

const mk = (houses, states = {}) => ({ grahas: NINE.map((k) => ({ key: k, bhava: houses[k], dignity: { state: states[k] || 'neutral' } })) })
const BASE = { sun: 1, moon: 2, mars: 3, mercury: 4, jupiter: 3, venus: 4, saturn: 3, rahu: 7, ketu: 1 }

console.log('The words:')
{
  const en = [INTRO.en, RIN_FACTS.map((f) => f.en), RIN_ABSENT.en, CHARITY_NOTE.en, GIVE_TAKE.rule.en, GIVE_TAKE.basis.en, GENERAL.map((g) => g.en),
    RED_FLAGS.map((f) => f.book.en), NINE.map((k) => PLANETS[k].not.en), YOG_NOTE.en]
  const hi = [INTRO.hi, RIN_FACTS.map((f) => f.hi), RIN_ABSENT.hi, CHARITY_NOTE.hi, GIVE_TAKE.rule.hi, GIVE_TAKE.basis.hi, GENERAL.map((g) => g.hi),
    RED_FLAGS.map((f) => f.book.hi), NINE.map((k) => PLANETS[k].not.hi), YOG_NOTE.hi]
  ok('our sentences are short with one idea each', !styleBreak(en), styleBreak(en))
  ok('the Hindi too', !styleBreak(hi), styleBreak(hi))
  const all = JSON.stringify([en, NINE.map((k) => PLANETS[k].kinds.map((x) => x.en)), CHARITY.map((c) => c.en), RED_FLAGS.map((f) => f.en)])
  ok('nothing is prescribed ("you should", "do this", "must")', !/\byou should\b|\bdo this\b|\bmust\b/i.test(all))
  ok('no fear words', !/\bdeath|\bdie\b|\bdies\b|childless|\bkill(?!ed)|curse|danger|disaster/i.test(all.replace(/never killed/, '')))
  ok('nothing is sold or priced', !/\bbuy\b|₹|\bprice\b/i.test(all))
  ok('the charity list carries no stated harm', CHARITY.every((c) => Object.keys(c).sort().join() === 'en,hi,id,need'))
  ok('every rin fact has a page', RIN_FACTS.every((f) => PAGE.test(f.p)), RIN_FACTS.find((f) => !PAGE.test(f.p))?.p)
  ok('every remedy kind has a page', NINE.every((k) => PLANETS[k].kinds.every((x) => PAGE.test(x.p))),
    NINE.flatMap((k) => PLANETS[k].kinds).find((x) => !PAGE.test(x.p))?.p)
  ok('every red flag has a page', RED_FLAGS.every((f) => PAGE.test(f.p)))
  ok('all nine planets are covered, in both languages', NINE.every((k) => PLANETS[k] && PLANETS[k].kinds.length >= 5 && PLANETS[k].kinds.every((x) => x.en && x.hi) && PLANETS[k].not.en && PLANETS[k].not.hi))
  ok('every planet says no gem is in its pages', NINE.every((k) => /gem/.test(PLANETS[k].not.en)))
  ok('the tab says the nine rins are not in the 1952 book', RIN_ABSENT.en.some((s) => /no chapter of nine rins/.test(s)))
  ok('Hindi lines are all Devanāgarī', [INTRO.hi, RIN_ABSENT.hi, CHARITY_NOTE.hi].flat().every((s) => !/[A-Za-z]/.test(s)))
  ok('the source names the edition', /1952/.test(LK_SOURCE.en) && /Joshi/.test(LK_SOURCE.en))
  ok('the owner\'s spellings', /Guru/.test(JSON.stringify(PLANETS)) && /Budh/.test(JSON.stringify(RIN_FACTS)) && !/Jupiter|Mercury|Venus/.test(JSON.stringify([RIN_FACTS, PLANETS])))
}

console.log('\nThe checks:')
{
  const none = rinChecks(mk(BASE))
  ok('two rin conditions are checked', none.length === 2)
  ok('a chart without them meets neither', none.every((r) => !r.met), JSON.stringify(none.map((r) => r.met)))
  const guru = rinChecks(mk({ ...BASE, venus: 9, saturn: 12 }))[0]
  ok('Shukr in the 9th and Shani in the 12th meet the Guru condition', guru.met && /Shukr in the 9th and Shani in the 12th/.test(guru.chart.en), guru.chart.en)
  ok('the Hindi names them too', /शुक्र नौवें भाव में और शनि बारहवें भाव में/.test(guru.chart.hi), guru.chart.hi)
  const rk = rinChecks(mk({ ...BASE, ketu: 6, rahu: 12 }))[1]
  ok('Ketu in the 6th with Rahu in the 12th meets p.1099', rk.met && rk.p === '1099')
  ok('Ketu in the 6th alone does not', !rinChecks(mk({ ...BASE, ketu: 6, rahu: 11 }))[1].met)
  ok('the uncertain page says so', /hard to read/.test(rk.rule.en))
  const ch = charityChecks(mk({ ...BASE, moon: 12, saturn: 1, jupiter: 5 }))
  ok('Moon in the 12th matches the bread and school line', ch.find((c) => c.id === 'bread').match)
  ok('a two-planet line needs both', ch.find((c) => c.id === 'coins').match && !charityChecks(mk({ ...BASE, saturn: 1 })).find((c) => c.id === 'coins').match)
  ok('the placement reads in plain words', ch.find((c) => c.id === 'coins').when.en === 'Shani in the 1st and Guru in the 5th')
  ok('an empty chart matches nothing', charityChecks({}).every((c) => !c.match) && rinChecks({}).length === 0)
  const gt = giveTake(mk(BASE, { sun: 'exalted', saturn: 'debilitated' }))
  ok('exalted and debilitated planets are picked out', gt.give.join() === 'sun' && gt.take.join() === 'saturn')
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
    const rins = rinChecks(chart)
    rins.forEach((x) => console.log(`    ${x.met ? 'met' : 'not'}  ${x.chart.en}`))
    ok('the reference chart reads in plain sentences', !styleBreak(rins.map((x) => x.chart.en)))
    ok('houses come from the chart (whole-sign bhava)', chart.grahas.every((g) => g.bhava >= 1 && g.bhava <= 12))
    const hits = charityChecks(chart).filter((c) => c.match).map((c) => c.id)
    console.log(`    charity lines matching: ${hits.join(', ') || 'none'}`)
  }
} catch { console.log('\n(no local API: the real-chart check is skipped)') }

console.log(fails ? `\n${fails} FAILED` : '\nall passed')
process.exit(fails ? 1 : 0)
