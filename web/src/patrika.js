/**
 * The Janm Patrika (owner, 2026-12-14): the chart laid out the way a hand-written family patrika lays it out.
 * The owner's family patrika is the model for its pages and their order. Everything here is computed from the
 * chart payload the page already has. Nothing new is claimed: the tables only re-arrange what the engine gives.
 *
 * Pure helpers, no React, so test_patrika.mjs can pin them.
 */

const DEV = '०१२३४५६७८९'
/** Devanagari digits (the patrika's own numerals). */
export const dev = (v) => String(v).replace(/[0-9]/g, (d) => DEV[+d])
/** Digits in the reader's language: Devanagari for Hindi, Western for English. */
export const num = (v, l) => (l === 'hi' ? dev(v) : String(v))

export const ORDER = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'rahu', 'ketu']
export const SEVEN = ORDER.slice(0, 7)
/** The patrika's short names: the first syllable and a ० as the abbreviation mark. */
export const ABBR = { sun: 'सू०', moon: 'चं०', mars: 'मं०', mercury: 'बु०', jupiter: 'गु०', venus: 'शु०', saturn: 'श०', rahu: 'रा०', ketu: 'के०', lagna: 'ल०' }
export const ABBR_EN = { sun: 'Su', moon: 'Mo', mars: 'Ma', mercury: 'Me', jupiter: 'Ju', venus: 'Ve', saturn: 'Sa', rahu: 'Ra', ketu: 'Ke', lagna: 'As' }
export const RASI_SA = ['मेष', 'वृष', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन']

/** House n (1-12) of a sign, counted from the Lagn's sign. */
export const houseOf = (sign, lagna) => ((sign - lagna + 12) % 12) + 1

/* ── the Vimsottari tables ───────────────────────────────────────────────────────────── */

const parse = (s) => {
  const [d, t = '00:00'] = String(s).split(' ')
  const [y, m, dd] = d.split('-').map(Number)
  const [h, mi] = t.split(':').map(Number)
  return Date.UTC(y, m - 1, dd, h, mi)
}
/**
 * A span in the Dasha's own years, months and days: a year of `yearDays` days, a month a twelfth of it and a
 * day a thirtieth of the month, as the patrika counts. Rounded to the nearest day.
 */
export function ymd(start, end, yearDays = 365.25) {
  const days = (parse(end) - parse(start)) / 86400000
  const dayLen = yearDays / 360
  let total = Math.round(days / dayLen)          // in Dasha days (360 to the year)
  const y = Math.floor(total / 360); total -= y * 360
  const m = Math.floor(total / 30)
  const d = total - m * 30
  return { y, m, d }
}

/** The Vimsottari tree the chart uses: its default year length. */
export function vimsottari(chart) {
  const D = chart?.dasha
  if (!D?.variants) return null
  const key = String(D.default_year_days ?? '365.25')
  const v = D.variants[key] || D.variants[Object.keys(D.variants)[0]]
  if (!v?.mahadashas?.length) return null
  return { yearDays: Number(key) || 365.25, maha: v.mahadashas, balance: v.balance_at_birth }
}

/**
 * The rows of the Maha-Dasha table. The first period began before birth: the patrika gives its balance from
 * the birth moment, so its row starts at `birth` ('YYYY-MM-DD HH:MM').
 */
export function mahaRows(V, birth) {
  return V.maha.map((p, i) => {
    const start = i === 0 && birth ? birth : p.start
    return { lord: p.lord, start, end: p.end, span: ymd(start, p.end, V.yearDays), current: p.is_current, sub: p.sub || [] }
  })
}

/** The Antar-Dasha rows inside one Maha-Dasha. Sub-periods that ended before birth are left out. */
export function antarRows(maha, V, birth) {
  const b = birth ? parse(birth) : -Infinity
  return (maha.sub || []).filter((a) => parse(a.end) > b).map((a) => {
    const start = parse(a.start) < b ? birth : a.start
    return { lord: a.lord, start, end: a.end, span: ymd(start, a.end, V.yearDays), current: a.is_current }
  })
}

/** Every start time the tables print, in order, for one call to /api/patrika/marks. */
export function allStarts(rows, V, birth) {
  const out = new Set()
  rows.forEach((r) => {
    out.add(r.start)
    V && antarRows({ sub: r.sub }, V, birth).forEach((a) => out.add(a.start))
  })
  return [...out]
}

/* ── Ashtakavarg ─────────────────────────────────────────────────────────────────────── */

/**
 * BENEFIC[graha][ref]: the houses, counted from the reference point's sign, where `graha` gets a bindu.
 * A copy of api/ashtakavarga.py BENEFIC_HOUSES (BPHS). test_patrika.mjs checks the totals against the
 * engine's own sums for a real chart, so the two cannot drift apart unnoticed.
 */
export const BENEFIC = {
  sun: { sun: [1, 2, 4, 7, 8, 9, 10, 11], moon: [3, 6, 10, 11], mars: [1, 2, 4, 7, 8, 9, 10, 11], mercury: [3, 5, 6, 9, 10, 11, 12], jupiter: [5, 6, 9, 11], venus: [6, 7, 12], saturn: [1, 2, 4, 7, 8, 9, 10, 11], lagna: [3, 4, 6, 10, 11, 12] },
  moon: { sun: [3, 6, 7, 8, 10, 11], moon: [1, 3, 6, 7, 10, 11], mars: [2, 3, 5, 6, 9, 10, 11], mercury: [1, 3, 4, 5, 7, 8, 10, 11], jupiter: [1, 4, 7, 8, 10, 11, 12], venus: [3, 4, 5, 7, 9, 10, 11], saturn: [3, 5, 6, 11], lagna: [3, 6, 10, 11] },
  mars: { sun: [3, 5, 6, 10, 11], moon: [3, 6, 11], mars: [1, 2, 4, 7, 8, 10, 11], mercury: [3, 5, 6, 11], jupiter: [6, 10, 11, 12], venus: [6, 8, 11, 12], saturn: [1, 4, 7, 8, 9, 10, 11], lagna: [1, 3, 6, 10, 11] },
  mercury: { sun: [5, 6, 9, 11, 12], moon: [2, 4, 6, 8, 10, 11], mars: [1, 2, 4, 7, 8, 9, 10, 11], mercury: [1, 3, 5, 6, 9, 10, 11, 12], jupiter: [6, 8, 11, 12], venus: [1, 2, 3, 4, 5, 8, 9, 11], saturn: [1, 2, 4, 7, 8, 9, 10, 11], lagna: [1, 2, 4, 6, 8, 10, 11] },
  jupiter: { sun: [1, 2, 3, 4, 7, 8, 9, 10, 11], moon: [2, 5, 7, 9, 11], mars: [1, 2, 4, 7, 8, 10, 11], mercury: [1, 2, 4, 5, 6, 9, 10, 11], jupiter: [1, 2, 3, 4, 7, 8, 10, 11], venus: [2, 5, 6, 9, 10, 11], saturn: [3, 5, 6, 12], lagna: [1, 2, 4, 5, 6, 7, 9, 10, 11] },
  venus: { sun: [8, 11, 12], moon: [1, 2, 3, 4, 5, 8, 9, 11, 12], mars: [3, 5, 6, 9, 11, 12], mercury: [3, 5, 6, 9, 11], jupiter: [5, 8, 9, 10, 11], venus: [1, 2, 3, 4, 5, 8, 9, 10, 11], saturn: [3, 4, 5, 8, 9, 10, 11], lagna: [1, 2, 3, 4, 5, 8, 9, 11] },
  saturn: { sun: [1, 2, 4, 7, 8, 10, 11], moon: [3, 6, 11], mars: [3, 5, 6, 10, 11, 12], mercury: [6, 8, 9, 10, 11, 12], jupiter: [5, 6, 11, 12], venus: [6, 11, 12], saturn: [3, 5, 6, 11], lagna: [1, 3, 4, 6, 10, 11] },
}
export const CANON = { sun: 48, moon: 49, mars: 39, mercury: 54, jupiter: 56, venus: 52, saturn: 39 }

/**
 * One graha's Ashtakavarg as the patrika writes it: a row for each sign, starting from the sign the graha
 * occupies; a column for each giver, the graha itself first, then the others in order, the Lagn last; a 1 or a 0
 * in each cell; the row's total (rekha) at the end.
 */
export function ashtakTable(chart, graha) {
  const signOf = {}
  for (const g of chart.grahas || []) signOf[g.key] = g.rasi
  signOf.lagna = chart.lagna_rasi
  if (SEVEN.some((k) => signOf[k] == null) || signOf.lagna == null) return null
  const i0 = SEVEN.indexOf(graha)
  const givers = [...SEVEN.slice(i0), ...SEVEN.slice(0, i0), 'lagna']
  const own = signOf[graha]
  const rows = Array.from({ length: 12 }, (_, k) => {
    const sign = (own + k) % 12
    const cells = givers.map((r) => (BENEFIC[graha][r].includes(((sign - signOf[r] + 12) % 12) + 1) ? 1 : 0))
    return { sign, cells, total: cells.reduce((a, b) => a + b, 0) }
  })
  return { graha, givers, rows, total: rows.reduce((a, r) => a + r.total, 0) }
}

/** Sarva Ashtakavarg: each sign's total over the seven tables, from the Lagn's sign. */
export function sarvaRow(chart) {
  const per = Array(12).fill(0)
  for (const g of SEVEN) {
    const t = ashtakTable(chart, g)
    if (!t) return null
    t.rows.forEach((r) => { per[r.sign] += r.total })
  }
  return Array.from({ length: 12 }, (_, k) => {
    const sign = (chart.lagna_rasi + k) % 12
    return { sign, house: k + 1, total: per[sign] }
  })
}

/* ── friendship (Maitri) ─────────────────────────────────────────────────────────────── */

/**
 * The three Maitri tables from analysis.relationships (BPHS ch.3 vv.55-58), regrouped by kind:
 * natural (friend / neutral / enemy), temporary (friend / enemy) and five-fold (great friend … great enemy).
 * Rahu and Ketu have no natural or five-fold relation in this engine: their cells stay empty.
 */
export function maitri(chart) {
  const R = chart?.analysis?.relationships
  if (!R || R.error) return null
  const group = (table, kinds, who) => {
    const out = {}
    for (const k of kinds) out[k] = {}
    for (const g of who) {
      for (const k of kinds) out[k][g] = []
      for (const o of ORDER) {
        if (o === g) continue
        const v = table?.[g]?.[o]
        if (v && out[v]) out[v][g].push(o)
      }
    }
    return out
  }
  return {
    natural: group(R.natural, ['friend', 'neutral', 'enemy'], SEVEN),
    temporary: group(R.temporary, ['friend', 'enemy'], ORDER),
    compound: group(R.compound, ['adhimitra', 'mitra', 'sama', 'satru', 'adhisatru'], SEVEN),
  }
}

/* ── the round chakras ───────────────────────────────────────────────────────────────── */

/** Which grahas sit in each sign of a varga: { sign: [keys] }, the Lagn's own sign marked. */
export function vargaSigns(chart, varga) {
  const by = {}
  for (const g of chart.grahas || []) {
    const s = varga === 'D1' ? g.rasi : g.vargas?.[varga]
    if (s == null) continue
    ;(by[s] = by[s] || []).push(g.key)
  }
  const lagna = varga === 'D1' ? chart.lagna_rasi : chart.lagna_vargas?.[varga]
  return { by, lagna }
}

/** The Chalit (Bhaav) chakra: the house each graha falls in by the Bhaav middles (chart.chalit). */
export function chalitHouses(chart) {
  const C = chart?.chalit
  if (!C?.houses || !C?.madhya) return null
  const by = {}
  for (const [k, h] of Object.entries(C.houses)) (by[h] = by[h] || []).push(k)
  return { by, madhya: C.madhya, sandhi: C.sandhi, system: C.system }
}

/** Degrees in sign as sign · ° ′ ″ (the patrika's राशि अंश कला विकला). */
export function rdms(lon) {
  const s = Math.round((((lon % 360) + 360) % 360) * 3600) % (360 * 3600)
  return { sign: Math.floor(s / 108000), deg: Math.floor((s % 108000) / 3600), min: Math.floor((s % 3600) / 60), sec: s % 60 }
}
