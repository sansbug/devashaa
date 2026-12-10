// The popular doshas: the words and the checks in src/doshas.js.
// Run: node web/test_doshas.mjs [port]   (with the local API up it also checks the reference chart)
import { DOSHAS, DOSH_NOTE, SEARCHED, TIER, doshChecks, sadeSatiDates, dhaiyaDates, dayName, shaniDasha, mahaDasha } from './src/doshas.js'

let fails = 0
const ok = (label, cond, detail) => { if (!cond) fails++; console.log(`  ${cond ? 'PASS' : '**FAIL**'}  ${label}${!cond && detail ? `  → ${detail}` : ''}`) }
const styleBreak = (lines) => {
  for (const raw of lines.flat(Infinity).filter(Boolean)) for (const q of String(raw).split(/(?<=[.?।])\s+/)) {
    if (q.split(/\s+/).length > 25) return `too long: ${q}`
    if (/[;—–]/.test(q)) return `semicolon or dash: ${q}`
  }
  return null
}

// A chart from houses (Lagn sign L, 0-based), longitudes mid-sign unless given.
const mk = (L, houses, lon = {}) => ({
  lagna_rasi: L, lagna_vargas: { D9: 0 },
  grahas: Object.entries(houses).map(([k, b]) => ({
    key: k, bhava: b, rasi: (L + b - 1) % 12, retrograde: false, longitude: lon[k] ?? ((L + b - 1) % 12) * 30 + 15,
    dignity: k === 'rahu' || k === 'ketu' ? null : { state: 'neutral', exaltation: { sign: -1 } }, vargas: { D9: 0 },
  })),
})
const one = (chart, id, transit = null) => doshChecks(chart, transit).find((d) => d.id === id)
// Mesh Lagn. Rahu 3rd, Ketu 9th. Planets spread on both sides.
const BASE = { sun: 1, moon: 5, mars: 2, mercury: 1, jupiter: 6, venus: 12, saturn: 10, rahu: 3, ketu: 9 }
const texts = (l, charts) => [
  DOSHAS.flatMap((d) => [d.name[l], d.rule[l], d.note[l], d.extraNote?.[l], d.sensitive?.[l], d.unchecked?.[l]]),
  DOSH_NOTE[l], SEARCHED[l], Object.values(TIER).map((t) => t[l]),
  charts.flatMap((c) => doshChecks(c, null).flatMap((d) => [d.lines?.[l], d.unchecked?.[l]])),
]

const KS = mk(0, { sun: 4, moon: 5, mars: 6, mercury: 4, jupiter: 7, venus: 5, saturn: 8, rahu: 3, ketu: 9 })
const MD = mk(0, { ...BASE, mars: 7, jupiter: 2, venus: 3, moon: 4, mercury: 3 }) // Mangal 7th (Tula), no benefic aspect
const charts = [mk(0, BASE), KS, MD]

console.log('The words:')
{
  ok('our sentences are short with one idea each', !styleBreak(texts('en', charts)), styleBreak(texts('en', charts)))
  ok('the Hindi too', !styleBreak(texts('hi', charts)), styleBreak(texts('hi', charts)))
  ok('every dosh has both languages', DOSHAS.every((d) => d.name.en && d.name.hi && d.rule.en && d.rule.hi && d.note.en && d.note.hi))
  ok('ids are unique', new Set(DOSHAS.map((d) => d.id)).size === DOSHAS.length)
  ok('every dosh says where its rule comes from', DOSHAS.every((d) => TIER[d.tier]))
  ok('a dosh with no source says so', DOSHAS.filter((d) => d.tier === 'popular').every((d) => /No book we hold/.test(d.note.en) && /हमारे किसी ग्रंथ/.test(d.note.hi)))
  ok('a classical or modern dosh names its book and page', DOSHAS.filter((d) => d.tier !== 'popular').every((d) => d.cite || d.unchecked))
  ok('Kaal Sarp is not called classical', DOSHAS.find((d) => d.id === 'kaalsarp').tier === 'modern')
  const all = JSON.stringify(DOSHAS.map((d) => [d.rule, d.note, d.extraNote, d.unchecked]))
  ok('nothing is prescribed or sold', !/you should|\bmust\b|\bbuy\b|₹|\bwear\b|gemstone|\bpuja\b|\bmantra|havan|पूजा|मंत्र|रत्न|पहनें/i.test(all))
  ok('no death, widowhood or lifespan outside the opt-in line', !/death|\bdie|widow|lifespan|मृत्यु|विधवा|आयु/i.test(all))
  ok('the marriage verse is behind a click only', DOSHAS.filter((d) => d.sensitive).map((d) => d.id).join() === 'mangal')
  ok('Hindi lines are Devanāgarī', [DOSH_NOTE.hi, DOSHAS.flatMap((d) => [d.rule.hi, d.note.hi, d.name.hi])].flat().every((s) => !/[A-Za-z]/.test(s)))
  ok('the owner\'s spellings', !/Jupiter|Mercury|Venus|Saturn|Mars\b|Yoga\b/.test(JSON.stringify(DOSHAS.map((d) => [d.name.en, d.rule.en, d.note.en, d.extraNote?.en]))))
}

