/**
 * "Which kundli do you want to study?" (owner, 2026-12-16: "when you are explaining ask which kundli you want to
 * study and then take that kundli reference everywhere in explaining items").
 *
 * Served as /learn/study.js on the five lessons. The page itself stays complete without it: the picker and every
 * "In this kundli" box are empty until a kundli is chosen.
 *
 * The choices (owner, same day: "it can use saved or create a new one there"): the reader's saved kundlis in THIS
 * browser (localStorage `devashaa.profiles`, names only in the list, owner's rule), a new kundli made right here
 * (saved to the same list, the same shape as web/src/profiles.js saveProfile), and the book's example chart
 * (BPHS I ch.29). The place search is the app's own, /api/places. Choosing a saved kundli sends its birth details to the
 * chart API, exactly as opening it on the main page does (/privacy says so). The choice is kept in
 * localStorage `devashaa.study` (the saved chart's id, or "book"), also listed on /privacy.
 *
 * Every sentence here is ours and follows the site style (test_seo.mjs runs `slots()` on the example chart and
 * style-checks every line). Nothing new is judged: each box applies the rule its section already states,
 * using what the chart API (or, for the book's chart, the engine via data.json) computed.
 */
import { northChart } from './figures.mjs'

const STATE = { exalted: ['exalted', 'उच्च'], debilitated: ['in its fall', 'नीच'], moolatrikona: ['in its Mul-Trikon', 'मूलत्रिकोण में'], own: ['in its own sign', 'स्वराशि में'],
  friend: ['in a friend\'s sign', 'मित्र राशि में'], neutral: ['in a neutral sign', 'सम राशि में'], enemy: ['in an enemy\'s sign', 'शत्रु राशि में'] }
