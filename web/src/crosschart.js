// Kundli Milan, section 6: what each chart brings to the other (owner, 2026-12-15: "see if partner brings more
// luck and/or if any planet/house is afflicted, the partner's positions are removing bad effects").
//
// ⚠ NO REGISTERED TEXT states a rule for one person's planets acting on another person's chart. This file applies
// two rules the texts give for ONE chart across the two charts, and that step is OURS. The page says so:
//   natural benefic / malefic   BPHS I ch.3 v.11 (waning Moon and Budh joined to a malefic are malefic)
//   full aspect by sign         BPHS I ch.26 vv.2-5 (7th for all, Mangal 4 and 8, Guru 5 and 9, Shani 3 and 10)
//   Rahu and Ketu cast no aspect (ch.26 does not name them)
//   house topics                BPHS I ch.11, as shortened in walkthrough.js HOUSE
// A house of A is "under strain" when a natural malefic of A's OWN chart sits in it or fully aspects it.
// A planet of A is "weak by sign" when it is in its fall or in an enemy's sign (the chart's own dignity state).
// For each, the partner's planets that sit in that sign or fully aspect it are LISTED, benefics and malefics apart.
// The same overlay is run in the Navamsha (D9) and shown APART from the birth chart: the two are never merged.
// Facts only: no score, no net, no count that ranks a couple, and never the word "removes" or "cancels".
import { HOUSE } from './walkthrough.js'

const SEVEN = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn']
const NODES = ['rahu', 'ketu']
const ALL = [...SEVEN, ...NODES]
const SPECIAL = { mars: [4, 8], jupiter: [5, 9], saturn: [3, 10] }
const FIXED_MALEFIC = ['sun', 'mars', 'saturn', 'rahu', 'ketu']
export const LUCK_HOUSES = [2, 5, 9, 11]          // wealth, children and learning, fortune, gains (ch.11). Owner, 2026-12-15.
// Fall and exaltation by SIGN (BPHS I ch.3 vv.49-50), for the D9 where the payload carries no dignity state.
const FALL_SIGN = { sun: 6, moon: 7, mars: 3, mercury: 11, jupiter: 9, venus: 5, saturn: 0 }
const EXALT_SIGN = { sun: 0, moon: 1, mars: 9, mercury: 5, jupiter: 3, venus: 11, saturn: 6 }

/** The chart as its Navamsha (D9): houses from the D9 Lagn, each planet in its D9 sign. Null when the payload
 *  lacks either. Fall and exaltation are by sign only: an enemy's sign is not judged in the D9. The natures
 *  stay the birth chart's (a waxing Moon is one fact of the birth, whatever the division). Owner, 2026-12-15. */
export function navamsha(chart) {
  const lag = chart?.lagna_vargas?.D9
  if (lag == null || !Array.isArray(chart.grahas)) return null
  const grahas = []
  for (const x of chart.grahas) {
    const s = x.vargas?.D9
    if (s == null) return null
    const state = FALL_SIGN[x.key] === s ? 'debilitated' : EXALT_SIGN[x.key] === s ? 'exalted' : null
    grahas.push({ key: x.key, rasi: s, bhava: ((s - lag) % 12 + 12) % 12 + 1, dignity: state ? { state } : null })
  }
  return { lagna_rasi: lag, grahas, natures: natures(chart) }
}
const WEAK = { debilitated: 'fall', enemy: 'enemy', great_enemy: 'enemy' }
const STRONG = { exalted: 'exalted', own: 'own', moolatrikona: 'mool' }

/** graha -> 'benefic' | 'malefic' by ch.3 v.11. The engine's own column when the chart has it. */
export function natures(chart) {
  const g = Object.fromEntries((chart.grahas || []).map((x) => [x.key, x]))
  const out = {}
  for (const p of chart.analysis?.planet_matrix?.planets || []) if (p.natural) out[p.graha] = p.natural
  for (const k of ALL) {
    if (out[k] || !g[k]) continue
    if (FIXED_MALEFIC.includes(k)) out[k] = 'malefic'
    else if (k === 'jupiter' || k === 'venus') out[k] = 'benefic'
  }
  if (!out.moon && g.moon && g.sun) out.moon = ((g.moon.longitude - g.sun.longitude) % 360 + 360) % 360 < 180 ? 'benefic' : 'malefic'
  if (!out.mercury && g.mercury) {
    out.mercury = ALL.some((k) => k !== 'mercury' && g[k] && g[k].rasi === g.mercury.rasi && out[k] === 'malefic') ? 'malefic' : 'benefic'
  }
  return out
}

