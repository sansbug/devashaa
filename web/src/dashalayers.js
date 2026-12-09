/**
 * A period, layer by layer (owner, 2026-12-08: "simplify for a chart holder … given his Dasha, Chalit and D1
 * along with other Ds"). The Dasha reading already says, for each period, what its planet rules and where it
 * sits in the main chart (D1), and how the period counts by BPHS Vol II ch.47 vv.5-6. This adds three checks
 * under each period, in the same short sentences:
 *
 *   1. Chalit (Śrīpati, `chart.chalit`, api/chalit.py): whether the planet's house results fall in a
 *      neighbouring house when the houses are measured from the Lagn's degree. Calculated; no verdict.
 *   2. D9: the same ch.47 rule run inside the D9 (`chart.dasha.varga_verdicts.D9`), plus Vargottam (the same
 *      sign in D1 and D9) as a plain fact.
 *   3. The D chart of the area the period brings forward. Which D chart is used for what is BPHS I ch.7 vv.1-5
 *      (api/varga_rules.py USES). Which HOUSE goes to which D chart, and running the period rule inside a D chart,
 *      are OUR steps, and the page says so (`ours`).
 *
 * Then one line of ours: how many of the checks lean each way. Nothing here predicts an event; no remedy.
 * The 6th, 8th and 12th houses get no D chart (ch.7 gives none for their matters, and D30 is held back).
 * test_dashalayers.mjs pins all of this.
 */
const SIGN_LORD = ['mars', 'venus', 'mercury', 'moon', 'sun', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'saturn', 'jupiter']
const EN_ORD = (n) => `${n}${n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'}`
const HI_ORD = ['', 'पहले', 'दूसरे', 'तीसरे', 'चौथे', 'पाँचवें', 'छठे', 'सातवें', 'आठवें', 'नौवें', 'दसवें', 'ग्यारहवें', 'बारहवें']
const WORD = {
  en: ['', 'yourself', 'money', 'initiative', 'home', 'children', 'rivals', 'partnership', 'inheritance', 'fortune', 'career', 'income', 'expenses'],
  hi: ['', 'स्वयं आप', 'धन', 'पराक्रम', 'घर', 'संतान', 'शत्रु', 'विवाह', 'विरासत', 'भाग्य', 'कर्म', 'आय', 'व्यय'],
}

/** BPHS I ch.7 vv.1-5: what each D chart is consulted for (the topics of api/varga_rules.py USES). */
export const D_USE = {
  D2: { en: 'wealth', hi: 'धन' },
  D3: { en: 'siblings', hi: 'भाई-बहन' },
  D4: { en: 'fortune', hi: 'भाग्य' },
  D7: { en: 'children and grandchildren', hi: 'संतान' },
  D9: { en: 'the spouse', hi: 'जीवनसाथी' },
  D10: { en: 'power and position', hi: 'पद और प्रतिष्ठा' },
  D16: { en: 'vehicles', hi: 'वाहन' },
}
/** OURS: the D chart whose ch.7 topic matches a house's matters. Houses with none are left out on purpose. */
export const HOUSE_D = { 2: 'D2', 11: 'D2', 3: 'D3', 9: 'D4', 5: 'D7', 7: 'D9', 10: 'D10', 4: 'D16' }

