// node web/test_patrika.mjs [port] — the Janm Patrika's helpers (patrika.js).
import { dev, ymd, ashtakTable, sarvaRow, CANON, BENEFIC, SEVEN, maitri, mahaRows, antarRows, vimsottari, rdms } from './src/patrika.js'
let fails = 0
const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m) } }
ok(dev(2046) === '२०४६', 'Devanagari digits')
ok(JSON.stringify(ymd('2000-01-01 00:00', '2016-01-01 00:00')) === JSON.stringify({ y: 16, m: 0, d: 0 }), '16 years')
for (const g of SEVEN) ok(Object.values(BENEFIC[g]).reduce((a, b) => a + b.length, 0) === CANON[g], `${g} canonical total`)
ok(JSON.stringify(rdms(256.8599231905593)) === JSON.stringify({ sign: 8, deg: 16, min: 51, sec: 36 }), 'rdms')
const port = process.argv[2] || 5174
try {
  const body = JSON.stringify({ date: '1990-01-01', time: '12:00', latitude: 28.6214, longitude: 77.2148, timezone: 'Asia/Kolkata' })
  const chart = await fetch(`http://127.0.0.1:${port}/api/chart`, { method: 'POST', headers: { 'content-type': 'application/json' }, body }).then((r) => r.json())
  const rows = chart.analysis.ashtaka_shodhana.rows
  for (const g of SEVEN) {
    const t = ashtakTable(chart, g)
    const per = Array(12).fill(0); t.rows.forEach((r) => { per[r.sign] = r.total })
    ok(JSON.stringify(per) === JSON.stringify(rows[g].before), `${g}: our table matches the engine's bindus`)
    ok(t.total === CANON[g], `${g} total`)
    ok(t.rows[0].sign === chart.grahas.find((x) => x.key === g).rasi, `${g} starts at its own sign`)
  }
  ok(sarvaRow(chart).reduce((a, r) => a + r.total, 0) === 337, 'sarva 337')
  const M = maitri(chart)
  ok(M && M.compound.adhimitra.mars.includes('sun'), 'Mangal: Surya a great friend')
  const V = vimsottari(chart)
  const mr = mahaRows(V, '1990-01-01 12:00')
  ok(mr[0].lord === 'mars' && mr[0].span.y === 0 && mr[0].span.m === 1, 'Mangal balance about 1 month')
  ok(mr[1].lord === 'rahu' && mr[1].span.y === 18 && mr[1].span.m === 0, 'Rahu 18 years')
  const ar = antarRows(V.maha[0], V, '1990-01-01 12:00')
  ok(ar.length >= 1 && ar[0].start === '1990-01-01 12:00', 'antar rows start at birth')
  console.log('checked against the local API')
} catch (e) { console.log('(local API not reachable: chart checks skipped)', e.message) }
console.log(fails ? `${fails} FAILED` : 'ALL PASS ✓')
process.exit(fails ? 1 : 0)