/** Does the planet `k` sitting in sign `from` cast a full aspect on sign `to`? */
export const fullAspect = (k, from, to) => {
  if (NODES.includes(k) || from == null) return false
  const d = ((to - from) % 12 + 12) % 12 + 1
  return d === 7 || (SPECIAL[k] || []).includes(d)
}

/** The planets of `chart` that sit in `sign` or fully aspect it, by nature. */
function falling(chart, nat, sign) {
  const o = { benIn: [], benAsp: [], malIn: [], malAsp: [] }
  for (const x of chart.grahas || []) {
    const n = nat[x.key]
    if (!n || !ALL.includes(x.key)) continue
    if (x.rasi === sign) o[n === 'benefic' ? 'benIn' : 'malIn'].push(x.key)
    else if (fullAspect(x.key, x.rasi, sign)) o[n === 'benefic' ? 'benAsp' : 'malAsp'].push(x.key)
  }
  return o
}
const stateOf = (p) => {
  const ben = p.benIn.length + p.benAsp.length > 0, mal = p.malIn.length + p.malAsp.length > 0
  return ben && mal ? 'both' : ben ? 'support' : mal ? 'pressure' : 'none'
}

/** What `partner`'s planets do on `self`'s twelve houses and on `self`'s planets that are weak by sign. */
export function overlay(self, partner) {
  if (self?.lagna_rasi == null || !Array.isArray(self.grahas) || !Array.isArray(partner?.grahas)) return null
  const natS = self.natures || natures(self), natP = partner.natures || natures(partner)
  const gS = Object.fromEntries(self.grahas.map((x) => [x.key, x]))
  const gP = Object.fromEntries(partner.grahas.map((x) => [x.key, x]))
  const rows = []
  for (let h = 1; h <= 12; h++) {
    const sign = (self.lagna_rasi + h - 1) % 12
    const own = falling(self, natS, sign)
    const p = falling(partner, natP, sign)
    rows.push({ house: h, sign, own, partner: p, strained: own.malIn.length + own.malAsp.length > 0, state: stateOf(p), luck: LUCK_HOUSES.includes(h) })
  }
  const planets = []
  for (const k of SEVEN) {
    const x = gS[k], weak = WEAK[x?.dignity?.state]
    if (!x || !weak) continue
    const p = falling(partner, natP, x.rasi)
    planets.push({ graha: k, sign: x.rasi, house: x.bhava, weak, partner: p, state: stateOf(p), partnerSame: STRONG[gP[k]?.dignity?.state] || null })
  }
  const pick = (s) => rows.filter((r) => r.strained && r.state === s).map((r) => r.house)
  return {
    rows, planets,
    strained: { support: pick('support'), both: pick('both'), pressure: pick('pressure'), none: pick('none') },
    luck: rows.filter((r) => r.luck),
  }
}

/** Both directions, in the birth chart and in the D9. `a` and `b` are the two chart payloads. */
export const buildCross = (a, b) => {
  const na = navamsha(a), nb = navamsha(b)
  return { a: overlay(a, b), b: overlay(b, a), d9: na && nb ? { a: overlay(na, nb), b: overlay(nb, na) } : null }
}

// ─────────────────────────────── the words ───────────────────────────────
const ORD = (n) => `${n}${n % 10 === 1 && n % 100 !== 11 ? 'st' : n % 10 === 2 && n % 100 !== 12 ? 'nd' : n % 10 === 3 && n % 100 !== 13 ? 'rd' : 'th'}`
const HORD = ['', 'पहला', 'दूसरा', 'तीसरा', 'चौथा', 'पाँचवाँ', 'छठा', 'सातवाँ', 'आठवाँ', 'नौवाँ', 'दसवाँ', 'ग्यारहवाँ', 'बारहवाँ']
export const houseName = (h, L) => (L === 'hi' ? `${HORD[h]} भाव` : `${ORD(h)} house`)
export const houseTopic = (h, L) => HORD[h] && HOUSE[h].of[L === 'hi' ? 'hi' : 'en']

