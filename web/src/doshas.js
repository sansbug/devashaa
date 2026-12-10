/**
 * Popular doshas, checked on the chart (owner, 2026-12-09: "map the popular doshas like Kaal Sarp").
 * Owner's choices that day: a dosh no book we hold names is STILL checked, labelled plainly as having
 * no source ("Check it, labelled"); Mangal dosh shows met / not met with BPHS's own cancellation, its
 * stated result only behind a click.
 *
 * Each dosh carries a `tier`:
 *   classical: a verse states the condition (BPHS ch.80 v.47; Hora Sara ch.24 vv.13-14).
 *   modern:    a named modern author defines it (B.V. Raman on Kaal Sarp, Komilla Sutton on Sade Sati).
 *   popular:   no book we hold names it. Checked as astrologers commonly state it, said so on the card.
 * Search record (the books, pages and what was not found): docs/dosh-sources.md.
 * Nothing is prescribed or sold. `node web/test_doshas.mjs` pins all of this.
 */
import { rsContext, SEVEN } from './ravansamhita.js'

const NAME = {
  sun: { en: 'Surya', hi: 'सूर्य' }, moon: { en: 'Chandra', hi: 'चंद्र' }, mars: { en: 'Mangal', hi: 'मंगल' },
  mercury: { en: 'Budh', hi: 'बुध' }, jupiter: { en: 'Guru', hi: 'गुरु' }, venus: { en: 'Shukr', hi: 'शुक्र' },
  saturn: { en: 'Shani', hi: 'शनि' }, rahu: { en: 'Rahu', hi: 'राहु' }, ketu: { en: 'Ketu', hi: 'केतु' },
}
const nm = (k, l) => NAME[k][l]
const EN_ORD = (n) => `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}`
const HI_ORD = ['', 'पहले', 'दूसरे', 'तीसरे', 'चौथे', 'पाँचवें', 'छठे', 'सातवें', 'आठवें', 'नौवें', 'दसवें', 'ग्यारहवें', 'बारहवें']
const or = (xs, l) => (xs.length < 2 ? xs[0] : `${xs.slice(0, -1).join(', ')} ${l === 'hi' ? 'या' : 'or'} ${xs[xs.length - 1]}`)
const and = (xs, l) => (xs.length < 2 ? xs[0] : `${xs.slice(0, -1).join(', ')} ${l === 'hi' ? 'और' : 'and'} ${xs[xs.length - 1]}`)

export const TIER = {
  classical: { en: 'In a classical text', hi: 'शास्त्रीय ग्रंथ में' },
  modern: { en: 'A modern author', hi: 'आधुनिक लेखक' },
  popular: { en: 'No source in our books', hi: 'हमारे ग्रंथों में स्रोत नहीं' },
}

export const DOSH_NOTE = {
  en: [
    'These are the doshas people are most often told they have. Each is checked on your chart with the rule as stated.',
    'Each card says where the rule comes from. Many have no source in the classical texts we hold, and the card says so.',
    'A dosh is a pattern in the chart, not a verdict. Nothing here is a remedy, and nothing is sold.',
  ],
  hi: [
    'ये वे दोष हैं जो लोगों को सबसे अधिक बताए जाते हैं। हर दोष उसके बताए नियम से आपकी कुंडली पर जाँचा गया है।',
    'हर कार्ड बताता है कि नियम कहाँ से है। कई का हमारे शास्त्रीय ग्रंथों में कोई स्रोत नहीं है, और कार्ड यह कहता है।',
    'दोष कुंडली का एक योग है, कोई निर्णय नहीं। यहाँ कोई उपाय नहीं है, और कुछ बेचा नहीं जाता।',
  ],
}

export const SEARCHED = {
  en: 'Searched: BPHS (Santhanam), Saravali, Phaladeepika, Jataka Parijata, Hora Sara, Chamatkar Chintamani, Lal Kitab 1952, Ravan Samhita’s Yog chapter and B.V. Raman’s 300 Combinations.',
  hi: 'खोजे गए शास्त्रीय ग्रंथ: बृहत् पाराशर होरा शास्त्र (संथानम), सारावली, फलदीपिका, जातक पारिजात, होरा सार और चमत्कार चिंतामणि। साथ में लाल किताब 1952, रावण संहिता का योग अध्याय और बी॰वी॰ रमन की 300 योग।',
}

/** ch.3 v.11 natures: the Moon by her phase, Budh a malefic when he joins a malefic (same sign). */
function natures(c) {
  const lon = (k) => c.g[k].longitude
  const waxing = ((lon('moon') - lon('sun') + 360) % 360) < 180
  const mal = new Set(['sun', 'mars', 'saturn', 'rahu', 'ketu'])
  if (!waxing) mal.add('moon')
  if ([...mal].some((m) => c.sign(m) === c.sign('mercury'))) mal.add('mercury')
  const ben = ['moon', 'mercury', 'jupiter', 'venus'].filter((k) => !mal.has(k))
  return { ben, waxing }
}

const conj = (c, a, b) => c.sign(a) === c.sign(b)
const pair = (c, a, bs) => bs.filter((b) => conj(c, a, b))