const COMPOUND = { adhimitra: ['great friend', 'अधिमित्र'], mitra: ['friend', 'मित्र'], sama: ['neutral', 'सम'], satru: ['enemy', 'शत्रु'], adhisatru: ['great enemy', 'अधिशत्रु'] }
const STAGE = { bala: ['Bal', 'बाल'], kumara: ['Kumar', 'कुमार'], yuva: ['Yuva', 'युवा'], vriddha: ['Vriddha', 'वृद्ध'], mrita: ['Passive', 'निष्क्रिय'] }
const GRADE = { one_fourth: ['¼', '¼'], quarter: ['¼', '¼'], half: ['½', '½'], full: ['full', 'पूर्ण'], negligible: ['negligible', 'नगण्य'], nil: ['nil', 'शून्य'] }
const VERDICT = { favourable: ['favourable', 'अनुकूल'], adverse: ['unfavourable', 'प्रतिकूल'], contested: ['mixed, as both sides are met', 'मिश्रित, क्योंकि दोनों पक्ष मिलते हैं'], not_stated: ['not stated, as it meets no condition of the verse', 'अनिर्णीत, क्योंकि यह श्लोक की कोई शर्त पूरी नहीं करता'] }
const SEVEN = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn']
const NINE = [...SEVEN, 'rahu', 'ketu']
const MONTHS = { en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  hi: ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'] }

export const dms = (x) => { const d = Math.floor(x + 1e-9), m = Math.round((x - d) * 60); return m === 60 ? `${d + 1}°00′` : `${d}°${String(m).padStart(2, '0')}′` }
const pick = (pair, l) => pair[l === 'hi' ? 1 : 0]
const monthYear = (s, l) => { const [y, m] = String(s).split('-'); return `${MONTHS[l][Number(m) - 1]} ${y}` }

// ── two sources, one shape ─────────────────────────────────────────────────────────────────────
/** The book's chart (BPHS I ch.29), from data.json's `example` (worked by the engine in tools/seo_export.py). */
export function fromBook(ex) {
  const g = {}
  for (const k of NINE) {
    const x = ex.grahas[k]
    g[k] = { sign: x.sign, deg: x.deg, lon: x.lon, house: x.house, state: x.state, nak: x.nakshatra, pada: x.pada, d9: x.d9,
      stage: x.stage, grade: x.grade, retro: null, speed: null, combust: null, aspects: x.full_aspects_on_houses }
  }
  return { book: true, name: null, lagna: { sign: ex.lagna, deg: null }, ayan: null, g, temporary: ex.temporary, compound: ex.compound,
    ak: ex.atmakaraka, dasha: { first: ex.first_dasha, balance: ex.balance_years, current: null, verdicts: Object.fromEntries(Object.entries(ex.verdicts).map(([k, v]) => [k, v.state])) } }
}

/** A chart cast by /api/chart (the same request the main page makes). Keys only, no display names. */
export function fromPayload(j, name) {
  const L = j.lagna_rasi, house = (s) => ((s - L + 12) % 12) + 1
  const list = Array.isArray(j.grahas) ? j.grahas : Object.values(j.grahas)
  const casts = j.analysis?.drishti?.graha?.casts || {}
  const motion = Object.fromEntries((j.motion?.grahas || []).map((m) => [m.key, m]))
  const g = {}
  for (const x of list) {
    const k = x.key
    const bal = (j.analysis?.grahas?.[k] || []).find((r) => r.name === 'baladi')
    const c = motion[k]?.combustion
    const full = Object.entries(casts[k]?.signs || {}).filter(([, f]) => f >= 1).map(([s]) => house(Number(s))).sort((a, b) => a - b)
    g[k] = { sign: x.rasi, deg: x.longitude % 30, lon: x.longitude, house: house(x.rasi), state: x.dignity?.state || null, nak: x.nakshatra?.name, pada: x.nakshatra?.pada,
      nakFraction: x.nakshatra?.fraction, d9: x.vargas?.D9, stage: bal?.value || null, grade: bal?.detail?.grade || null, retro: !!x.retrograde, speed: x.speed ?? null,
      combust: c && c.applies ? !!c.combust : null, aspects: k === 'rahu' || k === 'ketu' ? [] : full }
  }
  const d = j.dasha || {}, tree = d.variants?.[String(d.default_year_days)] || Object.values(d.variants || {})[0]
  const mahas = tree?.mahadashas || [], maha = mahas.find((m) => m.is_current), antar = maha?.sub?.find((a) => a.is_current)
  return { book: false, name: name || null, lagna: { sign: L, deg: j.lagna_longitude % 30, nak: j.lagna_nakshatra?.name, pada: j.lagna_nakshatra?.pada },
    ayan: j.ayanamsa_value ?? null, g, temporary: j.analysis?.relationships?.temporary || {}, compound: j.analysis?.relationships?.compound || {},
    ak: j.analysis?.karakas?.atmakaraka || null,
    dasha: { first: mahas[0]?.lord || null, balance: tree?.balance_years ?? null,
      current: maha ? { maha: maha.lord, mahaEnd: maha.end, antar: antar?.lord, antarEnd: antar?.end } : null,
      verdicts: Object.fromEntries(Object.entries(d.verdicts || {}).map(([k, v]) => [k, v.state])) } }
}

// ── the boxes ──────────────────────────────────────────────────────────────────────────────────
/**
 * Every "In this kundli" box, by slot key. Each is a list of items: { p } (our sentence), { table: { head, rows } }
 * or { svg }. D is the page's study data (names, lords, Nakshatr classes, natural relations).
 */
export function slots(K, l, D) {
  const hi = l === 'hi'
  const gn = (k) => D.graha[k][hi ? 1 : 0], sn = (s) => D.signs[hi ? 1 : 0][s], nk = (n) => (hi ? D.nakHi[n] || n : n)
  const G = K.g, LG = K.lagna.sign, lord = (s) => D.rasiLord[s]
  const and = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} ${hi ? 'और' : 'and'} ${xs[xs.length - 1]}`)
  const out = {}
  const ll = lord(LG)

  // 1. Astronomy
  out.lagn = [{ p: K.lagna.deg != null
    ? (hi ? `लग्न ${sn(LG)} ${dms(K.lagna.deg)} है। जन्म के क्षण यही राशि पूर्व में उदय हो रही थी।` : `The Lagn is ${sn(LG)} at ${dms(K.lagna.deg)}. That sign was rising in the east at the moment of birth.`)
    : (hi ? `लग्न ${sn(LG)} है। जन्म के क्षण यही राशि पूर्व में उदय हो रही थी।` : `The Lagn is ${sn(LG)}. That sign was rising in the east at the moment of birth.`) }]
  if (K.lagna.deg != null) out.lagn.push({ p: hi ? `राशि के ${dms(K.lagna.deg)} उदय हो चुके थे। बाकी ${dms(30 - K.lagna.deg)} उदय होने पर अगली राशि लग्न बनती।` : `${dms(K.lagna.deg)} of the sign had risen. After the other ${dms(30 - K.lagna.deg)} rose, the next sign would have become the Lagn.` })
  out.sun = [{ p: hi ? `सूर्य ${sn(G.sun.sign)} ${dms(G.sun.deg)} पर, भाव ${G.sun.house} में है। यानी पृथ्वी से देखने पर सूर्य ${sn(G.sun.sign)} के तारों के आगे था।`
    : `Surya is in ${sn(G.sun.sign)} at ${dms(G.sun.deg)}, in house ${G.sun.house}. So, seen from the Earth, the Sun stood against the stars of ${sn(G.sun.sign)}.` }]
  out.band = [{ p: hi ? `राहु ${sn(G.rahu.sign)} में, भाव ${G.rahu.house} में है। केतु सामने, ${sn(G.ketu.sign)} में, भाव ${G.ketu.house} में है।`
    : `Rahu is in ${sn(G.rahu.sign)}, in house ${G.rahu.house}. Ketu is opposite, in ${sn(G.ketu.sign)}, in house ${G.ketu.house}.` }]
  const retro = ['mars', 'mercury', 'jupiter', 'venus', 'saturn'].filter((k) => G[k].retro)
  out.retro = [{ p: K.book ? (hi ? 'पुस्तक ग्रहों की गति नहीं छापती, इसलिए यहाँ वक्री ग्रह ज्ञात नहीं हैं।' : 'The book does not print the planets\' motion, so retrograde planets are not known here.')
    : retro.length ? (hi ? `जन्म के समय ${and(retro.map(gn))} वक्री थे।` : `At birth ${and(retro.map(gn))} looked retrograde.`)
      : (hi ? 'जन्म के समय कोई ग्रह वक्री नहीं था।' : 'At birth no planet looked retrograde.') }]
  if (K.ayan != null) {
    const trop = (G.sun.lon + K.ayan) % 360
    out.zodiac = [{ p: hi ? `इस जन्म पर अयनांश ${dms(K.ayan)} था। इसलिए निरयण ${sn(G.sun.sign)} ${dms(G.sun.deg)} का सूर्य सायन ${D.west[1][Math.floor(trop / 30)]} ${dms(trop % 30)} है।`
      : `At this birth the ayanamsa was ${dms(K.ayan)}. So Surya at sidereal ${sn(G.sun.sign)} ${dms(G.sun.deg)} is tropical ${D.west[0][Math.floor(trop / 30)]} ${dms(trop % 30)}.` }]
  } else out.zodiac = [{ p: hi ? 'पुस्तक जन्म की तिथि नहीं देती, इसलिए इस कुंडली का अयनांश ज्ञात नहीं है।' : 'The book does not give the birth date, so the ayanamsa of this chart is not known.' }]
  out.wheel = [{ p: hi ? `चंद्र ${nk(G.moon.nak)} के पाद ${G.moon.pada} में है, ${sn(G.moon.sign)} के भीतर। यह पाद उसका नवांश है, यानी D9 में ${sn(G.moon.d9)}।`
    : `Chandra is in ${nk(G.moon.nak)}, pada ${G.moon.pada}, inside ${sn(G.moon.sign)}. That pada is its Navamsa, so in the D9 it is in ${sn(G.moon.d9)}.` }]
  const frac = G.moon.nakFraction ?? ((G.moon.lon % (40 / 3)) / (40 / 3))
  out.moon = [{ p: hi ? `जन्म के समय ${nk(G.moon.nak)} का लगभग ${Math.round(frac * 100)}% बीत चुका था। यही भाग दशा शेष तय करता है।`
    : `About ${Math.round(frac * 100)}% of ${nk(G.moon.nak)} had passed at birth. That share sets the Dasha balance.` }]
  if (G.moon.speed != null) out.moon.push({ p: hi ? `जन्म के समय चंद्र की गति ${dms(G.moon.speed)} प्रतिदिन थी।` : `At birth Chandra was moving ${dms(G.moon.speed)} a day.` })

  // 2. Planets, signs, Nakshatrs
  out.planets = [{ table: { head: hi ? ['ग्रह', 'राशि और अंश', 'भाव', 'राशि से'] : ['Planet', 'Sign and degree', 'House', 'By sign'],
    rows: NINE.map((k) => [gn(k), `${sn(G[k].sign)} ${dms(G[k].deg)}`, String(G[k].house), G[k].state ? pick(STATE[G[k].state], l) : '']) } }]
  const ms = G.moon.sign, el = D.rasiAttr[LG]
  out.signs = [{ p: hi ? `लग्न ${sn(LG)} है, जिसका स्वामी ${gn(ll)} है। अध्याय 4 इसे ${el.kind[1]} और ${el.sex[1]} राशि कहता है।` : `The Lagn is ${sn(LG)}, ruled by ${gn(ll)}. Ch.4 calls it a ${el.kind[0]} and ${el.sex[0]} sign.` },
    { p: hi ? `चंद्र ${sn(ms)} में है, जिसका स्वामी ${gn(lord(ms))} है।` : `Chandra is in ${sn(ms)}, ruled by ${gn(lord(ms))}.` }]
  const bn = D.naks.find((n) => n.en === G.moon.nak)
  if (bn) out.naks = [{ p: hi ? `जन्म नक्षत्र ${bn.hi} है। उसका दशा स्वामी ${gn(bn.lord)} है।` : `The birth Nakshatr is ${bn.en}. Its Dasha lord is ${gn(bn.lord)}.` },
    { p: hi ? `मुहूर्त चिंतामणि के अनुसार उसका गण ${bn.gana[1]}, योनि ${bn.yoni[1]} और नाड़ी ${bn.nadi[1]} है।` : `By Muhurta Chintamani its Gana is ${bn.gana[0]}, its Yoni ${bn.yoni[0]} and its Nadi ${bn.nadi[0]}.` }]

  // 3. Friendship
  const nat = D.natural[ll], word = (r) => pick({ friend: ['friend', 'मित्र'], neutral: ['neutral', 'सम'], enemy: ['enemy', 'शत्रु'] }[r], l)
  const are = (xs) => (xs.length === 1 ? 'is' : 'are')
  const byRel = (rel, r) => Object.keys(rel).filter((k) => rel[k] === r && SEVEN.includes(k)).map(gn)
  const nf = byRel(nat, 'friend'), ne = byRel(nat, 'enemy')
  out.natural = [{ p: hi ? `लग्न का स्वामी ${gn(ll)} है। उसके नैसर्गिक मित्र ${and(nf) || 'कोई नहीं'} हैं।` : `The Lagn lord is ${gn(ll)}. Its natural ${nf.length === 1 ? 'friend' : 'friends'} ${are(nf)} ${and(nf) || 'none'}.` },
    { p: hi ? `उसके नैसर्गिक शत्रु ${and(ne) || 'कोई नहीं'} हैं। ये हर कुंडली में एक जैसे रहते हैं।` : `Its natural ${ne.length === 1 ? 'enemy' : 'enemies'} ${are(ne)} ${and(ne) || 'none'}. These are the same in every kundli.` }]
  const tmp = K.temporary[ll] || {}
  const tf = byRel(tmp, 'friend'), te = byRel(tmp, 'enemy')
  out.temporary = [{ p: hi ? `इस कुंडली में ${gn(ll)} ${sn(G[ll].sign)} में है। वहाँ से गिनने पर उसके तात्कालिक मित्र ${and(tf) || 'कोई नहीं'} हैं।` : `In this kundli ${gn(ll)} sits in ${sn(G[ll].sign)}. Counted from there, its temporary ${tf.length === 1 ? 'friend' : 'friends'} ${are(tf)} ${and(tf) || 'none'}.` },
    { p: hi ? `उसके तात्कालिक शत्रु ${and(te) || 'कोई नहीं'} हैं।` : `Its temporary ${te.length === 1 ? 'enemy' : 'enemies'} ${are(te)} ${and(te) || 'none'}.` }]
  out.compound = [{ p: hi ? 'इस कुंडली का पंचधा परिणाम, पंक्ति वाला ग्रह स्तंभ वाले ग्रह को कैसे देखता है:' : 'The five-fold result in this kundli, as the row planet regards the column planet:' },
    { table: { head: ['', ...SEVEN.map(gn)], rows: SEVEN.map((a) => [gn(a), ...SEVEN.map((b) => (a === b ? '·' : K.compound[a]?.[b] ? pick(COMPOUND[K.compound[a][b]], l) : ''))]) } }]

  // 4. Aspects and degrees
  out.aspects = [{ table: { head: hi ? ['ग्रह', 'भाव', 'पूर्ण दृष्टि इन भावों पर'] : ['Planet', 'House', 'Full aspect on houses'],
    rows: SEVEN.map((k) => [gn(k), String(G[k].house), G[k].aspects.join(', ')]) } },
  (() => { const a = SEVEN.filter((k) => G[k].aspects.includes(1)).map(gn)
    return { p: a.length ? (hi ? `भाव 1 पर ${and(a)} की पूर्ण दृष्टि है।` : `Full aspects on house 1 come from ${and(a)}.`) : (hi ? 'भाव 1 पर किसी ग्रह की पूर्ण दृष्टि नहीं है।' : 'No planet casts a full aspect on house 1.') } })()]
  out.dignity = SEVEN.filter((k) => ['exalted', 'debilitated', 'moolatrikona', 'own'].includes(G[k].state)).map((k) => {
    const pl = D.planets[k], s = G[k].state
    const pt = s === 'exalted' ? pl.exaltation : s === 'debilitated' ? pl.debilitation : null
    const tail = pt ? (hi ? ` गहनतम बिंदु ${pt[1]}° है, और ग्रह ${dms(G[k].deg)} पर है।` : ` The deepest point is ${pt[1]}°, and the planet is at ${dms(G[k].deg)}.`) : ''
    return { p: (hi ? `${gn(k)} ${sn(G[k].sign)} में ${pick(STATE[s], l)} है।` : `${gn(k)} is ${pick(STATE[s], l)} in ${sn(G[k].sign)}.`) + tail }
  })
  if (!out.dignity.length) out.dignity = [{ p: hi ? 'इस कुंडली में कोई ग्रह उच्च, नीच, मूलत्रिकोण या स्वराशि में नहीं है।' : 'In this kundli no planet is exalted, in its fall, in its Mul-Trikon or in its own sign.' }]
  out.stages = [{ table: { head: hi ? ['ग्रह', 'राशि में अंश', 'राशि', 'अवस्था', 'फल'] : ['Planet', 'Degree in sign', 'Sign', 'Stage', 'Result'],
    rows: SEVEN.map((k) => [gn(k), dms(G[k].deg), `${sn(G[k].sign)} (${G[k].sign % 2 === 0 ? (hi ? 'विषम' : 'odd') : (hi ? 'सम' : 'even')})`,
      G[k].stage ? pick(STAGE[G[k].stage], l) : '', G[k].grade && GRADE[G[k].grade] ? pick(GRADE[G[k].grade], l) : '']) } }]
  const comb = ['moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn'].filter((k) => G[k].combust)
  out.combust = [{ p: K.book ? (hi ? 'पुस्तक ग्रहों की गति नहीं छापती, इसलिए यहाँ अस्त की जाँच नहीं होती।' : 'The book does not print the planets\' motion, so combustion is not checked here.')
    : comb.length ? (hi ? `परंपरा की दूरियों से इस कुंडली में ${and(comb.map(gn))} अस्त हैं।` : `By the traditional distances, ${and(comb.map(gn))} ${comb.length > 1 ? 'are' : 'is'} combust in this kundli.`)
      : (hi ? 'परंपरा की दूरियों से इस कुंडली में कोई ग्रह अस्त नहीं है।' : 'By the traditional distances, no planet is combust in this kundli.') }]

  // 5. The reading steps
  const lp = G[ll], occ1 = NINE.filter((k) => G[k].house === 1).map(gn), asp1 = SEVEN.filter((k) => G[k].aspects.includes(1)).map(gn)
  const varg = NINE.filter((k) => G[k].d9 === G[k].sign).map(gn)
  const steps = [
    hi ? `कदम 1. लग्न ${sn(LG)} है। उसका स्वामी ${gn(ll)} है।` : `Step 1. The Lagn is ${sn(LG)}. Its lord is ${gn(ll)}.`,
    hi ? `कदम 2. ${sn(LG)} से पूरी राशियाँ गिनें, तो ${sn((LG + 9) % 12)} दसवाँ भाव है, जिसका स्वामी ${gn(lord((LG + 9) % 12))} है।` : `Step 2. Counting whole signs from ${sn(LG)}, ${sn((LG + 9) % 12)} is the 10th house. Its lord is ${gn(lord((LG + 9) % 12))}.`,
    hi ? `कदम 3. ${gn(ll)} ${sn(lp.sign)} में, भाव ${lp.house} में है। वहाँ वह ${pick(STATE[lp.state] || ['', ''], l)} है।` : `Step 3. ${gn(ll)} sits in ${sn(lp.sign)}, house ${lp.house}. There it is ${pick(STATE[lp.state] || ['', ''], l)}.`,
    hi ? `कदम 4. ${occ1.length ? `भाव 1 में ${and(occ1)} ${occ1.length > 1 ? 'हैं' : 'है'}।` : 'भाव 1 में कोई ग्रह नहीं है।'} ${asp1.length ? `उस पर ${and(asp1)} की पूर्ण दृष्टि है।` : 'उस पर किसी ग्रह की पूर्ण दृष्टि नहीं है।'}`
      : `Step 4. House 1 holds ${and(occ1) || 'no planet'}. ${asp1.length ? `It gets full aspects from ${and(asp1)}.` : 'No planet casts a full aspect on it.'}`,
    K.ak === 'rahu'
      ? (hi ? 'कदम 5. राहु का अंश राशि के अंत से गिना जाता है (अध्याय 32 श्लोक 8)। इस तरह उसका अंश सबसे बड़ा है, इसलिए वह आत्मकारक है।' : 'Step 5. Rahu\'s degree is counted back from the end of its sign (ch.32 v.8). So counted, it is the largest, and Rahu is the Atmakaraka.')
      : K.ak ? (hi ? `कदम 5. ${gn(K.ak)} अपनी राशि में सबसे आगे है, ${dms(G[K.ak].deg)}। इसलिए वह आत्मकारक है।` : `Step 5. ${gn(K.ak)} has gone furthest through its sign, ${dms(G[K.ak].deg)}. So it is the Atmakaraka.`) : '',
    (hi ? `कदम 6. D9 में ${gn(ll)} ${sn(lp.d9)} में है।` : `Step 6. In the D9, ${gn(ll)} is in ${sn(lp.d9)}.`) +
      (varg.length ? (hi ? ` ${and(varg)} दोनों कुंडलियों में एक ही राशि में हैं।` : ` ${and(varg)} ${varg.length > 1 ? 'hold' : 'holds'} the same sign in both charts.`) : ''),
    hi ? `कदम 7. चंद्र ${nk(G.moon.nak)} में है, इसलिए पहली महादशा ${gn(K.dasha.first)} की थी।` : `Step 7. Chandra is in ${nk(G.moon.nak)}, so the first Maha-Dasha was ${gn(K.dasha.first)}'s.`,
  ].filter(Boolean)
  const cur = K.dasha.current
  if (cur) {
    steps.push(hi ? `अभी ${gn(cur.maha)} की महादशा ${monthYear(cur.mahaEnd, l)} तक है। उसमें ${gn(cur.antar)} की अंतर्दशा ${monthYear(cur.antarEnd, l)} तक है।`
      : `Now ${gn(cur.maha)}'s Maha-Dasha runs to ${monthYear(cur.mahaEnd, l)}. Within it, ${gn(cur.antar)}'s Antar-Dasha runs to ${monthYear(cur.antarEnd, l)}.`)
    const v = K.dasha.verdicts[cur.maha]
    if (v) steps.push(hi ? `अध्याय 47 श्लोक 5-6 से ${gn(cur.maha)} की अवधि ${pick(VERDICT[v], l)} पढ़ी जाती है।` : `By ch.47 vv.5-6, ${gn(cur.maha)}'s period reads ${pick(VERDICT[v], l)}.`)
  }
  const byHouse = {}
  for (const k of NINE) (byHouse[G[k].house] ||= []).push(`${gn(k)} ${Math.floor(G[k].deg)}°`)
  byHouse[1] = [hi ? 'लग्न' : 'Lagn', ...(byHouse[1] || [])]
  out.steps = K.book
    ? [{ p: hi ? 'आपने पुस्तक की उदाहरण कुंडली चुनी है। नीचे के कदम इसी कुंडली पर किए गए हैं।' : 'You chose the book\'s example chart. The steps below are worked on this same chart.' }]
    : [{ svg: northChart(l, LG, byHouse, { 1: '#3b3f9e', [lp.house]: '#e8730c' }, hi ? 'यह कुंडली (उत्तर भारतीय शैली)' : 'This kundli (North Indian style)') }, ...steps.map((p) => ({ p }))]
  return out
}