export const CROSS_TEXT = {
  title: { en: '6. What each chart brings to the other', hi: '6. हर कुंडली दूसरी के लिए क्या लाती है' },
  tag: { en: 'our reading', hi: 'हमारा पठन' },
  basis: {
    en: 'No classical text in our library gives a rule for one person’s planets acting on another person’s chart. This section is our own reading. It lays the planets of one chart on the houses of the other. It uses two rules the texts give for a single chart. A planet is benefic or malefic by its nature. A planet affects the sign it sits in and the signs it fully aspects.',
    hi: 'हमारे संग्रह का कोई शास्त्रीय ग्रंथ एक व्यक्ति के ग्रहों का दूसरे की कुंडली पर कोई नियम नहीं देता। यह भाग हमारा अपना पठन है। यह एक कुंडली के ग्रहों को दूसरी कुंडली के भावों पर रखता है। यह दो नियम लेता है जो ग्रंथ एक कुंडली के लिए देते हैं। ग्रह अपने स्वभाव से शुभ या पाप होता है। ग्रह उस राशि पर असर डालता है जिसमें वह बैठा है और जिन राशियों पर उसकी पूर्ण दृष्टि है।',
  },
  how: {
    en: 'A house is marked under strain when a malefic of the person’s own chart sits in it or fully aspects it. The partner’s benefics on that house are read as support. The partner’s malefics there are read as more pressure. Nothing is added up and no couple is ranked.',
    hi: 'कोई भाव तब दबाव में माना गया है जब अपनी कुंडली का कोई पाप ग्रह उसमें बैठा हो या उसे पूर्ण दृष्टि से देखता हो। उस भाव पर साथी के शुभ ग्रह सहारे के रूप में पढ़े गए हैं। वहाँ साथी के पाप ग्रह और दबाव के रूप में पढ़े गए हैं। कुछ जोड़ा नहीं गया और किसी जोड़ी को क्रम नहीं दिया गया।',
  },
  limits: {
    en: 'Rahu and Ketu cast no aspect here. Strength, degrees and the Dasha are left out of this table. A birth time that is off can change the houses. The D9 Lagn changes about every 13 minutes of birth time.',
    hi: 'राहु और केतु की यहाँ कोई दृष्टि नहीं ली गई। बल, अंश और दशा इस तालिका में नहीं हैं। जन्म समय में अंतर हो तो भाव बदल सकते हैं। D9 लग्न जन्म समय के लगभग हर 13 मिनट में बदलता है।',
  },
  d1: { en: 'In the birth chart (D1)', hi: 'जन्म कुंडली (D1) में' },
  d9: { en: 'In the Navamsha (D9)', hi: 'नवांश (D9) में' },
  d9note: {
    en: 'The same reading is repeated in the Navamsha, the division the texts read for the spouse. Houses are counted from the D9 Lagn. In the D9 a planet is marked weak only in its sign of fall.',
    hi: 'यही पठन नवांश में दोहराया गया है, जिसे ग्रंथ जीवनसाथी के लिए पढ़ते हैं। भाव D9 लग्न से गिने गए हैं। D9 में ग्रह केवल अपनी नीच राशि में कमज़ोर माना गया है।',
  },
  state: {
    support: { en: 'Support', hi: 'सहारा' }, pressure: { en: 'More pressure', hi: 'और दबाव' },
    both: { en: 'Both', hi: 'दोनों' }, none: { en: 'Nothing falls here', hi: 'कुछ नहीं पड़ता' },
  },
  col: {
    house: { en: 'House', hi: 'भाव' }, own: { en: 'Own chart', hi: 'अपनी कुंडली' },
    ben: { en: 'Partner’s benefics', hi: 'साथी के शुभ ग्रह' }, mal: { en: 'Partner’s malefics', hi: 'साथी के पाप ग्रह' },
    read: { en: 'Read as', hi: 'पठन' },
  },
  sits: { en: 'sits', hi: 'बैठा' }, aspect: { en: 'full aspect', hi: 'पूर्ण दृष्टि' },
  strain: { en: 'under strain', hi: 'दबाव में' }, noStrain: { en: 'no malefic of its own', hi: 'अपना कोई पाप ग्रह नहीं' },
  luckTag: { en: 'luck', hi: 'भाग्य' },
  lg: {
    benIn: { en: 'partner’s benefic sits here', hi: 'साथी का शुभ ग्रह यहाँ बैठा' },
    benAsp: { en: 'partner’s benefic aspects', hi: 'साथी के शुभ ग्रह की दृष्टि' },
    malIn: { en: 'partner’s malefic sits here', hi: 'साथी का पाप ग्रह यहाँ बैठा' },
    malAsp: { en: 'partner’s malefic aspects', hi: 'साथी के पाप ग्रह की दृष्टि' },
    strain: { en: 'amber edge: own chart under strain', hi: 'पीला किनारा: अपनी कुंडली में दबाव' },
    luck: { en: 'luck house', hi: 'भाग्य का भाव' },
  },
}

const list = (ks, N) => ks.map((k) => N.grahaKey(k)).join(', ')
const hs = (arr, L) => arr.map((h) => (L === 'hi' ? HORD[h] : ORD(h))).join(', ')