/** Mangal dosh, BPHS ch.80 v.47 (Santhanam: 12th, 4th, 7th or 8th from the Lagn, no benefic aspect or company). */
function mangal(c) {
  const hm = c.h('mars')
  const inHouse = [12, 4, 7, 8].includes(hm)
  const { ben } = natures(c)
  const withB = ben.filter((b) => c.h(b) === hm)
  const aspB = ben.filter((b) => c.aspects(b, hm))
  const benefic = [...new Set([...withB, ...aspB])]
  const lonM = c.g.mars.longitude, sM = c.sign('mars')
  // Santhanam's note to Hora Sara vv.23-24: Mangal in the 7th in Kark or Vrishchik, or in the 4th in the
  // second half of Dhanu, does not give Kuja dosha. A translator's note, labelled so.
  const hsException = (hm === 7 && (sM === 3 || sM === 7)) || (hm === 4 && sM === 8 && lonM % 30 >= 15)
  const fromMoon = c.from(c.h('moon'), hm), fromVenus = c.from(c.h('venus'), hm)
  const status = !inHouse ? 'not' : benefic.length ? 'cancelled' : 'met'
  const lines = { en: [], hi: [] }
  lines.en.push(`Mangal is in your ${EN_ORD(hm)} house.`)
  lines.hi.push(`मंगल आपके ${HI_ORD[hm]} भाव में है।`)
  if (inHouse && benefic.length) {
    lines.en.push(`${and(benefic.map((k) => nm(k, 'en')), 'en')} ${benefic.length > 1 ? 'join or aspect' : withB.length ? 'joins' : 'aspects'} it. The verse asks for no benefic, so it is not met.`)
    lines.hi.push(`${and(benefic.map((k) => nm(k, 'hi')), 'hi')} उसके साथ है या उसे देखता है। श्लोक में कोई शुभ ग्रह नहीं होना चाहिए, इसलिए शर्त पूरी नहीं है।`)
  } else if (inHouse) {
    lines.en.push('No benefic joins or aspects it. The verse’s condition is met.')
    lines.hi.push('कोई शुभ ग्रह उसके साथ नहीं है, न उसे देखता है। श्लोक की शर्त पूरी है।')
  }
  if (hsException && inHouse) {
    lines.en.push('Santhanam’s note to Hora Sara says this sign and house give no Kuja dosha.')
    lines.hi.push('होरा सार पर संथानम की टिप्पणी कहती है कि इस राशि और भाव में कुज दोष नहीं होता।')
  }
  lines.en.push(`Popular lists also count from Chandra and Shukr. Mangal is ${EN_ORD(fromMoon)} from Chandra and ${EN_ORD(fromVenus)} from Shukr.`)
  lines.hi.push(`प्रचलित सूचियाँ चंद्र और शुक्र से भी गिनती हैं। मंगल चंद्र से ${HI_ORD[fromMoon]} और शुक्र से ${HI_ORD[fromVenus]} है।`)
  return { status, keys: ['mars', ...benefic], lines, extra: { hsException } }
}

/** Kaal Sarp as Raman states it (300 Combinations, Appendix I): all seven between Rahu and Ketu. */
function kaalSarp(c) {
  const R = c.g.rahu.longitude
  const d = (k) => ((c.g[k].longitude - R) + 360) % 360
  const ahead = SEVEN.filter((k) => d(k) < 180)
  const side = ahead.length === 7 ? 'rk' : ahead.length === 0 ? 'kr' : null
  const withNode = SEVEN.filter((k) => conj(c, k, 'rahu') || conj(c, k, 'ketu'))
  const hr = c.h('rahu'), hk = c.h('ketu')
  const lines = { en: [], hi: [] }
  lines.en.push(`Rahu is in your ${EN_ORD(hr)} house and Ketu in the ${EN_ORD(hk)}.`)
  lines.hi.push(`राहु आपके ${HI_ORD[hr]} भाव में है और केतु ${HI_ORD[hk]} में।`)
  let status = 'not'
  if (!side) {
    const out = SEVEN.filter((k) => (ahead.length >= 4 ? d(k) >= 180 : d(k) < 180))
    lines.en.push(`The planets are on both sides of the Rahu and Ketu line. ${and(out.map((k) => nm(k, 'en')), 'en')} ${out.length > 1 ? 'are' : 'is'} on the other side.`)
    lines.hi.push(`ग्रह राहु-केतु रेखा के दोनों ओर हैं। ${and(out.map((k) => nm(k, 'hi')), 'hi')} दूसरी ओर ${out.length > 1 ? 'हैं' : 'है'}।`)
  } else {
    status = withNode.length ? 'cancelled' : 'met'
    lines.en.push(side === 'rk'
      ? 'All seven planets lie on one side, from Rahu forward to Ketu.'
      : 'All seven planets lie on one side, from Ketu forward to Rahu. Some astrologers do not count this side. Raman does.')
    lines.hi.push(side === 'rk'
      ? 'सातों ग्रह एक ओर हैं, राहु से आगे केतु तक।'
      : 'सातों ग्रह एक ओर हैं, केतु से आगे राहु तक। कुछ ज्योतिषी इस ओर को नहीं गिनते। रमन गिनते हैं।')
    if (withNode.length) {
      lines.en.push(`${and(withNode.map((k) => nm(k, 'en')), 'en')} ${withNode.length > 1 ? 'share' : 'shares'} a sign with Rahu or Ketu. Raman treats the Yog as not working then.`)
      lines.hi.push(`${and(withNode.map((k) => nm(k, 'hi')), 'hi')} राहु या केतु की राशि में ${withNode.length > 1 ? 'हैं' : 'है'}। तब रमन इस योग को निष्क्रिय मानते हैं।`)
    }
  }
  return { status, keys: ['rahu', 'ketu'], lines, extra: { side } }
}

/** Hora Sara ch.24 vv.13-14 (Santhanam): two forms of a Yog the text names Chandala. */
function horaSaraChandala(c) {
  const K = [1, 4, 7, 10]
  const rahu1 = c.h('rahu') === 1
  const f13 = rahu1 && K.includes(c.h('mars')) && K.includes(c.h('saturn'))
    && ['jupiter', 'venus', 'mercury', 'moon'].some((k) => [6, 12].includes(c.h(k)))
  const f14 = rahu1 && ['mercury', 'venus', 'moon'].every((k) => K.includes(c.h(k)))
  return { f13, f14, rahu1 }
}