console.log('\nThe checks:')
{
  ok('Mangal dosh: 7th house, no benefic', one(MD, 'mangal').status === 'met', JSON.stringify(one(MD, 'mangal').lines.en))
  ok('Mangal dosh: Guru aspecting it from the 3rd cancels it', one(mk(0, { ...BASE, mars: 7, jupiter: 3 }), 'mangal').status === 'cancelled')
  ok('Mangal dosh: Shukr with it cancels it', one(mk(0, { ...BASE, mars: 8, venus: 8 }), 'mangal').status === 'cancelled')
  ok('Mangal dosh: 9th house is not', one(mk(0, { ...BASE, mars: 9 }), 'mangal').status === 'not')
  ok('Mangal dosh: 1st house is not, by Santhanam', one(mk(0, { ...BASE, mars: 1, jupiter: 2, venus: 3, moon: 4, mercury: 3 }), 'mangal').status === 'not')
  ok('Mangal dosh: Hora Sara note for the 7th in Kark', one(mk(9, { ...BASE, mars: 7, jupiter: 2, venus: 3, moon: 4, mercury: 3 }), 'mangal').extra.hsException === true)
  ok('Mangal dosh: a waning Chandra is no benefic', one(mk(0, { ...BASE, mars: 4, moon: 10, sun: 12, jupiter: 2, venus: 3, mercury: 12 }), 'mangal').status === 'met')
  ok('Kaal Sarp: all seven from Rahu to Ketu', one(KS, 'kaalsarp').status === 'met' && one(KS, 'kaalsarp').extra.side === 'rk')
  const KR = mk(0, { sun: 10, moon: 11, mars: 12, mercury: 10, jupiter: 1, venus: 11, saturn: 2, rahu: 3, ketu: 9 })
  ok('Kaal Sarp: all seven from Ketu to Rahu', one(KR, 'kaalsarp').status === 'met' && one(KR, 'kaalsarp').extra.side === 'kr')
  ok('Kaal Sarp: a planet with Rahu stops it, by Raman', one(mk(0, { ...KS.grahas.reduce((o, g) => ({ ...o, [g.key]: g.bhava }), {}), sun: 3 }, { sun: 75, rahu: 70, ketu: 250 }), 'kaalsarp').status === 'cancelled')
  ok('Kaal Sarp: planets on both sides is not', one(mk(0, BASE), 'kaalsarp').status === 'not')
  ok('Guru-Chandal: Guru with Rahu', one(mk(0, { ...BASE, jupiter: 3 }), 'guruchandal').status === 'met')
  ok('Guru-Chandal: not otherwise', one(mk(0, BASE), 'guruchandal').status === 'not')
  ok('Grahan: Chandra with Ketu', one(mk(0, { ...BASE, moon: 9 }), 'grahan_moon').status === 'met')
  ok('Shrapit: Shani with Rahu', one(mk(0, { ...BASE, saturn: 3 }), 'shrapit').status === 'met')
  ok('Pitru: Rahu in the 9th', one(mk(0, { ...BASE, rahu: 9, ketu: 3 }), 'pitru').status === 'met')
  ok('Hora Sara Chandala: Rahu in Lagn, Budh Shukr Chandra in Kendras', one(mk(0, { ...BASE, rahu: 1, ketu: 7, mercury: 4, venus: 10, moon: 7 }), 'hschandala').status === 'met')
  ok('Sade Sati: Shani 12th from Chandra', one(mk(0, BASE), 'sadesati', { grahas: [{ key: 'saturn', house_from_moon: 12 }], transit_utc: '2026-12-09 10:00 UTC' }).status === 'met')
  ok('Sade Sati: Shani 3rd from Chandra is not', one(mk(0, BASE), 'sadesati', { grahas: [{ key: 'saturn', house_from_moon: 3 }], transit_utc: '2026-12-09' }).status === 'not')
  ok('Sade Sati: no birth details, not checked', one(mk(0, BASE), 'sadesati').status === 'unchecked')
  // Sade Sati dates, from the shape api/sadesati.py returns.
  const SS = {
    previous: { start: '1990-12-15', end: '1998-04-17', phases: [], breaks: [] },
    current: { start: '2020-01-24', end: '2028-02-23', phases: [{ phase: 'first', from: '2020-01-24' }, { phase: 'middle', from: '2022-04-29' }, { phase: 'last', from: '2025-03-29' }], breaks: [{ from: '2027-06-03', to: '2027-10-20' }] },
    next: { start: '2049-03-06', end: '2057-04-07', phases: [{ phase: 'first', from: '2049-03-06' }], breaks: [] },
  }
  const sd = sadeSatiDates(SS)
  ok('Sade Sati dates: start and end of the running one', /began on 24 January 2020/.test(sd.en.join(' ')) && /ends on 23 February 2028/.test(sd.en.join(' ')), sd.en.join(' '))
  ok('Sade Sati dates: the last and the next', /ran from 15 December 1990 to 17 April 1998/.test(sd.en.join(' ')) && /runs from 6 March 2049 to 7 April 2057/.test(sd.en.join(' ')))
  ok('Sade Sati dates: phases and the retrograde break, with our choice labelled', /middle phase from 29 April 2022/.test(sd.en.join(' ')) && /3 June 2027 to 20 October 2027/.test(sd.en.join(' ')) && /books we hold do not say/.test(sd.en.join(' ')))
  ok('Sade Sati dates: Hindi months', /24 जनवरी 2020/.test(sd.hi.join(' ')) && !/[A-Za-z]/.test(sd.hi.join(' ').replace(/स्विस एफ़ेमेरिस/, '')))
  ok('Sade Sati dates: style', !styleBreak([sd.en, sd.hi]), styleBreak([sd.en, sd.hi]))
  const nx = sadeSatiDates({ current: null, previous: null, next: SS.next })
  ok('Sade Sati dates: not running shows the next one\'s phases', /Phases of the next one/.test(nx.en.join(' ')) && !/began on/.test(nx.en.join(' ')))
  ok('Sade Sati dates: no payload or an error, no dates', sadeSatiDates(null) === null && sadeSatiDates({ error: 'x' }) === null)
  ok('Sade Sati dates ride on the card', !!one(mk(0, BASE), 'sadesati', { grahas: [{ key: 'saturn', house_from_moon: 1 }], transit_utc: '2026-12-09', sade_sati: SS }).dates)
  ok('dayName', dayName('2025-03-29', 'en') === '29 March 2025' && dayName('bad', 'en') === null)
  // Dhaiya: Shani 4th or 8th from Chandra.
  const DHP = { fourth: { previous: { start: '2000-06-07', end: '2003-04-07', breaks: [] }, current: null, next: { start: '2029-08-08', end: '2032-05-31', breaks: [] } },
    eighth: { previous: null, current: { start: '2009-09-10', end: '2012-08-04', breaks: [{ from: '2011-11-15', to: '2012-05-16' }] }, next: { start: '2038-10-22', end: '2041-09-26', breaks: [] } } }
  ok('Dhaiya: Shani 4th from Chandra', one(mk(0, BASE), 'dhaiya', { grahas: [{ key: 'saturn', house_from_moon: 4 }], transit_utc: '2026-12-09' }).status === 'met')
  ok('Dhaiya: Shani 8th from Chandra', /Ashtama/.test(one(mk(0, BASE), 'dhaiya', { grahas: [{ key: 'saturn', house_from_moon: 8 }], transit_utc: '2026-12-09' }).lines.en.join(' ')))
  ok('Dhaiya: Shani 12th is Sade Sati, not Dhaiya', one(mk(0, BASE), 'dhaiya', { grahas: [{ key: 'saturn', house_from_moon: 12 }], transit_utc: '2026-12-09' }).status === 'not')
  ok('Dhaiya: no birth details, not checked', one(mk(0, BASE), 'dhaiya').status === 'unchecked')
  const dd = dhaiyaDates(DHP)
  ok('Dhaiya dates: last, running and next, for the 4th and the 8th', /4th from Chandra: the last ran from 7 June 2000 to 7 April 2003/.test(dd.en.join(' ')) && /runs from 8 August 2029 to 31 May 2032/.test(dd.en.join(' ')) && /8th from Chandra: this one began on 10 September 2009 and ends on 4 August 2012/.test(dd.en.join(' ')), dd.en.join(' '))
  ok('Dhaiya dates: the retrograde break and our choice', /15 November 2011 to 16 May 2012/.test(dd.en.join(' ')) && /our choice/.test(dd.en.join(' ')))
  ok('Dhaiya dates: style', !styleBreak([dd.en, dd.hi]), styleBreak([dd.en, dd.hi]))
  ok('Dhaiya dates: no payload, no dates', dhaiyaDates(null) === null && dhaiyaDates({ error: 'x' }) === null)
  // Shani Maha-Dasha from the chart's Vimsottari tree.
  const withDasha = (mahas) => ({ ...mk(0, BASE), dasha: { default_year_days: 365.25, variants: { '365.25': { mahadashas: mahas } } } })
  const SAT = { lord: 'saturn', start: '2024-02-09 14:54', end: '2043-02-09 08:54', is_current: true, sub: [{ lord: 'saturn', end: '2027-02-12 10:00', is_current: true }] }
  const sr = one(withDasha([{ lord: 'jupiter', start: '2008-02-09 14:54', end: '2024-02-09 14:54', is_current: false }, SAT]), 'shanidasha')
  ok('Shani Maha-Dasha: running, with dates and the sub-period', sr.status === 'met' && /runs from 9 February 2024 to 9 February 2043. It is running now/.test(sr.lines.en.join(' ')) && /sub-period is Shani’s, until 12 February 2027/.test(sr.lines.en.join(' ')), sr.lines.en.join(' '))
  const fr = shaniDasha(withDasha([{ ...SAT, is_current: false, sub: [] }]), Date.parse('2000-01-01'))
  ok('Shani Maha-Dasha: in the future', fr.status === 'not' && /begins on 9 February 2024/.test(fr.lines.en.join(' ')))
  const pr = shaniDasha(withDasha([{ ...SAT, is_current: false, sub: [] }]), Date.parse('2050-01-01'))
  ok('Shani Maha-Dasha: in the past', pr.status === 'not' && /ran from 9 February 2024 to 9 February 2043/.test(pr.lines.en.join(' ')))
  ok('Shani Maha-Dasha: a shared chart without birth details is not checked', one(mk(0, BASE), 'shanidasha').status === 'unchecked')
  ok('Shani Maha-Dasha: style', !styleBreak([sr.lines.en, sr.lines.hi, fr.lines.en, fr.lines.hi, pr.lines.en, pr.lines.hi]), styleBreak([sr.lines.en, sr.lines.hi]))
  // Rahu and Ketu Maha-Dashas, the same way.
  const RAH = { lord: 'rahu', start: '2043-02-09 08:54', end: '2061-02-09 08:54', is_current: false, sub: [] }
  const KET = { lord: 'ketu', start: '2010-01-01 00:00', end: '2017-01-01 00:00', is_current: false, sub: [] }
  const rr = one(withDasha([KET, SAT, RAH]), 'rahudasha')
  ok('Rahu Maha-Dasha: in the future', rr.status === 'not' && /Rahu’s Maha-Dasha begins on 9 February 2043 and runs to 9 February 2061/.test(rr.lines.en.join(' ')) && /राहु की महादशा/.test(rr.lines.hi.join(' ')), rr.lines.en.join(' '))
  const kr = one(withDasha([KET, SAT, RAH]), 'ketudasha')
  ok('Ketu Maha-Dasha: in the past', kr.status === 'not' && /Ketu’s Maha-Dasha ran from 1 January 2010 to 1 January 2017/.test(kr.lines.en.join(' ')), kr.lines.en.join(' '))
  const kn = mahaDasha(withDasha([{ ...KET, is_current: true, sub: [{ lord: 'ketu', end: '2010-05-30 00:00', is_current: true }] }]), 'ketu')
  ok('Ketu Maha-Dasha: running, with its sub-period', kn.status === 'met' && /Ketu’s Maha-Dasha runs from/.test(kn.lines.en.join(' ')) && /sub-period is Ketu’s/.test(kn.lines.en.join(' ')))
  ok('Rahu and Ketu Maha-Dasha: style', !styleBreak([rr.lines.en, rr.lines.hi, kr.lines.en, kr.lines.hi, kn.lines.en, kn.lines.hi]), styleBreak([rr.lines.en, kr.lines.en, kn.lines.en]))
  const JUP = { lord: 'jupiter', start: '2008-02-09 14:54', end: '2024-02-09 14:54', is_current: false, sub: [] }
  const gr = one(withDasha([JUP, SAT]), 'gurudasha')
  ok('Guru Maha-Dasha: in the past', gr.status === 'not' && /Guru’s Maha-Dasha ran from 9 February 2008 to 9 February 2024/.test(gr.lines.en.join(' ')) && /गुरु की महादशा/.test(gr.lines.hi.join(' ')), gr.lines.en.join(' '))
  ok('Guru Maha-Dasha: style', !styleBreak([gr.lines.en, gr.lines.hi]), styleBreak([gr.lines.en, gr.lines.hi]))
  ok('Guru Maha-Dasha: no birth details, not checked', one(mk(0, BASE), 'gurudasha').status === 'unchecked')
  ok('Rahu and Ketu Maha-Dasha: no birth details, not checked', one(mk(0, BASE), 'rahudasha').status === 'unchecked' && one(mk(0, BASE), 'ketudasha').status === 'unchecked')
  ok('Nadi: needs two charts', one(mk(0, BASE), 'nadi').status === 'unchecked')
}