/** The summary sentences for one direction: `o` = overlay(self, partner). `self` and `partner` are display names. */
export function crossLines(o, { L, N, self, partner }) {
  const hi = L === 'hi', W = (en, h) => (hi ? h : en), out = { strained: [], luck: [], planets: [] }
  const all = [...o.strained.support, ...o.strained.both, ...o.strained.pressure, ...o.strained.none]
  if (!all.length) out.strained.push(W(`No house of ${self} has a malefic of its own chart on it.`, `${self} के किसी भाव पर अपनी कुंडली का कोई पाप ग्रह नहीं है।`))
  if (o.strained.support.length) out.strained.push(W(`Houses under strain that receive only benefics of ${partner}: ${hs(o.strained.support, L)}.`, `दबाव वाले भाव जिन पर ${partner} के केवल शुभ ग्रह पड़ते हैं: ${hs(o.strained.support, L)}।`))
  if (o.strained.both.length) out.strained.push(W(`Houses under strain that receive benefics and malefics of ${partner}: ${hs(o.strained.both, L)}.`, `दबाव वाले भाव जिन पर ${partner} के शुभ और पाप दोनों ग्रह पड़ते हैं: ${hs(o.strained.both, L)}।`))
  if (o.strained.pressure.length) out.strained.push(W(`Houses under strain that receive only malefics of ${partner}: ${hs(o.strained.pressure, L)}.`, `दबाव वाले भाव जिन पर ${partner} के केवल पाप ग्रह पड़ते हैं: ${hs(o.strained.pressure, L)}।`))
  if (o.strained.none.length) out.strained.push(W(`Houses under strain that no planet of ${partner} touches: ${hs(o.strained.none, L)}.`, `दबाव वाले भाव जिन्हें ${partner} का कोई ग्रह नहीं छूता: ${hs(o.strained.none, L)}।`))

  for (const r of o.luck) {
    const ben = [...r.partner.benIn, ...r.partner.benAsp], mal = [...r.partner.malIn, ...r.partner.malAsp]
    const name = W(`The ${houseName(r.house, L)} of ${self} (${houseTopic(r.house, L)})`, `${self} का ${houseName(r.house, L)} (${houseTopic(r.house, L)})`)
    if (!ben.length && !mal.length) out.luck.push(W(`${name} receives no planet of ${partner}.`, `${name}: ${partner} का कोई ग्रह यहाँ नहीं पड़ता।`))
    if (ben.length) out.luck.push(W(`${name} receives benefics of ${partner}: ${list(ben, N)}.`, `${name}: ${partner} के शुभ ग्रह यहाँ पड़ते हैं: ${list(ben, N)}।`))
    if (mal.length) out.luck.push(W(`${name} receives malefics of ${partner}: ${list(mal, N)}.`, `${name}: ${partner} के पाप ग्रह यहाँ पड़ते हैं: ${list(mal, N)}।`))
  }

  for (const p of o.planets) {
    const g = N.grahaKey(p.graha), s = N.rasi(p.sign)
    const lines = [p.weak === 'fall'
      ? W(`${g} of ${self} is in its fall, in ${s}.`, `${self} का ${g} नीच राशि ${s} में है।`)
      : W(`${g} of ${self} is in an enemy’s sign, ${s}.`, `${self} का ${g} शत्रु राशि ${s} में है।`)]
    const ben = [...p.partner.benIn, ...p.partner.benAsp], mal = [...p.partner.malIn, ...p.partner.malAsp]
    if (ben.length) lines.push(W(`Benefics of ${partner} on that sign: ${list(ben, N)}.`, `उस राशि पर ${partner} के शुभ ग्रह: ${list(ben, N)}।`))
    if (mal.length) lines.push(W(`Malefics of ${partner} on that sign: ${list(mal, N)}.`, `उस राशि पर ${partner} के पाप ग्रह: ${list(mal, N)}।`))
    if (!ben.length && !mal.length) lines.push(W(`No planet of ${partner} falls on that sign.`, `उस राशि पर ${partner} का कोई ग्रह नहीं पड़ता।`))
    if (p.partnerSame) {
      const st = { exalted: W('exalted', 'उच्च का'), own: W('in its own sign', 'स्वराशि में'), mool: W('in its Mul-Trikon', 'मूलत्रिकोण में') }[p.partnerSame]
      lines.push(W(`${g} in the chart of ${partner} is ${st}.`, `${partner} की कुंडली में ${g} ${st} है।`))
    }
    out.planets.push({ graha: p.graha, state: p.state, lines })
  }
  return out
}