const sameSignDosh = (id, a, bs, name, rule, tierNote, extraNote) => ({
  id, name, tier: 'popular', rule, note: tierNote, extraNote,
  test: (c) => {
    const hits = pair(c, a, bs)
    const lines = { en: [], hi: [] }
    if (hits.length) {
      lines.en.push(`${nm(a, 'en')} shares a sign with ${and(hits.map((k) => nm(k, 'en')), 'en')}.`)
      lines.hi.push(`${nm(a, 'hi')} और ${and(hits.map((k) => nm(k, 'hi')), 'hi')} एक ही राशि में हैं।`)
    } else {
      lines.en.push(`${nm(a, 'en')} does not share a sign with ${or(bs.map((k) => nm(k, 'en')), 'en')}.`)
      lines.hi.push(`${nm(a, 'hi')} ${or(bs.map((k) => nm(k, 'hi')), 'hi')} की राशि में नहीं है।`)
    }
    return { status: hits.length ? 'met' : 'not', keys: [a, ...hits], lines }
  },
})

const NO_SOURCE = {
  en: 'No book we hold names this dosh. The rule shown is the one astrologers most often give.',
  hi: 'हमारे किसी ग्रंथ में इस दोष का नाम नहीं है। दिखाया गया नियम वह है जो ज्योतिषी सबसे अधिक बताते हैं।',
}