const COND = {
  'in the Ascendant': { en: 'in that chart’s Lagn', hi: 'उस कुंडली के लग्न में' },
  'in his sign of exaltation': { en: 'exalted', hi: 'उच्च राशि में' },
  'in his own sign': { en: 'in its own sign', hi: 'स्वराशि में' },
  "in a friend's sign": { en: 'in a friend’s sign', hi: 'मित्र राशि में' },
  'in the 6th, the 8th, or the 12th house': { en: 'in the 6th, 8th or 12th house', hi: 'छठे, आठवें या बारहवें भाव में' },
  'in his sign of debilitation': { en: 'debilitated', hi: 'नीच राशि में' },
  'in an inimical sign': { en: 'in an enemy’s sign', hi: 'शत्रु राशि में' },
}
const TONE = { favourable: 'good', adverse: 'hard', contested: 'mixed', not_stated: 'plain' }
const list = (xs, l) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} ${l === 'hi' ? 'और' : 'and'} ${xs[xs.length - 1]}`)

/**
 * @returns null when the chart has no Dasha verdicts (a shared chart), else a function lord -> {
 *   steps: [{ key: 'chalit'|'D9'|'D2'…, title:{en,hi}, line:{en,hi}, tone }], short:{en,hi}, tone }
 */
export function makeLayers(chart, namer, hiNamer) {
  const vv = chart && chart.dasha && chart.dasha.varga_verdicts
  if (!vv) return null
  const N = { en: namer, hi: hiNamer }
  const nm = (l, k) => N[l].grahaKey(k)
  const lagna = chart.lagna_rasi
  const g = (k) => (chart.grahas || []).find((x) => x.key === k)
  const ruled = (k) => Array.from({ length: 12 }, (_, i) => i + 1).filter((h) => SIGN_LORD[(lagna + h - 1) % 12] === k)
  const both = (f) => ({ en: f('en'), hi: f('hi') })
  const ch = chart.chalit && chart.chalit.houses

  /** "this counts as favourable, because it is in its own sign" — the ch.47 test inside a D chart */
  const counts = (l, k, v) => {
    const st = v && TONE[v.state] ? v.state : 'not_stated'
    const say = (c) => (COND[c.condition] ? COND[c.condition][l] : c.condition)
    const fav = v ? (v.favourable || []).map(say) : [], adv = v ? (v.adverse || []).map(say) : []
    const and = l === 'hi' ? ' और ' : ' and '
    if (l === 'hi') {
      if (st === 'favourable') return `दशा के नियम से यह अनुकूल है, क्योंकि ${nm(l, k)} यहाँ ${fav.join(and)} हैं।`
      if (st === 'adverse') return `दशा के नियम से यह प्रतिकूल है, क्योंकि ${nm(l, k)} यहाँ ${adv.join(and)} हैं।`
      if (st === 'contested') return `दशा के नियम से यह मिला-जुला है। ${nm(l, k)} यहाँ ${fav.join(and)} हैं, पर ${adv.join(and)} भी हैं।`
      return 'दशा का नियम यहाँ न अनुकूल कहता है, न प्रतिकूल।'
    }
    if (st === 'favourable') return `By the period rule this counts as favourable, because it is ${fav.join(and)} here.`
    if (st === 'adverse') return `By the period rule this counts as unfavourable, because it is ${adv.join(and)} here.`
    if (st === 'contested') return `By the period rule this is mixed. It is ${fav.join(and)} here, but also ${adv.join(and)}.`
    return 'The period rule gives no verdict here either way.'
  }
  const houseIn = (D, k) => (g(k).vargas[D] - chart.lagna_vargas[D] + 12) % 12 + 1

  return (k) => {
    const x = g(k)
    if (!x || !x.vargas) return null
    const steps = []

    // 1 ── Chalit: where the house results fall by the Lagn's degree
    if (ch && ch[k]) {
      const c = ch[k], h = x.bhava
      steps.push({
        key: 'chalit', tone: 'plain',
        title: both((l) => (l === 'hi' ? 'चलित: फल किस भाव में' : 'Chalit: where its results land')),
        line: both((l) => (c === h
          ? (l === 'hi' ? `चलित में भी ${nm(l, k)} आपके ${HI_ORD[h]} भाव में ही रहते हैं। भाव नहीं बदलता।` : `By Chalit too, ${nm(l, k)} stays in your ${EN_ORD(h)} house. Its house does not change.`)
          : (l === 'hi'
            ? `चलित भावों को लग्न के ठीक अंश से नापता है। इससे ${nm(l, k)} का फल आपके ${HI_ORD[c]} भाव (${WORD.hi[c]}) में आता है, ${HI_ORD[h]} (${WORD.hi[h]}) में नहीं। इसलिए इस दशा को ${WORD.hi[c]} के रास्ते भी पढ़ें।`
            : `Chalit measures the houses from the exact degree of your Lagn. By Chalit, ${nm(l, k)}’s results fall in your ${EN_ORD(c)} house (${WORD.en[c]}), not the ${EN_ORD(h)} (${WORD.en[h]}). So read this period through ${WORD.en[c]} as well.`))),
      })
    }

    // 2 ── D9: does it hold up underneath?
    const s9 = x.vargas.D9, v9 = vv.D9 && vv.D9[k]
    steps.push({
      key: 'D9', tone: TONE[(v9 && v9.state) || 'not_stated'] || 'plain',
      title: both((l) => (l === 'hi' ? 'D9 (नवांश): भीतर से कितना टिकता है' : 'D9 (Navamsa): does it hold up underneath')),
      line: both((l) => [
        l === 'hi' ? `D9 में ${nm(l, k)} ${N.hi.rasi(s9)} में, उसके ${HI_ORD[houseIn('D9', k)]} भाव में हैं।` : `In the D9, ${nm(l, k)} is in ${N.en.rasi(s9)}, in its ${EN_ORD(houseIn('D9', k))} house.`,
        s9 === x.rasi && (l === 'hi' ? 'यह वही राशि है जो मुख्य कुंडली में है। इसे वर्गोत्तम कहते हैं।' : 'That is the same sign as in your main chart. This is called Vargottam.'),
        [x.bhava, ...ruled(k)].includes(7) && (l === 'hi' ? 'यह दशा विवाह को भी छूती है, और D9 जीवनसाथी की कुंडली भी है।' : 'This period also touches partnership, and the D9 is the chart for the spouse too.'),
        counts(l, k, v9),
      ].filter(Boolean).join(' ')),
    })

    // 3 ── the D chart of each area this period brings forward (houses it sits in first, then rules)
    const houses = [...new Set([x.bhava, ...ruled(k)])]
    const Ds = [...new Set(houses.map((h) => HOUSE_D[h]).filter((D) => D && D !== 'D9' && vv[D]))].slice(0, 2)
    for (const D of Ds) {
      const v = vv[D][k], hs = houses.filter((h) => HOUSE_D[h] === D)
      steps.push({
        key: D, tone: TONE[(v && v.state) || 'not_stated'] || 'plain',
        title: both((l) => (l === 'hi' ? `${D}: ${D_USE[D].hi} की कुंडली` : `${D}: the chart for ${D_USE[D].en}`)),
        line: both((l) => [
          l === 'hi'
            ? `यह दशा ${list(hs.map((h) => WORD.hi[h]), l)} को आगे लाती है, इसलिए ${D} देखें। उसमें ${nm(l, k)} ${N.hi.rasi(x.vargas[D])} में, ${HI_ORD[houseIn(D, k)]} भाव में हैं।`
            : `This period brings forward ${list(hs.map((h) => WORD.en[h]), l)}, so look at the ${D}. There ${nm(l, k)} is in ${N.en.rasi(x.vargas[D])}, in the ${EN_ORD(houseIn(D, k))} house.`,
          counts(l, k, v),
        ].join(' ')),
      })
    }

    // ── in short (ours): the main chart's verdict plus each D chart's, counted
    const v1 = chart.dasha.verdicts && chart.dasha.verdicts[k]
    const states = [v1 && v1.state, ...steps.filter((s) => s.key !== 'chalit').map((s) => (s.key === 'D9' ? v9 : vv[s.key][k])).map((v) => v && v.state)]
    const fav = states.filter((s) => s === 'favourable').length, adv = states.filter((s) => s === 'adverse').length
    const mix = states.filter((s) => s === 'contested').length
    const n = states.length
    // firm only when nothing pulls the other way: a mixed check counts on both sides
    const tone = fav && !adv && !mix ? 'good' : adv && !fav && !mix ? 'hard' : fav || adv || mix ? 'mixed' : 'plain'
    const lean = {
      good: { en: 'The period has firm support.', hi: 'इस दशा को ठोस सहारा है।' },
      hard: { en: 'Expect effort before results, and go steady.', hi: 'फल से पहले मेहनत की उम्मीद रखें, और धीरे-धीरे चलें।' },
      mixed: { en: fav > adv ? 'There is more support than strain.' : fav < adv ? 'There is more strain than support, so plan with care.' : 'Support and strain are even, so plan for both.',
        hi: fav > adv ? 'सहारा खिंचाव से अधिक है।' : fav < adv ? 'खिंचाव सहारे से अधिक है, इसलिए सोच-समझकर योजना बनाएँ।' : 'सहारा और खिंचाव बराबर हैं, इसलिए दोनों के लिए तैयार रहें।' },
      plain: { en: 'No check gives a verdict either way.', hi: 'कोई जाँच किसी ओर निर्णय नहीं देती।' },
    }[tone]
    const short = both((l) => (l === 'hi'
      ? `संक्षेप में (हमारा पढ़ना): ${n} जाँचों में से ${fav} अनुकूल, ${adv} प्रतिकूल${mix ? ` और ${mix} मिली-जुली` : ''} हैं। ${lean.hi}`
      : `In short (our reading): of ${n} checks, ${fav} ${fav === 1 ? 'is' : 'are'} favourable, ${adv} unfavourable${mix ? ` and ${mix} mixed` : ''}. ${lean.en}`))
    return { steps, short, tone }
  }
}

/** What the layers rest on, said once under the Dasha card. */
export const LAYERS_BASIS = {
  en: 'Each period is checked in layers. The main chart shows where its planet acts. Chalit (Sripati) shows where its house results land. The D9 shows whether it holds up. The D chart for the area shows how it does there. The topic of each D chart is BPHS I ch.7. Matching a house to a D chart, and running the period rule inside a D chart, are our steps.',
  hi: 'हर दशा को परतों में जाँचा जाता है। मुख्य कुंडली बताती है कि ग्रह कहाँ काम करता है। चलित (श्रीपति) बताता है कि भाव का फल कहाँ आता है। D9 बताती है कि ग्रह भीतर से टिकता है या नहीं। क्षेत्र की D कुंडली बताती है कि वहाँ वह कैसा है। हर D कुंडली का विषय BPHS I अध्याय 7 से है। भाव को D कुंडली से जोड़ना, और D कुंडली में दशा का नियम लगाना, हमारे कदम हैं।',
}