// ── the page ───────────────────────────────────────────────────────────────────────────────────
const UI = {
  en: { book: 'The book\'s example chart (BPHS ch.29)', saved: 'Your saved kundlis', none: 'No saved kundli in this browser yet', choose: 'Choose a kundli',
    unnamed: 'Saved kundli', noPlace: 'Choose the place from the list first.', loading: 'Casting the kundli…', failed: 'The kundli could not be cast just now. Try again in a minute.',
    inBook: 'In the book\'s example chart', inName: (n) => `In ${n}'s kundli`, inThis: 'In this kundli' },
  hi: { book: 'पुस्तक की उदाहरण कुंडली (BPHS अध्याय 29)', saved: 'आपकी सहेजी कुंडलियाँ', none: 'इस ब्राउज़र में अभी कोई सहेजी कुंडली नहीं', choose: 'कुंडली चुनें',
    unnamed: 'सहेजी कुंडली', noPlace: 'पहले सूची से स्थान चुनें।', loading: 'कुंडली बन रही है…', failed: 'कुंडली अभी नहीं बन सकी। एक मिनट बाद फिर कोशिश करें।',
    inBook: 'पुस्तक की उदाहरण कुंडली में', inName: (n) => `${n} की कुंडली में`, inThis: 'इस कुंडली में' },
}
const el = (tag, attrs = {}, kids = []) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); for (const c of [].concat(kids)) e.append(c); return e }