export const DOSHAS = [
  {
    id: 'mangal', tier: 'classical',
    name: { en: 'Mangal dosh (Manglik)', hi: 'मंगल दोष (मांगलिक)' },
    rule: { en: 'Mangal in the 12th, 4th, 7th or 8th house from the Lagn, with no benefic joining or aspecting it.', hi: 'लग्न से बारहवें, चौथे, सातवें या आठवें भाव में मंगल, और कोई शुभ ग्रह उसके साथ न हो, न उसे देखे।' },
    note: {
      en: 'BPHS states it, ch.80 v.47. Verses 48 and 49 say it ceases when two people who both have it marry. Popular lists also add the 1st and 2nd houses. Santhanam’s translation does not.',
      hi: 'बृहत् पाराशर होरा शास्त्र इसे बताता है, अध्याय 80 श्लोक 47। श्लोक 48 और 49 कहते हैं कि जब दो मांगलिक विवाह करते हैं तो यह नहीं रहता। प्रचलित सूचियाँ पहला और दूसरा भाव भी जोड़ती हैं। संथानम के अनुवाद में ये नहीं हैं।',
    },
    cite: 'BPHS, tr. R. Santhanam, Vol II ch.80 vv.47-49, printed p.964; Hora Sara, tr. Santhanam, note to vv.23-24, printed p.27',
    sensitive: {
      en: 'Verse 47 is about a woman’s chart and ties the placement to losing the husband. Verses 48 and 49 say the same of a man and his wife. They add that it has no effect when two people who both have it marry.',
      hi: 'श्लोक 47 स्त्री की कुंडली के बारे में है और इस स्थिति को पति के खोने से जोड़ता है। श्लोक 48 और 49 पुरुष और पत्नी के बारे में यही कहते हैं। वे जोड़ते हैं कि जब दो मांगलिक विवाह करते हैं तो इसका प्रभाव नहीं रहता।',
    },
    test: mangal,
  },
  {
    id: 'kaalsarp', tier: 'modern',
    name: { en: 'Kaal Sarp', hi: 'कालसर्प' },
    rule: { en: 'All seven planets lie on one side of the line from Rahu to Ketu.', hi: 'सातों ग्रह राहु से केतु की रेखा के एक ओर हों।' },
    note: {
      en: 'Raman writes that it has no place in the classical texts. He notes the fear that it cancels good Yogs. His own view is that no single Yog makes or mars a chart.',
      hi: 'रमन लिखते हैं कि शास्त्रीय ग्रंथों में इसका स्थान नहीं है। वे उस डर का उल्लेख करते हैं कि यह अच्छे योगों को निष्फल कर देता है। उनका अपना मत है कि कोई एक योग कुंडली को न बनाता है, न बिगाड़ता है।',
    },
    extraNote: {
      en: 'Raman gives it weight mainly in mundane astrology, not in a person’s chart. Lal Kitab 1952 does not name it. BPHS has a different Sarp Yog: malefics in three Kendras.',
      hi: 'रमन इसे मुख्यतः देश-दुनिया के ज्योतिष में महत्व देते हैं, व्यक्ति की कुंडली में नहीं। लाल किताब 1952 में इसका नाम नहीं है। बृहत् पाराशर होरा शास्त्र का सर्प योग अलग है: तीन केंद्रों में पाप ग्रह।',
    },
    cite: 'B.V. Raman, Three Hundred Important Combinations, Appendix I, printed pp.326-329; BPHS ch.35 v.8',
    test: kaalSarp,
  },
  {
    id: 'sadesati', tier: 'modern', transit: (t) => sadeSati(t),
    name: { en: 'Sade Sati', hi: 'साढ़ेसाती' },
    rule: { en: 'Shani, as it moves now, is in the 12th, 1st or 2nd Raashi from your birth Chandra.', hi: 'शनि अभी गोचर में आपके जन्म के चंद्र से बारहवीं, पहली या दूसरी राशि में हो।' },
    note: {
      en: 'It is a period, not a placement in the birth chart. It lasts about seven and a half years and comes about every thirty years. BPHS does not name it.',
      hi: 'यह एक समय है, जन्म-कुंडली की स्थिति नहीं। यह लगभग साढ़े सात वर्ष चलती है और लगभग हर तीस वर्ष में आती है। बृहत् पाराशर होरा शास्त्र में इसका नाम नहीं है।',
    },
    extraNote: {
      en: 'Komilla Sutton reads it as a time of change that asks for patience. She writes that it should not be feared.',
      hi: 'कोमिला सटन इसे बदलाव का समय मानती हैं जिसमें धैर्य चाहिए। वे लिखती हैं कि इससे डरना नहीं चाहिए।',
    },
    cite: 'Komilla Sutton, The Essentials of Vedic Astrology, PDF pp.162-163 and 218',
  },
  {
    id: 'dhaiya', tier: 'modern', transit: (t) => dhaiyaCheck(t),
    name: { en: 'Dhaiya (Kantaka and Ashtama Shani)', hi: 'ढैया (कंटक और अष्टम शनि)' },
    rule: { en: 'Shani, as it moves now, is in the 4th or 8th Raashi from your birth Chandra.', hi: 'शनि अभी गोचर में आपके जन्म के चंद्र से चौथी या आठवीं राशि में हो।' },
    note: {
      en: 'Komilla Sutton names both: Kantaka Shani in the 4th and Ashtama Shani in the 8th. Each lasts about two and a half years. Dhaiya is the popular Hindi name. No book we hold uses that word.',
      hi: 'कोमिला सटन दोनों का नाम लेती हैं: चौथी राशि में कंटक शनि और आठवीं में अष्टम शनि। हर एक लगभग ढाई वर्ष चलता है। ढैया इसका प्रचलित हिंदी नाम है। हमारे पास की किसी पुस्तक में यह शब्द नहीं है।',
    },
    extraNote: {
      en: 'She ties each to the matters of its house. Read it as a caution, not a verdict. BPHS does not name it.',
      hi: 'वे हर एक को उसके भाव के विषयों से जोड़ती हैं। इसे सावधानी के रूप में पढ़ें, निर्णय के रूप में नहीं। बृहत् पाराशर होरा शास्त्र में इसका नाम नहीं है।',
    },
    cite: 'Komilla Sutton, The Essentials of Vedic Astrology, PDF p.163',
  },
  {
    id: 'shanidasha', tier: 'classical', dasha: (c) => shaniDasha(c),
    name: { en: 'Shani Maha-Dasha', hi: 'शनि की महादशा' },
    rule: { en: 'Shani’s main period in the Vimsottari Dasha. It lasts 19 years.', hi: 'विंशोत्तरी दशा में शनि की महादशा। यह 19 वर्ष चलती है।' },
    note: {
      en: 'It is a period of the Dasha, not a dosh. It is listed here because people often ask about it with Sade Sati. How it goes depends on Shani’s place in your chart. The Dasha reading shows that.',
      hi: 'यह दशा का एक समय है, दोष नहीं। यह यहाँ इसलिए है क्योंकि लोग अक्सर साढ़ेसाती के साथ इसके बारे में पूछते हैं। इसका फल आपकी कुंडली में शनि की स्थिति पर निर्भर है। दशा का विवरण यह दिखाता है।',
    },
    cite: 'BPHS, tr. R. Santhanam, Vol II ch.46 vv.12-16',
  },
  {
    id: 'gurudasha', tier: 'classical', dasha: (c) => mahaDasha(c, 'jupiter'),
    name: { en: 'Guru Maha-Dasha', hi: 'गुरु की महादशा' },
    rule: { en: 'Guru’s main period in the Vimsottari Dasha. It lasts 16 years.', hi: 'विंशोत्तरी दशा में गुरु की महादशा। यह 16 वर्ष चलती है।' },
    note: {
      en: 'It is a period of the Dasha, not a dosh. It is listed here because people often ask about it with Guru-Chandal. How it goes depends on Guru’s place in your chart. The Dasha reading shows that.',
      hi: 'यह दशा का एक समय है, दोष नहीं। यह यहाँ इसलिए है क्योंकि लोग अक्सर गुरु-चांडाल के साथ इसके बारे में पूछते हैं। इसका फल आपकी कुंडली में गुरु की स्थिति पर निर्भर है। दशा का विवरण यह दिखाता है।',
    },
    cite: 'BPHS, tr. R. Santhanam, Vol II ch.46 vv.12-16',
  },
  {
    id: 'rahudasha', tier: 'classical', dasha: (c) => mahaDasha(c, 'rahu'),
    name: { en: 'Rahu Maha-Dasha', hi: 'राहु की महादशा' },
    rule: { en: 'Rahu’s main period in the Vimsottari Dasha. It lasts 18 years.', hi: 'विंशोत्तरी दशा में राहु की महादशा। यह 18 वर्ष चलती है।' },
    note: {
      en: 'It is a period of the Dasha, not a dosh. It is listed here because people often ask about it with Kaal Sarp. How it goes depends on Rahu’s place in your chart. The Dasha reading shows that.',
      hi: 'यह दशा का एक समय है, दोष नहीं। यह यहाँ इसलिए है क्योंकि लोग अक्सर काल सर्प के साथ इसके बारे में पूछते हैं। इसका फल आपकी कुंडली में राहु की स्थिति पर निर्भर है। दशा का विवरण यह दिखाता है।',
    },
    cite: 'BPHS, tr. R. Santhanam, Vol II ch.46 vv.12-16',
  },
  {
    id: 'ketudasha', tier: 'classical', dasha: (c) => mahaDasha(c, 'ketu'),
    name: { en: 'Ketu Maha-Dasha', hi: 'केतु की महादशा' },
    rule: { en: 'Ketu’s main period in the Vimsottari Dasha. It lasts 7 years.', hi: 'विंशोत्तरी दशा में केतु की महादशा। यह 7 वर्ष चलती है।' },
    note: {
      en: 'It is a period of the Dasha, not a dosh. It is listed here because people often ask about it with Kaal Sarp. How it goes depends on Ketu’s place in your chart. The Dasha reading shows that.',
      hi: 'यह दशा का एक समय है, दोष नहीं। यह यहाँ इसलिए है क्योंकि लोग अक्सर काल सर्प के साथ इसके बारे में पूछते हैं। इसका फल आपकी कुंडली में केतु की स्थिति पर निर्भर है। दशा का विवरण यह दिखाता है।',
    },
    cite: 'BPHS, tr. R. Santhanam, Vol II ch.46 vv.12-16',
  },
  sameSignDosh('guruchandal', 'jupiter', ['rahu', 'ketu'],
    { en: 'Guru-Chandal', hi: 'गुरु-चांडाल' },
    { en: 'Guru in the same Raashi as Rahu. Some astrologers add Ketu.', hi: 'गुरु और राहु एक ही राशि में। कुछ ज्योतिषी केतु भी जोड़ते हैं।' },
    NO_SOURCE,
    { en: 'Hora Sara has a Yog it calls Chandala, with different conditions. It is checked on its own line below.', hi: 'होरा सार में चांडाल नाम का एक योग है, जिसकी शर्तें अलग हैं। वह नीचे अलग से जाँचा गया है।' }),
  {
    id: 'hschandala', tier: 'classical',
    name: { en: 'Chandala Yog of Hora Sara', hi: 'होरा सार का चांडाल योग' },
    rule: { en: 'Rahu in the Lagn, with Mangal and Shani in Kendras and a benefic in the 6th or 12th. Or Rahu in the Lagn with Budh, Shukr and Chandra in Kendras.', hi: 'लग्न में राहु, केंद्रों में मंगल और शनि, और छठे या बारहवें में शुभ ग्रह। या लग्न में राहु और केंद्रों में बुध, शुक्र और चंद्र।' },
    note: {
      en: 'The text reads both forms as unfavourable for one’s conduct. Read it as a caution.',
      hi: 'ग्रंथ दोनों रूपों को आचरण के लिए प्रतिकूल बताता है। इसे सावधानी के रूप में पढ़ें।',
    },
    cite: 'Hora Sara, tr. R. Santhanam, ch.24 vv.13-14, printed p.269',
    test: (c) => {
      const r = horaSaraChandala(c)
      const lines = { en: [], hi: [] }
      lines.en.push(r.rahu1 ? 'Rahu is in your Lagn.' : `Rahu is in your ${EN_ORD(c.h('rahu'))} house, not the Lagn.`)
      lines.hi.push(r.rahu1 ? 'राहु आपके लग्न में है।' : `राहु आपके ${HI_ORD[c.h('rahu')]} भाव में है, लग्न में नहीं।`)
      if (r.rahu1 && !(r.f13 || r.f14)) { lines.en.push('The other planets do not meet either form.'); lines.hi.push('बाकी ग्रह किसी भी रूप को पूरा नहीं करते।') }
      return { status: r.f13 || r.f14 ? 'met' : 'not', keys: ['rahu', 'mars', 'saturn', 'mercury', 'venus', 'moon'], lines }
    },
  },
  sameSignDosh('grahan_sun', 'sun', ['rahu', 'ketu'],
    { en: 'Grahan dosh (Surya)', hi: 'ग्रहण दोष (सूर्य)' },
    { en: 'Surya in the same Raashi as Rahu or Ketu.', hi: 'सूर्य राहु या केतु की राशि में।' },
    NO_SOURCE,
    { en: 'Hora Sara counts Rahu as strong in the company of Surya or Chandra. It names no dosh there.', hi: 'होरा सार सूर्य या चंद्र के साथ राहु को बलवान मानता है। वहाँ किसी दोष का नाम नहीं है।' }),
  sameSignDosh('grahan_moon', 'moon', ['rahu', 'ketu'],
    { en: 'Grahan dosh (Chandra)', hi: 'ग्रहण दोष (चंद्र)' },
    { en: 'Chandra in the same Raashi as Rahu or Ketu.', hi: 'चंद्र राहु या केतु की राशि में।' },
    NO_SOURCE, null),
  {
    id: 'pitru', tier: 'popular',
    name: { en: 'Pitru dosh', hi: 'पितृ दोष' },
    rule: { en: 'Surya in the same Raashi as Rahu or Shani, or Rahu in the 9th house.', hi: 'सूर्य राहु या शनि की राशि में, या नौवें भाव में राहु।' },
    note: NO_SOURCE,
    extraNote: {
      en: 'Lal Kitab names pitri-rin and states two conditions. They are checked under Rin in Lal Kitab, on this page.',
      hi: 'लाल किताब पितृ-ऋण का नाम लेती है और दो शर्तें बताती है। वे इसी पृष्ठ पर लाल किताब में ऋण के नीचे जाँची गई हैं।',
    },
    test: (c) => {
      const hits = pair(c, 'sun', ['rahu', 'saturn'])
      const r9 = c.h('rahu') === 9
      const lines = { en: [], hi: [] }
      lines.en.push(hits.length ? `Surya shares a sign with ${and(hits.map((k) => nm(k, 'en')), 'en')}.` : 'Surya shares a sign with neither Rahu nor Shani.')
      lines.hi.push(hits.length ? `सूर्य और ${and(hits.map((k) => nm(k, 'hi')), 'hi')} एक ही राशि में हैं।` : 'सूर्य न राहु के साथ है, न शनि के साथ।')
      lines.en.push(r9 ? 'Rahu is in the 9th house.' : `Rahu is in the ${EN_ORD(c.h('rahu'))} house, not the 9th.`)
      lines.hi.push(r9 ? 'राहु नौवें भाव में है।' : `राहु ${HI_ORD[c.h('rahu')]} भाव में है, नौवें में नहीं।`)
      return { status: hits.length || r9 ? 'met' : 'not', keys: ['sun', 'rahu', ...hits], lines }
    },
  },
  sameSignDosh('shrapit', 'saturn', ['rahu'],
    { en: 'Shrapit dosh', hi: 'श्रापित दोष' },
    { en: 'Shani in the same Raashi as Rahu.', hi: 'शनि और राहु एक ही राशि में।' },
    NO_SOURCE, null),
  sameSignDosh('angarak', 'mars', ['rahu'],
    { en: 'Angarak dosh', hi: 'अंगारक दोष' },
    { en: 'Mangal in the same Raashi as Rahu.', hi: 'मंगल और राहु एक ही राशि में।' },
    NO_SOURCE, null),
  sameSignDosh('vish', 'moon', ['saturn'],
    { en: 'Vish dosh', hi: 'विष दोष' },
    { en: 'Chandra in the same Raashi as Shani.', hi: 'चंद्र और शनि एक ही राशि में।' },
    NO_SOURCE, null),
  {
    id: 'kemadrum', tier: 'classical', engine: 'Kemadruma Yoga',
    name: { en: 'Kemadrum', hi: 'केमद्रुम' },
    rule: { en: 'No planet in the 2nd or 12th from Chandra, with the cancellations BPHS gives.', hi: 'चंद्र से दूसरे या बारहवें भाव में कोई ग्रह न हो, बृहत् पाराशर होरा शास्त्र के भंग नियमों के साथ।' },
    note: {
      en: 'BPHS states it, ch.37 vv.11-13. It is checked with its verse in the classical Yogs above.',
      hi: 'बृहत् पाराशर होरा शास्त्र इसे बताता है, अध्याय 37 श्लोक 11-13। यह ऊपर शास्त्रीय योगों में अपने श्लोक के साथ जाँचा गया है।',
    },
    cite: 'BPHS, tr. R. Santhanam, Vol I ch.37 vv.11-13, printed p.386',
  },
  {
    id: 'nadi', tier: 'classical', unchecked: {
      en: 'It compares two people’s Nakshatrs for a marriage. It needs both charts, so one chart cannot have it.',
      hi: 'यह विवाह के लिए दो लोगों के नक्षत्र मिलाता है। इसके लिए दोनों कुंडलियाँ चाहिए, इसलिए एक कुंडली में यह नहीं हो सकता।',
    },
    name: { en: 'Nadi dosh', hi: 'नाड़ी दोष' },
    rule: { en: 'Both partners’ Nakshatrs fall in the same Nadi.', hi: 'दोनों के नक्षत्र एक ही नाड़ी में हों।' },
    note: {
      en: 'It belongs to the Muhurta texts on matching, not to the reading of one birth chart.',
      hi: 'यह मिलान के मुहूर्त ग्रंथों का विषय है, एक जन्म-कुंडली के फल का नहीं।',
    },
  },
]