const port = process.argv[2] || 5174
try {
  const body = JSON.stringify({ date: '1990-01-01', time: '12:00', latitude: 28.6214, longitude: 77.2148, timezone: 'Asia/Kolkata' })
  const post = (p) => fetch(`http://127.0.0.1:${port}${p}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body }).then((r) => r.json())
  const [chart, tr] = await Promise.all([post('/api/chart'), post('/api/gochara')])
  console.log('\nThe reference chart (1990-01-01 12:00 New Delhi):')
  const all = doshChecks(chart, tr)
  for (const d of all) console.log(`  ${d.status.padEnd(9)} ${d.name.en}: ${d.lines ? d.lines.en.join(' ') : ''}`)
  ok('the reference chart: style', !styleBreak(all.map((d) => [d.lines?.en, d.lines?.hi])), styleBreak(all.map((d) => [d.lines?.en, d.lines?.hi])))
  ok('the reference chart: Mangal in the 9th, no Mangal dosh', all.find((d) => d.id === 'mangal').status === 'not')
  const ssd = all.find((d) => d.id === 'sadesati')
  ok('the reference chart: Sade Sati 24 January 2020 to 23 February 2028', /began on 24 January 2020/.test(ssd.dates?.en.join(' ')) && /ends on 23 February 2028/.test(ssd.dates?.en.join(' ')), ssd.dates?.en.join(' '))
  ok('the reference chart: dates style', !styleBreak([ssd.dates?.en, ssd.dates?.hi]), styleBreak([ssd.dates?.en, ssd.dates?.hi]))
  console.log('  ' + ssd.dates?.en.join(' ') + '\n  ' + ssd.dates?.hi.join(' '))
  const dhd = all.find((d) => d.id === 'dhaiya')
  ok('the reference chart: Dhaiya not running, dates of the 4th and 8th', dhd.status === 'not' && /2 0?00|2000/.test(dhd.dates?.en.join(' ')) && /2038/.test(dhd.dates?.en.join(' ')), dhd.dates?.en.join(' '))
  ok('the reference chart: Dhaiya dates style', !styleBreak([dhd.dates?.en, dhd.dates?.hi]), styleBreak([dhd.dates?.en, dhd.dates?.hi]))
  console.log('  ' + dhd.dates?.en.join(' ') + '\n  ' + dhd.dates?.hi.join(' '))
  const shd = all.find((d) => d.id === 'shanidasha')
  ok('the reference chart: Shani Maha-Dasha 9 February 2024 to 9 February 2043, running', shd.status === 'met' && /9 February 2024 to 9 February 2043/.test(shd.lines.en.join(' ')), shd.lines?.en.join(' '))
  console.log('  ' + shd.lines.en.join(' ') + '\n  ' + shd.lines.hi.join(' '))
  for (const id of ['gurudasha', 'rahudasha', 'ketudasha']) {
    const x = all.find((d) => d.id === id)
    ok(`the reference chart: ${x.name.en} dated, not running`, x.status === 'not' && x.lines?.en.length > 0, x.lines?.en.join(' '))
    console.log('  ' + x.lines.en.join(' ') + '\n  ' + x.lines.hi.join(' '))
  }
  ok('the reference chart: no Kaal Sarp', all.find((d) => d.id === 'kaalsarp').status === 'not')
} catch (e) { console.log(`\n(local API not reachable on :${port}, reference chart skipped: ${e.message})`) }

console.log(fails ? `\n${fails} failed` : '\nall passed')
process.exit(fails ? 1 : 0)