function paint(K, l, D) {
  const u = UI[l], S = slots(K, l, D)
  const title = K.book ? u.inBook : K.name ? u.inName(K.name) : u.inThis
  for (const box of document.querySelectorAll('.study-slot')) {
    const items = S[box.dataset.slot]
    box.replaceChildren()
    if (!items || !items.length) { box.hidden = true; continue }
    box.append(el('b', { class: 'study-h' }, title))
    for (const it of items) {
      if (it.p) box.append(el('p', {}, it.p))
      else if (it.svg) { const d = el('div', { class: 'study-svg' }); d.innerHTML = it.svg; box.append(d) }
      else if (it.table) {
        box.append(el('div', { class: 'scroll' }, el('table', {}, [el('thead', {}, el('tr', {}, it.table.head.map((h) => el('th', { scope: 'col' }, h)))),
          el('tbody', {}, it.table.rows.map((r) => el('tr', {}, r.map((c) => el('td', {}, c)))))])))
      }
    }
    box.hidden = false
  }
}

const PROFILES = 'devashaa.profiles'
const readProfiles = () => { try { const r = JSON.parse(localStorage.getItem(PROFILES) || '[]'); return Array.isArray(r) ? r : [] } catch { return [] } }
/** The same entry web/src/profiles.js saveProfile writes, so the new kundli also shows in the app's saved charts. */
function saveProfile({ name, date, time, place }) {
  const id = [date, time, place.latitude.toFixed(4), place.longitude.toFixed(4)].join('|')
  const all = readProfiles(), prior = all.find((p) => p.id === id)
  const entry = { id, name: (name || '').trim() || prior?.name || '', date, time, place, savedAt: Date.now() }
  try { localStorage.setItem(PROFILES, JSON.stringify([entry, ...all.filter((p) => p.id !== id)].slice(0, 60))) } catch { /* private mode: still cast it */ }
  return entry
}