const PHASE = {
  12: { en: 'its first phase', hi: 'पहला चरण' },
  1: { en: 'its middle phase', hi: 'मध्य चरण' },
  2: { en: 'its last phase', hi: 'अंतिम चरण' },
}

/** Sade Sati from the transit payload (/api/gochara): Shani's house counted from the birth Chandra. */
function sadeSati(transit) {
  const s = transit?.grahas?.find((x) => x.key === 'saturn')
  if (!s || !s.house_from_moon) return null
  const n = s.house_from_moon
  const on = n === 12 || n === 1 || n === 2
  const day = String(transit.transit_utc || '').slice(0, 10)
  const lines = { en: [], hi: [] }
  lines.en.push(`On ${dayName(day, 'en') || day}, Shani is ${EN_ORD(n)} from your birth Chandra.`)
  lines.hi.push(`${dayName(day, 'hi') || day} को शनि आपके जन्म के चंद्र से ${HI_ORD[n]} स्थान पर है।`)
  if (on) { lines.en.push(`Sade Sati is running, in ${PHASE[n].en}.`); lines.hi.push(`साढ़ेसाती चल रही है, ${PHASE[n].hi} में।`) }
  const dates = sadeSatiDates(transit.sade_sati)
  return { status: on ? 'met' : 'not', keys: [], lines, dates }
}

const MONTH = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  hi: ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'],
}
/** '2020-01-24' → '24 January 2020' / '24 जनवरी 2020'. */
export function dayName(iso, lang) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''))
  if (!m) return null
  return `${Number(m[3])} ${MONTH[lang][Number(m[2]) - 1]} ${m[1]}`
}

const PHASE_WORD = {
  first: { en: 'first phase', hi: 'पहला चरण' },
  middle: { en: 'middle phase', hi: 'मध्य चरण' },
  last: { en: 'last phase', hi: 'अंतिम चरण' },
}

/**
 * Start, end, phase and break dates from `sade_sati` in the /api/gochara payload
 * (api/sadesati.py: Shani's sign changes by Swiss Ephemeris). Lines in EN + HI, or null.
 */
export function sadeSatiDates(ss) {
  if (!ss || ss.error) return null
  const en = []
  const hi = []
  const d = (iso, l) => dayName(iso, l)
  const span = (w, l) => (w && w.start && w.end ? [d(w.start, l), d(w.end, l)] : null)
  const cur = ss.current
  if (cur) {
    if (cur.start) { en.push(`This Sade Sati began on ${d(cur.start, 'en')}.`); hi.push(`यह साढ़ेसाती ${d(cur.start, 'hi')} को शुरू हुई।`) }
    if (cur.end) { en.push(`It ends on ${d(cur.end, 'en')}.`); hi.push(`यह ${d(cur.end, 'hi')} को समाप्त होगी।`) }
  }
  const prev = span(ss.previous, 'en')
  if (prev) {
    const p = span(ss.previous, 'hi')
    en.push(`The last Sade Sati ran from ${prev[0]} to ${prev[1]}.`)
    hi.push(`पिछली साढ़ेसाती ${p[0]} से ${p[1]} तक रही।`)
  }
  const next = span(ss.next, 'en')
  if (next) {
    const p = span(ss.next, 'hi')
    en.push(`The next Sade Sati runs from ${next[0]} to ${next[1]}.`)
    hi.push(`अगली साढ़ेसाती ${p[0]} से ${p[1]} तक रहेगी।`)
  }
  // The phases and breaks of the running one, else of the next one.
  const w = cur || ss.next
  const which = cur ? { en: 'this', hi: 'इस' } : { en: 'the next', hi: 'अगली' }
  if (w) {
    const ph = (w.phases || []).filter((x) => x.from)
    if (ph.length) {
      en.push(`Phases of ${which.en} one: ${ph.map((x) => `${PHASE_WORD[x.phase].en} from ${d(x.from, 'en')}`).join(', ')}.`)
      hi.push(`${which.hi} साढ़ेसाती के चरण: ${ph.map((x) => `${PHASE_WORD[x.phase].hi} ${d(x.from, 'hi')} से`).join(', ')}।`)
    }
    for (const b of w.breaks || []) {
      en.push(`Shani moves back out of these three signs from ${d(b.from, 'en')} to ${d(b.to, 'en')}, while retrograde.`)
      hi.push(`वक्री होकर शनि ${d(b.from, 'hi')} से ${d(b.to, 'hi')} तक इन तीन राशियों से बाहर रहता है।`)
    }
    if ((w.breaks || []).length) {
      en.push('We count that short spell as part of the same Sade Sati. The books we hold do not say.')
      hi.push('इस छोटे अंतराल को हम उसी साढ़ेसाती का भाग मानते हैं। हमारे पास की पुस्तकें इस पर कुछ नहीं कहतीं।')
    }
  }
  if (!en.length) return null
  en.push(`Dates are when Shani changes sign, by Swiss Ephemeris, in your birth time zone.`)
  hi.push(`तिथियाँ शनि के राशि बदलने की हैं, स्विस एफ़ेमेरिस से, आपके जन्म के समय-क्षेत्र में।`)
  return { en, hi }
}