async function start() {
  const data = document.getElementById('study-data'), box = document.getElementById('study'), sel = document.getElementById('study-select'), msg = document.getElementById('study-msg')
  if (!data || !sel || !box) return
  const D = JSON.parse(data.textContent), l = document.documentElement.lang === 'hi' ? 'hi' : 'en', u = UI[l]
  const form = document.getElementById('study-form'), hits = document.getElementById('sf-hits'), placeIn = document.getElementById('sf-place')
  let profiles = [], extra = null, place = null
  const opt = (v, t) => el('option', { value: v }, t)
  const fill = () => {
    profiles = readProfiles().filter((p) => p && p.id && p.date && p.time && p.place)
    if (extra && !profiles.some((p) => p.id === extra.id)) profiles.unshift(extra)
    const keep = sel.value
    sel.replaceChildren(opt('', u.choose), opt('book', u.book),
      el('optgroup', { label: profiles.length ? u.saved : u.none }, profiles.map((p, i) => opt(p.id, p.name || `${u.unnamed} ${i + 1}`))))
    sel.value = keep
  }
  fill()
  sel.disabled = false
  box.hidden = false
  const book = fromBook(D.example)
  const choose = async (id) => {
    try { if (id) localStorage.setItem('devashaa.study', id); else localStorage.removeItem('devashaa.study') } catch { /* private mode */ }
    msg.textContent = ''
    if (!id) { for (const b of document.querySelectorAll('.study-slot')) b.hidden = true; return }
    if (id === 'book') return paint(book, l, D)
    const p = profiles.find((x) => x.id === id)
    if (!p) return
    msg.textContent = u.loading
    try {
      const r = await fetch(`${D.api}/api/chart`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: p.name, date: p.date, time: p.time, lang: l, latitude: p.place.latitude, longitude: p.place.longitude, timezone: p.place.timezone }) })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error || `HTTP ${r.status}`)
      if (sel.value !== id) return
      paint(fromPayload(j, p.name), l, D)
      msg.textContent = ''
    } catch { if (sel.value === id) msg.textContent = u.failed }
  }
  sel.addEventListener('change', () => { form.hidden = true; choose(sel.value) })

  // A new kundli, made here.
  document.getElementById('study-new').addEventListener('click', () => { form.hidden = !form.hidden; if (!form.hidden) document.getElementById('sf-name').focus() })
  document.getElementById('sf-cancel').addEventListener('click', () => { form.hidden = true })
  let timer = null
  placeIn.addEventListener('input', () => {
    place = null
    clearTimeout(timer)
    const q = placeIn.value.trim()
    if (!q) { hits.replaceChildren(); return }
    timer = setTimeout(async () => {
      try {
        const j = await (await fetch(`${D.api}/api/places?q=${encodeURIComponent(q)}`)).json()
        if (placeIn.value.trim() !== q) return
        hits.replaceChildren(...(j.places || []).slice(0, 8).map((p) => {
          const b = el('button', { type: 'button' }, `${p.name} · ${p.timezone}`)
          b.addEventListener('click', () => { place = p; placeIn.value = p.name; hits.replaceChildren() })
          return el('li', {}, b)
        }))
      } catch { hits.replaceChildren() }
    }, 200)
  })
  form.addEventListener('submit', (e) => {
    e.preventDefault()
    if (!place) { msg.textContent = u.noPlace; placeIn.focus(); return }
    const entry = saveProfile({ name: document.getElementById('sf-name').value, date: document.getElementById('sf-date').value, time: document.getElementById('sf-time').value, place })
    extra = entry
    fill()
    sel.value = entry.id
    form.hidden = true
    choose(entry.id)
  })

  let last = null
  try { last = localStorage.getItem('devashaa.study') } catch { last = null }
  if (last && [...sel.options].some((o) => o.value === last)) { sel.value = last; choose(last) }
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start)
  else start()
}