const DH = {
  fourth: { n: 4, en: 'Kantaka Shani, 4th from Chandra', hi: 'कंटक शनि, चंद्र से चौथी राशि' },
  eighth: { n: 8, en: 'Ashtama Shani, 8th from Chandra', hi: 'अष्टम शनि, चंद्र से आठवीं राशि' },
}

/** Dhaiya from the transit payload: Shani 4th or 8th from the birth Chandra, with dates. */
function dhaiyaCheck(transit) {
  const s = transit?.grahas?.find((x) => x.key === 'saturn')
  if (!s || !s.house_from_moon) return null
  const n = s.house_from_moon
  const on = n === 4 || n === 8
  const day = String(transit.transit_utc || '').slice(0, 10)
  const lines = { en: [], hi: [] }
  lines.en.push(`On ${dayName(day, 'en') || day}, Shani is ${EN_ORD(n)} from your birth Chandra.`)
  lines.hi.push(`${dayName(day, 'hi') || day} को शनि आपके जन्म के चंद्र से ${HI_ORD[n]} स्थान पर है।`)
  if (on) {
    const k = n === 4 ? 'fourth' : 'eighth'
    lines.en.push(`Dhaiya is running: ${DH[k].en}.`)
    lines.hi.push(`ढैया चल रही है: ${DH[k].hi}।`)
  }
  return { status: on ? 'met' : 'not', keys: [], lines, dates: dhaiyaDates(transit.dhaiya) }
}

/** Dates of the 4th and the 8th: the running one, the last and the next. EN + HI lines, or null. */
export function dhaiyaDates(dh) {
  if (!dh || dh.error) return null
  const en = []
  const hi = []
  const d = (iso, l) => dayName(iso, l)
  for (const k of ['fourth', 'eighth']) {
    const w = dh[k]
    if (!w) continue
    const cur = w.current
    if (cur && cur.start && cur.end) {
      en.push(`${DH[k].en}: this one began on ${d(cur.start, 'en')} and ends on ${d(cur.end, 'en')}.`)
      hi.push(`${DH[k].hi}: यह ${d(cur.start, 'hi')} को शुरू हुई और ${d(cur.end, 'hi')} को समाप्त होगी।`)
      for (const b of cur.breaks || []) {
        en.push(`Shani moves back out of that sign from ${d(b.from, 'en')} to ${d(b.to, 'en')}, while retrograde.`)
        hi.push(`वक्री होकर शनि ${d(b.from, 'hi')} से ${d(b.to, 'hi')} तक उस राशि से बाहर रहता है।`)
      }
    }
    const p = w.previous && w.previous.start && w.previous.end ? w.previous : null
    const nx = w.next && w.next.start && w.next.end ? w.next : null
    if (p) {
      en.push(`${DH[k].en}: the last ran from ${d(p.start, 'en')} to ${d(p.end, 'en')}.`)
      hi.push(`${DH[k].hi}: पिछली ${d(p.start, 'hi')} से ${d(p.end, 'hi')} तक रही।`)
    }
    if (nx) {
      en.push(`The next one runs from ${d(nx.start, 'en')} to ${d(nx.end, 'en')}.`)
      hi.push(`अगली ${d(nx.start, 'hi')} से ${d(nx.end, 'hi')} तक रहेगी।`)
    }
  }
  if (!en.length) return null
  en.push('A few months when Shani turns back out of the sign are counted inside the period. That is our choice. The books we hold do not say.')
  hi.push('शनि के वक्री होकर कुछ महीने उस राशि से बाहर रहने का समय उसी अवधि में गिना गया है। यह हमारा निर्णय है। हमारे पास की पुस्तकें इस पर कुछ नहीं कहतीं।')
  en.push('Dates are when Shani changes sign, by Swiss Ephemeris, in your birth time zone.')
  hi.push('तिथियाँ शनि के राशि बदलने की हैं, स्विस एफ़ेमेरिस से, आपके जन्म के समय-क्षेत्र में।')
  return { en, hi }
}

/** The Vimsottari tree the rest of the site uses (findings.js dashaTree), without importing it. */
function vimTree(chart) {
  const dv = chart?.dasha?.variants
  if (!dv) return null
  const y = String(chart.dasha.default_year_days)
  return dv[y] || dv[y.replace('.0', '')] || dv['360'] || Object.values(dv)[0] || null
}

/** Shani's Maha-Dasha dates from the chart's Vimsottari tree, with the running sub-period. */
export function shaniDasha(chart, now = Date.now()) {
  return mahaDasha(chart, 'saturn', now)
}

/** One planet's Maha-Dasha dates from the chart's Vimsottari tree, with the running sub-period. */
export function mahaDasha(chart, lord, now = Date.now()) {
  const mahas = vimTree(chart)?.mahadashas || []
  if (!mahas.length) return null
  const sat = mahas.filter((m) => m.lord === lord)
  const P = { en: nm(lord, 'en'), hi: nm(lord, 'hi') }
  const lines = { en: [], hi: [] }
  const t = (iso) => Date.parse(String(iso).slice(0, 10))
  let on = false
  for (const m of sat) {
    const a = { en: dayName(String(m.start).slice(0, 10), 'en'), hi: dayName(String(m.start).slice(0, 10), 'hi') }
    const b = { en: dayName(String(m.end).slice(0, 10), 'en'), hi: dayName(String(m.end).slice(0, 10), 'hi') }
    const running = m.is_current ?? (t(m.start) <= now && now < t(m.end))
    if (running) {
      on = true
      lines.en.push(`${P.en}’s Maha-Dasha runs from ${a.en} to ${b.en}. It is running now.`)
      lines.hi.push(`${P.hi} की महादशा ${a.hi} से ${b.hi} तक है। यह अभी चल रही है।`)
      const sub = (m.sub || []).find((x) => x.is_current)
      if (sub) {
        lines.en.push(`Its current sub-period is ${nm(sub.lord, 'en')}’s, until ${dayName(String(sub.end).slice(0, 10), 'en')}.`)
        lines.hi.push(`इसमें अभी ${nm(sub.lord, 'hi')} की अंतर्दशा है, ${dayName(String(sub.end).slice(0, 10), 'hi')} तक।`)
      }
    } else if (t(m.end) <= now) {
      lines.en.push(`${P.en}’s Maha-Dasha ran from ${a.en} to ${b.en}.`)
      lines.hi.push(`${P.hi} की महादशा ${a.hi} से ${b.hi} तक रही।`)
    } else {
      lines.en.push(`${P.en}’s Maha-Dasha begins on ${a.en} and runs to ${b.en}.`)
      lines.hi.push(`${P.hi} की महादशा ${a.hi} को शुरू होगी और ${b.hi} तक चलेगी।`)
    }
  }
  if (!sat.length) return null
  return { status: on ? 'met' : 'not', keys: [lord], lines }
}

/** Every dosh with its result on this chart. `transit` is the /api/gochara payload, or null. */
export function doshChecks(chart, transit) {
  const c0 = rsContext(chart)
  const c = c0
  const detected = new Set((chart?.analysis?.yogas?.detected || []).map((y) => y.name))
  return DOSHAS.map((d) => {
    if (d.unchecked) return { ...d, status: 'unchecked' }
    if (d.engine) return { ...d, status: detected.has(d.engine) ? 'met' : 'not', lines: null }
    if (d.dasha) {
      const r = d.dasha(chart)
      return r ? { ...d, ...r } : { ...d, status: 'unchecked', unchecked: {
        en: 'It needs the birth details to date the Dasha. A chart shared without them cannot show it.',
        hi: 'दशा की तिथियों के लिए जन्म-विवरण चाहिए। उनके बिना साझा की गई कुंडली इसे नहीं दिखा सकती।',
      } }
    }
    if (d.transit) {
      const r = d.transit(transit)
      return r ? { ...d, ...r } : { ...d, status: 'unchecked', unchecked: {
        en: 'It needs the birth details to place Shani today. A chart shared without them cannot show it.',
        hi: 'आज शनि की स्थिति के लिए जन्म-विवरण चाहिए। उनके बिना साझा की गई कुंडली इसे नहीं दिखा सकती।',
      } }
    }
    if (!c) return { ...d, status: 'unchecked', unchecked: { en: 'The chart lacks the positions this check needs.', hi: 'कुंडली में इस जाँच के लिए आवश्यक स्थितियाँ नहीं हैं।' } }
    const r = d.test(c)
    return { ...d, ...r }
  })
}
