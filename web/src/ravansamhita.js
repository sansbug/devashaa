/**
 * Ravan Samhita's Yogs, checked on a chart (owner, 2026-12-09: "map the Ravan Samhita yogs").
 *
 * SOURCE. "Ravan Samhita" (the owner's PDF, 891 scanned pages, Hindi). Its astrology chapter
 * "विभिन्न ग्रहों के योग" runs from PDF p.864 to p.891. The book's own preface calls it a modern compilation:
 * it is on its own tier, never mixed with the classical Yogs, and never called a classical text.
 * Pages are the PDF pages of that scan (the print shows no page numbers).
 * Reading notes: docs/ravansamhita-yog-notes.md.
 *
 * RULES (test_ravansamhita.mjs pins them):
 *   - Every rule and result is OUR paraphrase with its page. The book's text is never copied.
 *   - Results the book attaches about death, poisoning or a short life (Har, Garud, Indra) and every
 *     "lives a hundred years" are NOT carried. Lifespan is never shown.
 *   - A result that reads as a hardship (Kamadrum, the Chandra-Mangal family lines, Chandra with Rahu)
 *     is marked `care` and worded as a caution, never as a verdict.
 *   - A Yog whose condition the book leaves unclear, or which needs something this site does not
 *     compute (Mandi, the person's sex, the lunar fortnight), is listed as not checked, with the reason.
 *   - Houses are whole-sign from the Lagn, as on the rest of the site. "Aspect" = a FULL graha aspect
 *     (7th for all, Mangal 4/8, Guru 5/9, Shani 3/10). Rahu and Ketu cast none.
 *   - Natural benefics are the book's own list (p.872): Budh, Chandra, Guru, Shukr.
 *     Its malefics: Surya, Mangal, Shani, Rahu, Ketu.
 *   - Where the book says "all planets" in three houses, it can only mean the seven: Rahu and Ketu are
 *     always six houses apart. The rule says so.
 */

export const RS_SOURCE = {
  en: 'Ravan Samhita, its chapter on the Yogs of the planets. A modern Hindi compilation, not a classical text. Pages are of the scanned copy.',
  hi: 'रावण संहिता, ग्रहों के योगों वाला अध्याय। यह आधुनिक हिंदी संकलन है, शास्त्रीय ग्रंथ नहीं। पृष्ठ स्कैन की गई प्रति के हैं।',
}

export const RS_NOTE = {
  en: [
    'These Yogs are from Ravan Samhita, a modern compilation. They are shown apart from the classical Yogs above.',
    'Each line is our summary of the book, with its page. A result is what the book says, not a promise.',
    'We left out the book’s lines about lifespan and death.',
  ],
  hi: [
    'ये योग रावण संहिता से हैं, जो एक आधुनिक संकलन है। इन्हें ऊपर के शास्त्रीय योगों से अलग दिखाया गया है।',
    'हर पंक्ति पुस्तक का हमारा सार है, पृष्ठ सहित। फल वही है जो पुस्तक कहती है, कोई वचन नहीं।',
    'आयु और मृत्यु के बारे में पुस्तक की पंक्तियाँ हमने छोड़ दी हैं।',
  ],
}

const LORD = ['mars', 'venus', 'mercury', 'moon', 'sun', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'saturn', 'jupiter']
export const SEVEN = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn']
const NINE = [...SEVEN, 'rahu', 'ketu']
const BEN = ['moon', 'mercury', 'jupiter', 'venus']
const MAL = ['sun', 'mars', 'saturn', 'rahu', 'ketu']
const STRONG = new Set(['exalted', 'moolatrikona', 'own'])
const KENDRA = [1, 4, 7, 10]
const KT = [1, 4, 5, 7, 9, 10]

const NAME = {
  sun: { en: 'Surya', hi: 'सूर्य' }, moon: { en: 'Chandra', hi: 'चंद्र' }, mars: { en: 'Mangal', hi: 'मंगल' },
  mercury: { en: 'Budh', hi: 'बुध' }, jupiter: { en: 'Guru', hi: 'गुरु' }, venus: { en: 'Shukr', hi: 'शुक्र' },
  saturn: { en: 'Shani', hi: 'शनि' }, rahu: { en: 'Rahu', hi: 'राहु' }, ketu: { en: 'Ketu', hi: 'केतु' },
}
const RAASHI = {
  en: ['Mesh', 'Vrish', 'Mithun', 'Kark', 'Simha', 'Kanya', 'Tula', 'Vrishchik', 'Dhanu', 'Makar', 'Kumbh', 'Meen'],
  hi: ['मेष', 'वृष', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन'],
}
const HI_ORD = ['', 'पहले', 'दूसरे', 'तीसरे', 'चौथे', 'पाँचवें', 'छठे', 'सातवें', 'आठवें', 'नौवें', 'दसवें', 'ग्यारहवें', 'बारहवें']
const EN_ORD = (n) => `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}`

/** The chart, read once: houses, signs, lords, aspects. Null when the chart lacks what the checks need. */
export function rsContext(chart) {
  const gs = chart?.grahas
  if (!Array.isArray(gs) || !gs.length || chart.lagna_rasi == null) return null
  const g = Object.fromEntries(gs.map((x) => [x.key, x]))
  if (!NINE.every((k) => g[k] && g[k].bhava >= 1)) return null
  const L = chart.lagna_rasi
  const h = (k) => g[k]?.bhava
  const st = (k) => g[k]?.dignity?.state
  const sign = (k) => g[k]?.rasi
  const lord = (n) => LORD[(L + n - 1) % 12]
  const from = (a, b) => ((b - a + 12) % 12) + 1
  const aspects = (k, house) => {
    if (k === 'rahu' || k === 'ketu') return false
    const d = from(h(k), house)
    return d === 7 || (k === 'mars' && (d === 4 || d === 8)) || (k === 'jupiter' && (d === 5 || d === 9)) || (k === 'saturn' && (d === 3 || d === 10))
  }
  const occ = (house) => gs.filter((x) => x.bhava === house).map((x) => x.key)
  const d9 = (k) => g[k]?.vargas?.D9
  const d9Lord = (k) => (d9(k) == null ? null : LORD[d9(k)])
  const exD9 = (k) => d9(k) != null && g[k]?.dignity?.exaltation?.sign === d9(k)
  const strongD9 = (k) => d9(k) != null && (LORD[d9(k)] === k || exD9(k))
  const lagD9 = chart.lagna_vargas?.D9
  const houseD9 = (k) => (lagD9 == null || d9(k) == null ? null : from(lagD9 + 1, d9(k) + 1))
  const disp = (k) => LORD[sign(k)]
  return { g, L, h, st, sign, lord, from, aspects, occ, d9, d9Lord, exD9, strongD9, houseD9, disp, retro: (k) => !!g[k]?.retrograde }
}

const ok = (met, keys = [], extra = {}) => ({ met: !!met, keys: [...new Set(keys)].filter(Boolean), ...extra })
const linked = (c, a, b) => a !== b && (c.h(a) === c.h(b) || c.aspects(a, c.h(b)) || c.aspects(b, c.h(a)))
const MANGAL_PAIRS = [[1, 10], [5, 9], [3, 4], [2, 7], [2, 11]]

/**
 * The Yogs, in the book's order. `test(c)` returns { met, keys, partial?, extra } or is absent (not checked;
 * `unchecked` says why). `engine` names the classical catalog key when the engine has a Yog of that name.
 */
export const RS_YOGS = [
  { id: 'samajik', p: '866', name: { en: 'Samajik Yog', hi: 'सामाजिक योग' },
    rule: { en: 'The seven planets from Surya to Shani all sit in the 1st, 2nd and 3rd houses.', hi: 'सूर्य से शनि तक सातों ग्रह पहले, दूसरे और तीसरे भाव में हों।' },
    effect: { en: 'The book reads a capable, well-off and widely respected community leader.', hi: 'पुस्तक इसे गुणी, धनी और सम्मानित सामाजिक मुखिया का योग कहती है।' },
    test: (c) => ok(SEVEN.every((k) => [1, 2, 3].includes(c.h(k))), SEVEN) },
  { id: 'karma', p: '866', name: { en: 'Karma Yog', hi: 'कर्म योग' },
    rule: { en: 'The seven planets from Surya to Shani all sit in the 7th, 10th and 11th houses.', hi: 'सूर्य से शनि तक सातों ग्रह सातवें, दसवें और ग्यारहवें भाव में हों।' },
    effect: { en: 'The book reads a humble start and a rise through good work to an able administrator.', hi: 'पुस्तक साधारण आरंभ और अच्छे कर्मों से कुशल प्रशासक बनने की बात कहती है।' },
    test: (c) => ok(SEVEN.every((k) => [7, 10, 11].includes(c.h(k))), SEVEN) },
  { id: 'chap', p: '867', name: { en: 'Chaap Yog', hi: 'चाप योग' },
    rule: { en: 'Dhanu, Tula or Mesh Lagn with matching placements.', hi: 'धनु, तुला या मेष लग्न में समान ग्रह-स्थिति।' },
    unchecked: { en: 'The book does not say which placements must match.', hi: 'पुस्तक नहीं बताती कि कौन-सी स्थिति समान होनी चाहिए।' } },
  { id: 'bhagya', p: '867', name: { en: 'Bhagya Yog', hi: 'भाग्य योग' },
    rule: { en: 'The seven planets from Surya to Shani all sit in the 5th, 7th and 9th houses.', hi: 'सूर्य से शनि तक सातों ग्रह पाँचवें, सातवें और नौवें भाव में हों।' },
    effect: { en: 'The book reads strong fortune and success in what one takes up.', hi: 'पुस्तक इसे बड़े भाग्य और हर काम में सफलता का योग कहती है।' },
    test: (c) => ok(SEVEN.every((k) => [5, 7, 9].includes(c.h(k))), SEVEN) },
  { id: 'dhvaj', p: '867-868', name: { en: 'Dhvaj Yog', hi: 'ध्वज योग' },
    rule: { en: 'Surya, Chandra, Mangal, Budh, Guru and Shukr sit in the Lagn and Shani sits in the 8th.', hi: 'सूर्य, चंद्र, मंगल, बुध, गुरु और शुक्र लग्न में हों और शनि आठवें भाव में।' },
    effect: { en: 'The book reads a hard worker with enough wealth who leads in social work.', hi: 'पुस्तक मेहनती, धन से संपन्न और सामाजिक कामों में अगुआ व्यक्ति बताती है।' },
    test: (c) => ok(SEVEN.filter((k) => k !== 'saturn').every((k) => c.h(k) === 1) && c.h('saturn') === 8, SEVEN) },
  { id: 'raj_fixed', p: '868', name: { en: 'Raj Yog', hi: 'राज योग' }, form: { en: 'fixed places', hi: 'निश्चित स्थान' },
    rule: { en: 'Vrish Lagn with Guru in it, Chandra in Mithun, Mangal in Makar, Shani in Simha, Surya and Budh in Kanya, Shukr in Tula.', hi: 'वृष लग्न में गुरु, मिथुन में चंद्र, मकर में मंगल, सिंह में शनि, कन्या में सूर्य-बुध और तुला में शुक्र।' },
    effect: { en: 'The book reads wealth and authority used for the good of people.', hi: 'पुस्तक धन और लोगों की भलाई करने वाले अधिकार की बात कहती है।' },
    test: (c) => ok(c.L === 1 && c.sign('jupiter') === 1 && c.sign('moon') === 2 && c.sign('mars') === 9 && c.sign('saturn') === 4 && c.sign('sun') === 5 && c.sign('mercury') === 5 && c.sign('venus') === 6, SEVEN) },
  { id: 'raj_three', p: '868', name: { en: 'Raj Yog', hi: 'राज योग' }, form: { en: 'three strong planets', hi: 'तीन बली ग्रह' },
    rule: { en: 'Three planets sit in their own, Mul-Trikon or exaltation sign.', hi: 'तीन ग्रह अपनी, मूल त्रिकोण या उच्च राशि में हों।' },
    effect: { en: 'The book reads standing and comfort like a ruler’s.', hi: 'पुस्तक राजा जैसी प्रतिष्ठा और वैभव की बात कहती है।' },
    test: (c) => { const k = SEVEN.filter((x) => STRONG.has(c.st(x))); return ok(k.length >= 3, k) } },
  { id: 'raj_retro', p: '868', name: { en: 'Raj Yog', hi: 'राज योग' }, form: { en: 'retrograde and debilitated', hi: 'वक्री और नीच' },
    rule: { en: 'A debilitated planet sits retrograde in the 9th, 10th or 11th house.', hi: 'कोई नीच ग्रह वक्री होकर नौवें, दसवें या ग्यारहवें भाव में हो।' },
    effect: { en: 'The book reads an heir to large wealth.', hi: 'पुस्तक बड़ी संपत्ति के वारिस की बात कहती है।' },
    test: (c) => { const k = SEVEN.filter((x) => c.st(x) === 'debilitated' && c.retro(x) && [9, 10, 11].includes(c.h(x))); return ok(k.length, k) } },
  { id: 'raj_moon', p: '868', name: { en: 'Raj Yog', hi: 'राज योग' }, form: { en: 'Chandra alone in a Kendra', hi: 'केंद्र में अकेला चंद्र' },
    rule: { en: 'Chandra sits alone in a Kendra, in its own or exaltation sign.', hi: 'चंद्र अकेला किसी केंद्र में अपनी या उच्च राशि में हो।' },
    effect: { en: 'The book says it outweighs other flaws and brings standing, fame and wealth.', hi: 'पुस्तक कहती है कि यह दूसरे दोषों को दबाकर प्रतिष्ठा, प्रसिद्धि और धन देता है।' },
    test: (c) => ok(KENDRA.includes(c.h('moon')) && STRONG.has(c.st('moon')) && c.occ(c.h('moon')).length === 1, ['moon']) },
  { id: 'raj_d9', p: '869', name: { en: 'Raj Yog', hi: 'राज योग' }, form: { en: 'debilitated, exalted in the Navamsh', hi: 'नीच, नवांश में उच्च' },
    rule: { en: 'A planet debilitated in the birth chart is exalted in the Navamsh.', hi: 'जन्म कुंडली में नीच ग्रह नवांश में उच्च हो।' },
    effect: { en: 'The book reads a share in a Raj Yog.', hi: 'पुस्तक इसे राज योग का भागी कहती है।' },
    test: (c) => { const k = SEVEN.filter((x) => c.st(x) === 'debilitated' && c.exD9(x)); return ok(k.length, k) } },
  { id: 'raj_guru', p: '869', name: { en: 'Raj Yog', hi: 'राज योग' }, form: { en: 'Guru in the Lagn', hi: 'लग्न में गुरु' },
    rule: { en: 'Guru is in the Lagn and Budh in the 4th, 7th or 10th. The 9th lord aspects Guru and the 11th lord aspects Budh.', hi: 'गुरु लग्न में और बुध चौथे, सातवें या दसवें भाव में हो। नौवें भाव का स्वामी गुरु को और ग्यारहवें का स्वामी बुध को देखे।' },
    effect: { en: 'The book reads the enjoyment of a Raj Yog.', hi: 'पुस्तक राज योग के भोग की बात कहती है।' },
    test: (c) => ok(c.h('jupiter') === 1 && [4, 7, 10].includes(c.h('mercury')) && c.aspects(c.lord(9), 1) && c.aspects(c.lord(11), c.h('mercury')), ['jupiter', 'mercury', c.lord(9), c.lord(11)]) },
  { id: 'vidya', p: '869', name: { en: 'Vidya-Kala Vishard Yog', hi: 'विद्या-कला विशारद योग' },
    rule: { en: 'The Navamsh lords of the 2nd, 5th and 11th lords are exalted or in their own signs, with the 9th lord.', hi: 'दूसरे, पाँचवें और ग्यारहवें भाव के स्वामियों के नवांश-स्वामी उच्च या स्वराशि में हों, नौवें भाव के स्वामी के साथ।' },
    unchecked: { en: 'The book does not make clear in which chart these lords are read.', hi: 'पुस्तक स्पष्ट नहीं करती कि ये स्वामी किस कुंडली में देखे जाएँ।' } },
  { id: 'adhyatma', p: '869', name: { en: 'Adhyatma Yog', hi: 'अध्यात्म योग' },
    rule: { en: 'The 3rd lord is a natural benefic, and a benefic sits in or aspects the 3rd house.', hi: 'तीसरे भाव का स्वामी शुभ ग्रह हो और कोई शुभ ग्रह तीसरे भाव में हो या उसे देखे।' },
    effect: { en: 'The book reads a spiritual, kind and learned person who loves good books.', hi: 'पुस्तक आध्यात्मिक, सेवाभावी और साहित्य-प्रेमी विद्वान बताती है।' },
    partialNote: { en: 'Its last condition, on the 3rd lord’s degrees, is not checked here.', hi: 'इसकी अंतिम शर्त, तीसरे भाव के स्वामी के अंशों की, यहाँ नहीं जाँची गई।' },
    test: (c) => { const b = BEN.filter((k) => c.h(k) === 3 || c.aspects(k, 3)); return ok(false, [c.lord(3), ...b], { partial: BEN.includes(c.lord(3)) && b.length > 0 }) } },
  { id: 'prem1', p: '870', name: { en: 'Prem Vivah Yog', hi: 'प्रेम विवाह योग' }, form: { en: 'from Chandra', hi: 'चंद्र से' },
    rule: { en: 'Shukr is 5th or 9th from Chandra, and Guru aspects that house or sits in a trine.', hi: 'शुक्र चंद्र से पाँचवें या नौवें भाव में हो, और गुरु उस भाव को देखे या त्रिकोण में हो।' },
    effect: { en: 'The book reads a love marriage that brings good fortune.', hi: 'पुस्तक प्रेम विवाह और उससे भाग्य खुलने की बात कहती है।' },
    test: (c) => ok([5, 9].includes(c.from(c.h('moon'), c.h('venus'))) && (c.aspects('jupiter', c.h('venus')) || [1, 5, 9].includes(c.h('jupiter'))), ['moon', 'venus', 'jupiter']) },
  { id: 'prem2', p: '870', name: { en: 'Prem Vivah Yog', hi: 'प्रेम विवाह योग' }, form: { en: 'Guru and Shukr', hi: 'गुरु और शुक्र' },
    rule: { en: 'Guru and Shukr sit in a trine or a Kendra from each other.', hi: 'गुरु और शुक्र एक-दूसरे से त्रिकोण या केंद्र में हों।' },
    effect: { en: 'The book calls it a strong sign of a love marriage.', hi: 'पुस्तक इसे प्रेम विवाह का उत्तम योग कहती है।' },
    test: (c) => ok(KT.includes(c.from(c.h('jupiter'), c.h('venus'))), ['jupiter', 'venus']) },
  { id: 'prem3', p: '870', name: { en: 'Prem Vivah Yog', hi: 'प्रेम विवाह योग' }, form: { en: 'Lagn and 7th lords', hi: 'लग्नेश और सप्तमेश' },
    rule: { en: 'The Lagn lord and the 7th lord are joined or aspect each other, and Shukr or Mangal is linked to one of them.', hi: 'लग्नेश और सप्तमेश साथ हों या एक-दूसरे को देखें, और शुक्र या मंगल इनमें से किसी से जुड़ा हो।' },
    effect: { en: 'The book reads a love marriage.', hi: 'पुस्तक प्रेम विवाह की बात कहती है।' },
    test: (c) => { const a = c.lord(1), b = c.lord(7); const x = ['venus', 'mars'].filter((k) => linked(c, k, a) || linked(c, k, b)); return ok(linked(c, a, b) && x.length, [a, b, ...x]) } },
  { id: 'virasat', p: '870', name: { en: 'Virasat-Samriddhi Yog', hi: 'विरासत-समृद्धि योग' },
    rule: { en: 'Shukr, Guru and Shani are in friendly, own or exaltation signs, none in the 6th, 8th or 12th.', hi: 'शुक्र, गुरु और शनि मित्र, अपनी या उच्च राशि में हों, कोई भी छठे, आठवें या बारहवें भाव में न हो।' },
    effect: { en: 'The book reads a high post through the father’s values and learning, and an inheritance.', hi: 'पुस्तक पिता के संस्कार और शिक्षा से ऊँचा पद और विरासत में संपत्ति की बात कहती है।' },
    partialNote: { en: 'Its mutual aspects and the links of the 2nd, 11th, 9th and 10th are too loosely stated to check.', hi: 'इसकी आपसी दृष्टि और दूसरे, ग्यारहवें, नौवें, दसवें भाव का संबंध इतने ढीले कहे गए हैं कि जाँचे नहीं जा सकते।' },
    test: (c) => { const k = ['venus', 'jupiter', 'saturn']; return ok(false, k, { partial: k.every((x) => (STRONG.has(c.st(x)) || c.st(x) === 'friend') && ![6, 8, 12].includes(c.h(x))) }) } },
  { id: 'dhan_mars', p: '871', name: { en: 'Virasat-Samriddhi Yog', hi: 'विरासत-समृद्धि योग' }, form: { en: 'Mangal in the Lagn', hi: 'लग्न में मंगल' },
    rule: { en: 'Mesh or Vrishchik Lagn has Mangal in it, and Chandra and Shukr sit in it too or aspect it.', hi: 'मेष या वृश्चिक लग्न में मंगल हो, और चंद्र व शुक्र भी लग्न में हों या उसे देखें।' },
    effect: { en: 'The book reads very large wealth.', hi: 'पुस्तक अपार धन-संपदा की बात कहती है।' },
    test: (c) => ok([0, 7].includes(c.L) && c.h('mars') === 1 && ['moon', 'venus'].every((k) => c.h(k) === 1 || c.aspects(k, 1)), ['mars', 'moon', 'venus']) },
  { id: 'dhan_budh', p: '871', name: { en: 'Virasat-Samriddhi Yog', hi: 'विरासत-समृद्धि योग' }, form: { en: 'Budh in the Lagn', hi: 'लग्न में बुध' },
    rule: { en: 'Budh sits in its own sign in the Lagn, and Shani and Shukr sit with it or aspect the Lagn.', hi: 'बुध स्वराशि में लग्न में हो, और शनि व शुक्र उसके साथ हों या लग्न को देखें।' },
    effect: { en: 'The book reads no shortage of wealth.', hi: 'पुस्तक धन-संपत्ति में कोई कमी न होने की बात कहती है।' },
    test: (c) => ok(c.h('mercury') === 1 && STRONG.has(c.st('mercury')) && ['saturn', 'venus'].every((k) => c.h(k) === 1 || c.aspects(k, 1)), ['mercury', 'saturn', 'venus']) },
  { id: 'dhan_four', p: '871', name: { en: 'Virasat-Samriddhi Yog', hi: 'विरासत-समृद्धि योग' }, form: { en: 'four benefics', hi: 'चार शुभ ग्रह' },
    rule: { en: 'The four benefics Budh, Chandra, Guru and Shukr all sit in the 3rd, 6th, 8th and 12th.', hi: 'चारों शुभ ग्रह बुध, चंद्र, गुरु और शुक्र तीसरे, छठे, आठवें और बारहवें भाव में हों।' },
    effect: { en: 'The book reads great wealth and good fortune.', hi: 'पुस्तक अपार धन और सौभाग्य की बात कहती है।' },
    test: (c) => ok(BEN.every((k) => [3, 6, 8, 12].includes(c.h(k))), BEN) },
  { id: 'dhan_d9', p: '871', name: { en: 'Virasat-Samriddhi Yog', hi: 'विरासत-समृद्धि योग' }, form: { en: 'in the Navamsh', hi: 'नवांश में' },
    rule: { en: 'Take the lord of the house holding the Lagn lord. In the Navamsh it sits in its own or exaltation sign, in a Kendra, trine or the 11th.', hi: 'लग्नेश जिस भाव में हो, उसका स्वामी नवांश में केंद्र, त्रिकोण या ग्यारहवें भाव में अपनी या उच्च राशि में हो।' },
    effect: { en: 'The book reads wealth earned by one’s own effort.', hi: 'पुस्तक अपने प्रयास से कमाई गई अपार संपदा की बात कहती है।' },
    test: (c) => { const s = c.disp(c.lord(1)); return ok([1, 4, 5, 7, 9, 10, 11].includes(c.houseD9(s)) && c.strongD9(s), [c.lord(1), s]) } },
  { id: 'bsc', p: '871', name: { en: 'Brihaspati-Shukr-Chandra Yog', hi: 'बृहस्पति-शुक्र-चंद्र योग' },
    rule: { en: 'Shukr, Budh, Chandra or Guru rules the 5th or 9th and sits in the 5th or 9th.', hi: 'शुक्र, बुध, चंद्र या गुरु पाँचवें या नौवें भाव का स्वामी होकर पाँचवें या नौवें भाव में हो।' },
    effect: { en: 'The book reads standing, fame and comfort like a ruler’s.', hi: 'पुस्तक राजा जैसी हैसियत, प्रसिद्धि और संपन्नता की बात कहती है।' },
    test: (c) => { const k = BEN.filter((x) => (c.lord(5) === x || c.lord(9) === x) && [5, 9].includes(c.h(x))); return ok(k.length, k) } },
  { id: 'bsc3', p: '871', name: { en: 'Brihaspati-Shukr-Chandra Yog', hi: 'बृहस्पति-शुक्र-चंद्र योग' }, form: { en: 'the 3rd house', hi: 'तीसरा भाव' },
    rule: { en: 'Shukr, Budh, Guru or Chandra rules the 3rd and sits in it.', hi: 'शुक्र, बुध, गुरु या चंद्र तीसरे भाव का स्वामी होकर उसी में हो।' },
    effect: { en: 'The book reads great courage and a commander’s standing.', hi: 'पुस्तक अद्वितीय साहस और सेनापति जैसी हैसियत की बात कहती है।' },
    test: (c) => { const k = BEN.filter((x) => c.lord(3) === x && c.h(x) === 3); return ok(k.length, k) } },
  { id: 'bsc11', p: '871', name: { en: 'Brihaspati-Shukr-Chandra Yog', hi: 'बृहस्पति-शुक्र-चंद्र योग' }, form: { en: 'the 11th house', hi: 'ग्यारहवाँ भाव' },
    rule: { en: 'Shukr, Budh, Guru or Chandra rules the 11th and sits in it.', hi: 'शुक्र, बुध, गुरु या चंद्र ग्यारहवें भाव का स्वामी होकर उसी में हो।' },
    effect: { en: 'The book reads very large wealth.', hi: 'पुस्तक अपार धन-संपदा की बात कहती है।' },
    test: (c) => { const k = BEN.filter((x) => c.lord(11) === x && c.h(x) === 11); return ok(k.length, k) } },
  { id: 'dhanibachpan', p: '871-872', name: { en: 'Dhani Bachpan Yog', hi: 'धनी बचपन योग' },
    rule: { en: 'The 2nd and 10th lords sit together in a Kendra. The lord of the Lagn lord’s Navamsh sign aspects them.', hi: 'दूसरे और दसवें भाव के स्वामी एक साथ केंद्र में हों। लग्नेश की नवांश राशि का स्वामी उन्हें देखे।' },
    effect: { en: 'The book reads great wealth early in life.', hi: 'पुस्तक जीवन के आरंभ में ही अपार धन की बात कहती है।' },
    test: (c) => { const a = c.lord(2), b = c.lord(10), x = c.d9Lord(c.lord(1)); return ok(a !== b && c.h(a) === c.h(b) && KENDRA.includes(c.h(a)) && x && c.aspects(x, c.h(a)), [a, b, x]) } },
  { id: 'nyay', p: '872', name: { en: 'Nyayadhish Yog', hi: 'न्यायाधीश योग' },
    rule: { en: 'A natural benefic sits in the 4th house.', hi: 'चौथे भाव में कोई शुभ ग्रह हो।' },
    effect: { en: 'The book links it with the work of a judge.', hi: 'पुस्तक इसे न्यायाधीश होने से जोड़ती है।' },
    test: (c) => { const k = BEN.filter((x) => c.h(x) === 4); return ok(k.length, k) } },
  { id: 'mangal1', p: '872', name: { en: 'Mangal Yog', hi: 'मंगल योग' },
    rule: { en: 'Mangal in its exaltation, Mul-Trikon or own sign sits with Surya, Chandra or Guru, or 7th from one of them.', hi: 'उच्च, मूल त्रिकोण या अपनी राशि का मंगल सूर्य, चंद्र या गुरु के साथ हो, या इनमें से किसी से सातवें भाव में।' },
    effect: { en: 'The book calls it a strong Raj Yog, a rise from a humble start to wide fame.', hi: 'पुस्तक इसे शक्तिशाली राज योग कहती है, साधारण कुल से विश्व-प्रसिद्धि तक।' },
    test: (c) => { const k = ['sun', 'moon', 'jupiter'].filter((x) => c.h(x) === c.h('mars') || c.from(c.h(x), c.h('mars')) === 7); return ok(STRONG.has(c.st('mars')) && k.length, ['mars', ...k]) } },
  { id: 'mangal2', p: '872', name: { en: 'Mangal Yog', hi: 'मंगल योग' }, form: { en: 'the first four houses', hi: 'पहले चार भाव' },
    rule: { en: 'A benefic sits in the 1st and in the 2nd, a malefic in the 3rd, and a benefic again in the 4th.', hi: 'पहले और दूसरे भाव में शुभ ग्रह, तीसरे में अशुभ ग्रह और चौथे में फिर शुभ ग्रह हो।' },
    effect: { en: 'The book reads a high post and standing like a ruler’s.', hi: 'पुस्तक राजा जैसे ऊँचे पद और हैसियत की बात कहती है।' },
    test: (c) => { const b = (n) => c.occ(n).filter((x) => BEN.includes(x)); const m = c.occ(3).filter((x) => MAL.includes(x)); return ok(b(1).length && b(2).length && m.length && b(4).length, [...b(1), ...b(2), ...m, ...b(4)]) } },
  { id: 'mangal3', p: '872-873', name: { en: 'Mangal Yog', hi: 'मंगल योग' }, form: { en: 'pairs of lords', hi: 'स्वामियों के जोड़े' },
    rule: { en: 'Two house lords sit together, or 5th, 7th or 9th from each other. The pairs are 1st and 10th, 5th and 9th, 3rd and 4th, 2nd and 7th, 2nd and 11th.', hi: 'पहले-दसवें, पाँचवें-नौवें, तीसरे-चौथे, दूसरे-सातवें या दूसरे-ग्यारहवें भाव के स्वामी साथ हों या परस्पर पाँचवें, सातवें या नौवें हों।' },
    effect: { en: 'The book reads a comfortable life with vehicles, houses and land.', hi: 'पुस्तक सुखी जीवन और वाहन, भवन व भूमि की बात कहती है।' },
    test: (c) => { const hit = MANGAL_PAIRS.map(([x, y]) => [c.lord(x), c.lord(y)]).filter(([a, b]) => a !== b && [1, 5, 7, 9].includes(c.from(c.h(a), c.h(b)))); return ok(hit.length, hit.flat()) } },
  { id: 'raj_budh', p: '873', name: { en: 'Rajnitik Safalta Yog', hi: 'राजनीतिक सफलता योग' },
    rule: { en: 'Budh sits in a Kendra or a trine and the 9th lord aspects it.', hi: 'बुध केंद्र या त्रिकोण में हो और नौवें भाव का स्वामी उसे देखे।' },
    effect: { en: 'The book reads an influential political leader.', hi: 'पुस्तक प्रभावशाली राजनेता की बात कहती है।' },
    test: (c) => ok(KT.includes(c.h('mercury')) && c.aspects(c.lord(9), c.h('mercury')), ['mercury', c.lord(9)]) },
  { id: 'raj_shani', p: '873', name: { en: 'Rajnitik Safalta Yog', hi: 'राजनीतिक सफलता योग' }, form: { en: 'Shani in Kumbh', hi: 'कुंभ में शनि' },
    rule: { en: 'Shani sits in Kumbh and four planets sit in their exaltation signs.', hi: 'शनि कुंभ राशि में हो और चार ग्रह अपनी उच्च राशि में हों।' },
    effect: { en: 'The book reads a world leader.', hi: 'पुस्तक विश्व नेता की बात कहती है।' },
    test: (c) => { const k = SEVEN.filter((x) => c.st(x) === 'exalted'); return ok(c.sign('saturn') === 10 && k.length >= 4, ['saturn', ...k]) } },
  { id: 'raj_surya', p: '873', name: { en: 'Rajnitik Safalta Yog', hi: 'राजनीतिक सफलता योग' }, form: { en: 'Surya in Mesh or Simha', hi: 'मेष या सिंह में सूर्य' },
    rule: { en: 'Surya is in Mesh or Simha. Guru, Shukr and Budh sit in their own signs, 3rd, 6th or 8th from Chandra.', hi: 'सूर्य मेष या सिंह में हो। गुरु, शुक्र और बुध अपनी राशियों में चंद्र से तीसरे, छठे या आठवें भाव में हों।' },
    effect: { en: 'The book reads a well-loved leader and ruler.', hi: 'पुस्तक लोकप्रिय राजनेता और शासक की बात कहती है।' },
    test: (c) => { const k = ['jupiter', 'venus', 'mercury']; return ok([0, 4].includes(c.sign('sun')) && k.every((x) => ['own', 'moolatrikona'].includes(c.st(x)) && [3, 6, 8].includes(c.from(c.h('moon'), c.h(x)))), ['sun', 'moon', ...k]) } },
  { id: 'raj_kendra', p: '873', name: { en: 'Rajnitik Safalta Yog', hi: 'राजनीतिक सफलता योग' }, form: { en: 'benefics in Kendras', hi: 'केंद्र में शुभ ग्रह' },
    rule: { en: 'Budh, Chandra, Guru and Shukr sit in Kendras, and Surya, Mangal and Shani in the 3rd, 6th and 11th.', hi: 'बुध, चंद्र, गुरु और शुक्र केंद्र में हों, और सूर्य, मंगल व शनि तीसरे, छठे और ग्यारहवें भाव में।' },
    effect: { en: 'The book reads a rise to the top even from a poor home.', hi: 'पुस्तक गरीब घर में जन्म लेकर भी राजा बनने की बात कहती है।' },
    test: (c) => ok(BEN.every((k) => KENDRA.includes(c.h(k))) && ['sun', 'mars', 'saturn'].every((k) => [3, 6, 11].includes(c.h(k))), SEVEN) },
  { id: 'raj_mantri', p: '873', name: { en: 'Rajnitik Safalta Yog', hi: 'राजनीतिक सफलता योग' }, form: { en: 'advisor', hi: 'सलाहकार' },
    rule: { en: 'The Lagn lord and the 5th lord both aspect the sign where Budh sits.', hi: 'लग्नेश और पाँचवें भाव का स्वामी दोनों उस राशि को देखें जहाँ बुध है।' },
    effect: { en: 'The book reads an advisor or minister to those in power.', hi: 'पुस्तक शासक के सलाहकार या मंत्री की बात कहती है।' },
    test: (c) => ok(c.aspects(c.lord(1), c.h('mercury')) && c.aspects(c.lord(5), c.h('mercury')), ['mercury', c.lord(1), c.lord(5)]) },
  { id: 'raj_strong', p: '873', name: { en: 'Rajnitik Safalta Yog', hi: 'राजनीतिक सफलता योग' }, form: { en: 'strong Mangal and Guru', hi: 'बली मंगल और गुरु' },
    rule: { en: 'Mangal, the 3rd lord, the Lagn lord and Guru are strong, aspected by the 4th and 10th lords.', hi: 'मंगल, तीसरे भाव का स्वामी, लग्नेश और गुरु मजबूत हों, और चौथे-दसवें भाव के स्वामी उन्हें देखें।' },
    unchecked: { en: 'The book does not say what makes them strong.', hi: 'पुस्तक नहीं बताती कि मजबूत होने का माप क्या है।' } },
  { id: 'ck_venus', p: '873', name: { en: 'Chandra-Ketu Yog', hi: 'चंद्र-केतु योग' }, form: { en: 'Chandra with Shukr', hi: 'शुक्र के साथ चंद्र' },
    rule: { en: 'Chandra sits with Shukr.', hi: 'चंद्र शुक्र के साथ हो।' },
    effect: { en: 'The book reads ambition and a taste for fine living.', hi: 'पुस्तक महत्वाकांक्षा और राजसी आदतों की बात कहती है।' },
    test: (c) => ok(c.h('moon') === c.h('venus'), ['moon', 'venus']) },
  { id: 'ck_budh', p: '873', name: { en: 'Chandra-Ketu Yog', hi: 'चंद्र-केतु योग' }, form: { en: 'Chandra with Budh', hi: 'बुध के साथ चंद्र' },
    rule: { en: 'Chandra sits with Budh.', hi: 'चंद्र बुध के साथ हो।' },
    effect: { en: 'The book reads a bright and well-known scholar.', hi: 'पुस्तक मेधावी और प्रसिद्ध विद्वान की बात कहती है।' },
    test: (c) => ok(c.h('moon') === c.h('mercury'), ['moon', 'mercury']) },
  { id: 'ck_shani', p: '873', name: { en: 'Chandra-Ketu Yog', hi: 'चंद्र-केतु योग' }, form: { en: 'Chandra with Shani', hi: 'शनि के साथ चंद्र' },
    rule: { en: 'Chandra sits with Shani.', hi: 'चंद्र शनि के साथ हो।' },
    effect: { en: 'The book reads a detached nature that turns away from worldly things.', hi: 'पुस्तक वैराग्य वाले स्वभाव की बात कहती है।' },
    test: (c) => ok(c.h('moon') === c.h('saturn'), ['moon', 'saturn']) },
  { id: 'ck_rahu', p: '873', care: true, name: { en: 'Chandra-Ketu Yog', hi: 'चंद्र-केतु योग' }, form: { en: 'Chandra with Rahu', hi: 'राहु के साथ चंद्र' },
    rule: { en: 'Chandra sits with Rahu.', hi: 'चंद्र राहु के साथ हो।' },
    effect: { en: 'The book reads a restless streak that pushes against rules. Read it as a caution.', hi: 'पुस्तक बेचैन और नियम तोड़ने वाले स्वभाव की बात कहती है। इसे सावधानी समझें।' },
    test: (c) => ok(c.h('moon') === c.h('rahu'), ['moon', 'rahu']) },
  { id: 'hans', p: '874', engine: 'Hamsa', name: { en: 'Hans Yog', hi: 'हंस योग' },
    rule: { en: 'Guru sits in a Kendra in Meen, Dhanu or Kark.', hi: 'गुरु मीन, धनु या कर्क राशि में किसी केंद्र में हो।' },
    effect: { en: 'The book reads a learned, wealthy, gentle and generous person honoured by those in power.', hi: 'पुस्तक गुणवान, धनवान, मृदुभाषी, उदार और शासन से सम्मानित व्यक्ति बताती है।' },
    test: (c) => ok(KENDRA.includes(c.h('jupiter')) && [11, 8, 3].includes(c.sign('jupiter')), ['jupiter']) },
  { id: 'shush', p: '874-875', engine: 'Sasa', name: { en: 'Shush Yog', hi: 'शश योग' },
    rule: { en: 'Shani sits in a Kendra in Makar, Kumbh or Tula.', hi: 'शनि मकर, कुंभ या तुला राशि में किसी केंद्र में हो।' },
    effect: { en: 'The book reads a leader at some level, close to the land and devoted to the mother.', hi: 'पुस्तक किसी स्तर के शासक, भूमि से जुड़े और माता के भक्त व्यक्ति की बात कहती है।' },
    test: (c) => ok(KENDRA.includes(c.h('saturn')) && [9, 10, 6].includes(c.sign('saturn')), ['saturn']) },
  { id: 'budhaditya', p: '875', engine: 'Budh-Aditya Yoga', name: { en: 'Budhaditya Yog', hi: 'बुधादित्य योग' },
    rule: { en: 'Surya and Budh sit together in one sign. The book counts it as working best when they are 6 to 10 degrees apart.', hi: 'सूर्य और बुध एक ही राशि में हों। पुस्तक इसे तब प्रभावी मानती है जब दोनों में 6 से 10 अंश का अंतर हो।' },
    effect: { en: 'The book reads a very able, well-known person who lives in comfort.', hi: 'पुस्तक अति बुद्धिमान, कार्यकुशल और सुखी व्यक्ति बताती है।' },
    test: (c) => {
      const d = Math.abs((c.g.sun.longitude ?? 0) - (c.g.mercury.longitude ?? 0)) % 360
      const gap = Math.min(d, 360 - d)
      const met = c.sign('sun') === c.sign('mercury')
      return ok(met, ['sun', 'mercury'], met ? { extra: {
        en: `They are ${gap.toFixed(1)} degrees apart, ${gap >= 6 && gap <= 10 ? 'inside' : 'outside'} the book’s 6 to 10 degrees.`,
        hi: `दोनों में ${gap.toFixed(1)} अंश का अंतर है, जो पुस्तक के 6 से 10 अंश ${gap >= 6 && gap <= 10 ? 'के भीतर' : 'से बाहर'} है।` } } : {})
    } },
  { id: 'gajkesari', p: '875-876', engine: 'Gajakesari Yoga', name: { en: 'Gaj-Kesari Yog', hi: 'गज-केसरी योग' },
    rule: { en: 'Guru sits in a Kendra from Chandra.', hi: 'गुरु चंद्र से केंद्र में हो।' },
    effect: { en: 'The book reads a humble, generous person who may found or govern towns.', hi: 'पुस्तक विनम्र, उदार और नगर बसाने या उन पर शासन करने वाले व्यक्ति की बात कहती है।' },
    test: (c) => ok(KENDRA.includes(c.from(c.h('moon'), c.h('jupiter'))), ['moon', 'jupiter']) },
  { id: 'anapha', p: '876', engine: 'Anapha Yoga', name: { en: 'Anapha Yog', hi: 'अनफा योग' },
    rule: { en: 'Any planet other than Surya sits 12th from Chandra.', hi: 'सूर्य को छोड़कर कोई ग्रह चंद्र से बारहवें भाव में हो।' },
    effect: { en: 'The book reads good health, a fine build and good manners, with simpler living later.', hi: 'पुस्तक स्वस्थ, सुगठित, विनम्र और व्यवहार-कुशल व्यक्ति बताती है, जो बाद में सादा जीवन अपनाता है।' },
    test: (c) => { const k = NINE.filter((x) => x !== 'sun' && x !== 'moon' && c.from(c.h('moon'), c.h(x)) === 12); return ok(k.length, ['moon', ...k]) } },
  { id: 'vasi', p: '876', name: { en: 'Vasi Yog', hi: 'वसि योग' },
    rule: { en: 'Any planet other than Chandra sits 12th from Surya.', hi: 'चंद्र को छोड़कर कोई ग्रह सूर्य से बारहवें भाव में हो।' },
    effect: { en: 'The book reads a happy, well-off and generous person liked by leaders.', hi: 'पुस्तक सुखी, संपन्न, उदार और राजनेताओं में प्रिय व्यक्ति बताती है।' },
    test: (c) => { const k = NINE.filter((x) => x !== 'sun' && x !== 'moon' && c.from(c.h('sun'), c.h(x)) === 12); return ok(k.length, ['sun', ...k]) } },
  { id: 'chm', p: '876', engine: 'Chandra-Mangal Yoga', name: { en: 'Chandra-Mangal Yog', hi: 'चंद्र-मंगल योग' },
    rule: { en: 'Chandra and Mangal sit together, or in a Kendra or trine from each other.', hi: 'चंद्र और मंगल एक भाव में हों, या एक-दूसरे से केंद्र या त्रिकोण में।' },
    effect: { en: 'The book calls it a high Raj Yog that makes the finances firm.', hi: 'पुस्तक इसे उच्च श्रेणी का राज योग कहती है, जो आर्थिक आधार मजबूत करता है।' },
    test: (c) => ok(KT.includes(c.from(c.h('moon'), c.h('mars'))), ['moon', 'mars']) },
  { id: 'chm_father', p: '877', care: true, name: { en: 'Chandra-Mangal Yog', hi: 'चंद्र-मंगल योग' }, form: { en: 'in the Lagn or 9th', hi: 'लग्न या नौवें में' },
    rule: { en: 'Chandra and Mangal sit together in the Lagn or the 9th.', hi: 'चंद्र और मंगल साथ-साथ लग्न या नौवें भाव में हों।' },
    effect: { en: 'The book reads friction with the father and his family. Read it as a caution.', hi: 'पुस्तक पिता और पिता के परिवार से अनबन की बात कहती है। इसे सावधानी समझें।' },
    test: (c) => ok(c.h('moon') === c.h('mars') && [1, 9].includes(c.h('moon')), ['moon', 'mars']) },
  { id: 'chm_mother', p: '877', care: true, name: { en: 'Chandra-Mangal Yog', hi: 'चंद्र-मंगल योग' }, form: { en: 'in the 4th or 5th', hi: 'चौथे या पाँचवें में' },
    rule: { en: 'Chandra and Mangal sit together in the 4th or the 5th.', hi: 'चंद्र और मंगल साथ-साथ चौथे या पाँचवें भाव में हों।' },
    effect: { en: 'The book reads friction with the mother and her family. Read it as a caution.', hi: 'पुस्तक माता और माता के परिवार से अनबन की बात कहती है। इसे सावधानी समझें।' },
    test: (c) => ok(c.h('moon') === c.h('mars') && [4, 5].includes(c.h('moon')), ['moon', 'mars']) },
  { id: 'simhasan', p: '877', name: { en: 'Simhasan Yog', hi: 'सिंहासन योग' },
    rule: { en: 'The 4th lord sits in the 10th and the 10th lord sits in the 4th.', hi: 'चौथे भाव का स्वामी दसवें में और दसवें का स्वामी चौथे भाव में हो।' },
    effect: { en: 'The book calls it rare and strong, able to bring a seat of power.', hi: 'पुस्तक इसे अति दुर्लभ और प्रभावशाली कहती है, जो राजगद्दी दिला सकता है।' },
    test: (c) => ok(c.h(c.lord(4)) === 10 && c.h(c.lord(10)) === 4, [c.lord(4), c.lord(10)]) },
  { id: 'simhasan2', p: '878', name: { en: 'Simhasan Yog', hi: 'सिंहासन योग' }, form: { en: '4th and 11th lords', hi: 'चौथे और ग्यारहवें के स्वामी' },
    rule: { en: 'The 4th lord sits in the 11th and the 11th lord sits in the 4th.', hi: 'चौथे भाव का स्वामी ग्यारहवें में और ग्यारहवें का स्वामी चौथे भाव में हो।' },
    effect: { en: 'The book reads a master of the arts.', hi: 'पुस्तक कला-शिरोमणि की बात कहती है।' },
    test: (c) => ok(c.lord(4) !== c.lord(11) && c.h(c.lord(4)) === 11 && c.h(c.lord(11)) === 4, [c.lord(4), c.lord(11)]) },
  { id: 'simhasan3', p: '878', name: { en: 'Simhasan Yog', hi: 'सिंहासन योग' }, form: { en: '4th lord strong in the 11th', hi: 'ग्यारहवें में बली चतुर्थेश' },
    rule: { en: 'The 4th lord sits in the 11th in its own or exaltation sign.', hi: 'चौथे भाव का स्वामी ग्यारहवें भाव में अपनी या उच्च राशि में हो।' },
    effect: { en: 'The book reads fame in literature, culture or social service.', hi: 'पुस्तक साहित्य, संस्कृति या समाज सेवा में प्रसिद्धि की बात कहती है।' },
    test: (c) => ok(c.h(c.lord(4)) === 11 && STRONG.has(c.st(c.lord(4))), [c.lord(4)]) },
  { id: 'anshavatar', p: '878', name: { en: 'Anshavatar Yog', hi: 'अंशावतार योग' },
    rule: { en: 'The Lagn is a movable sign, Shani sits exalted in a Kendra, and Guru and Shukr sit in Kendras too.', hi: 'लग्न चर राशि हो, शनि उच्च का होकर केंद्र में हो, और गुरु व शुक्र भी केंद्र में हों।' },
    effect: { en: 'The book reads lasting fame, learning in many subjects and a grasp of philosophy.', hi: 'पुस्तक अमर ख्याति, कई विषयों के ज्ञान और दर्शनशास्त्र की समझ की बात कहती है।' },
    test: (c) => ok([0, 3, 6, 9].includes(c.L) && c.sign('saturn') === 6 && ['saturn', 'jupiter', 'venus'].every((k) => KENDRA.includes(c.h(k))), ['saturn', 'jupiter', 'venus']) },
  { id: 'hari', p: '878-879', name: { en: 'Hari Yog', hi: 'हरि योग' },
    rule: { en: 'The 9th and 10th lords sit together in the 2nd, with the lord of the 9th lord’s Navamsh sign.', hi: 'नौवें और दसवें भाव के स्वामी साथ-साथ दूसरे भाव में हों, नवमेश की नवांश राशि के स्वामी के साथ।' },
    effect: { en: 'The book reads devotion, honour from those in power, skill in debate and wealth from many countries.', hi: 'पुस्तक भक्ति, शासन से सम्मान, शास्त्रार्थ में कुशलता और कई देशों से धन की बात कहती है।' },
    test: (c) => { const x = c.d9Lord(c.lord(9)); return ok(c.h(c.lord(9)) === 2 && c.h(c.lord(10)) === 2 && x && c.h(x) === 2, [c.lord(9), c.lord(10), x]) } },
  { id: 'har', p: '879', name: { en: 'Har Yog', hi: 'हर योग' },
    rule: { en: 'The 5th lord sits in the 9th, the 9th lord in the 10th and the 10th lord in the 5th.', hi: 'पाँचवें भाव का स्वामी नौवें में, नौवें का दसवें में और दसवें का स्वामी पाँचवें भाव में हो।' },
    effect: { en: 'The book reads a leader who wins, and a large business built from small beginnings.', hi: 'पुस्तक विजयी नेतृत्व और छोटे आरंभ से बड़ा व्यापार खड़ा करने की बात कहती है।' },
    test: (c) => ok(c.h(c.lord(5)) === 9 && c.h(c.lord(9)) === 10 && c.h(c.lord(10)) === 5, [c.lord(5), c.lord(9), c.lord(10)]) },
  { id: 'chandika', p: '880', name: { en: 'Chandika Yog', hi: 'चंडिका योग' },
    rule: { en: 'A fixed sign rises and the 6th lord aspects the Lagn. The Navamsh lords of the 6th and 9th lords sit with Surya.', hi: 'स्थिर राशि का लग्न हो और छठे भाव का स्वामी लग्न को देखे। छठे और नौवें भाव के स्वामियों के नवांश-स्वामी सूर्य के साथ हों।' },
    effect: { en: 'The book reads a bold, devout and wealthy person who rises to a minister’s rank.', hi: 'पुस्तक साहसी, धर्मनिष्ठ, धनी और मंत्री के समान पद पाने वाले व्यक्ति की बात कहती है।' },
    test: (c) => { const a = c.d9Lord(c.lord(6)), b = c.d9Lord(c.lord(9)); return ok([1, 4, 7, 10].includes(c.L) && c.aspects(c.lord(6), 1) && a && b && c.h(a) === c.h('sun') && c.h(b) === c.h('sun'), [c.lord(6), a, b, 'sun']) } },
  { id: 'saraswati', p: '880', name: { en: 'Saraswati Yog', hi: 'सरस्वती योग' },
    rule: { en: 'Guru with Budh or Shukr sits in the 2nd, 4th and 5th, or the 7th, 9th and 10th, or the 9th, 10th and 11th. Guru is in an own, friendly or exaltation sign.', hi: 'गुरु, बुध या शुक्र के साथ, दूसरे-चौथे-पाँचवें, या सातवें-नौवें-दसवें, या नौवें-दसवें-ग्यारहवें भावों में हो। गुरु अपनी, मित्र या उच्च राशि में हो।' },
    effect: { en: 'The book reads deep learning, skill in many arts and fame through writing.', hi: 'पुस्तक गहरे ज्ञान, कई कलाओं में निपुणता और लेखन से प्रसिद्धि की बात कहती है।' },
    test: (c) => {
      const set = [[2, 4, 5], [7, 9, 10], [9, 10, 11]].find((s) => s.includes(c.h('jupiter')) && ['mercury', 'venus'].some((k) => s.includes(c.h(k))))
      const good = STRONG.has(c.st('jupiter')) || c.st('jupiter') === 'friend'
      return ok(set && good, set ? ['jupiter', ...['mercury', 'venus'].filter((k) => set.includes(c.h(k)))] : ['jupiter'])
    } },
  { id: 'saraswati2', p: '881', name: { en: 'Saraswati Yog', hi: 'सरस्वती योग' }, form: { en: 'Budh with the 5th and 2nd lords', hi: 'पंचमेश और धनेश के साथ बुध' },
    rule: { en: 'Budh, the 5th lord and the 2nd lord sit together in the 9th, 10th or 11th.', hi: 'बुध, पाँचवें भाव का स्वामी और दूसरे भाव का स्वामी साथ-साथ नौवें, दसवें या ग्यारहवें भाव में हों।' },
    effect: { en: 'The book reads a scholar of many languages and subjects.', hi: 'पुस्तक कई भाषाओं और विषयों के ज्ञाता, उच्च कोटि के विद्वान की बात कहती है।' },
    test: (c) => ok([9, 10, 11].includes(c.h('mercury')) && c.h(c.lord(5)) === c.h('mercury') && c.h(c.lord(2)) === c.h('mercury'), ['mercury', c.lord(5), c.lord(2)]) },
  { id: 'girgit', p: '881', name: { en: 'Girgit Yog', hi: 'गिरगिट योग' },
    rule: { en: 'Shani as the 4th lord sits with Mandi and Rahu, aspected only by malefics.', hi: 'चौथे भाव का स्वामी शनि मांदी और राहु के साथ हो, और उस पर केवल अशुभ ग्रहों की दृष्टि हो।' },
    unchecked: { en: 'It needs Mandi, which this site does not compute.', hi: 'इसके लिए मांदी चाहिए, जो यह साइट नहीं निकालती।' } },
  { id: 'vriddha', p: '881', name: { en: 'Vriddhavastha Samriddhi Yog', hi: 'वृद्धावस्था समृद्धि योग' },
    rule: { en: 'The Lagn lord and the 2nd lord sit with a benefic. The lord of that sign sits strong in the Lagn.', hi: 'लग्नेश और धनेश किसी शुभ ग्रह के साथ हों। उस राशि का स्वामी लग्न में बली होकर बैठा हो।' },
    effect: { en: 'The book reads sudden, large wealth late in life.', hi: 'पुस्तक जीवन के अंतिम भाग में अचानक बड़े धन की बात कहती है।' },
    test: (c) => {
      const a = c.lord(1), b = c.lord(2), s = c.disp(a)
      const ben = BEN.filter((k) => k !== a && k !== b && c.h(k) === c.h(a))
      return ok(c.h(a) === c.h(b) && ben.length && c.h(s) === 1 && STRONG.has(c.st(s)), [a, b, ...ben, s])
    } },
  { id: 'vriddha2', p: '881', name: { en: 'Vriddhavastha Samriddhi Yog', hi: 'वृद्धावस्था समृद्धि योग' }, form: { en: 'exchange', hi: 'परिवर्तन' },
    rule: { en: 'The Lagn lord sits in the 2nd and the 2nd lord sits in the Lagn.', hi: 'लग्नेश धन भाव में और धनेश लग्न में हो।' },
    effect: { en: 'The book reads wealth that comes with little effort.', hi: 'पुस्तक बिना अधिक प्रयास के धन मिलने की बात कहती है।' },
    test: (c) => ok(c.lord(1) !== c.lord(2) && c.h(c.lord(1)) === 2 && c.h(c.lord(2)) === 1, [c.lord(1), c.lord(2)]) },
  { id: 'videsh', p: '882', name: { en: 'Videsh Yatra Yog', hi: 'विदेश यात्रा योग' },
    rule: { en: 'The book names the Dasha of certain planets, by their place, as times of travel abroad.', hi: 'पुस्तक कुछ ग्रहों की दशा को, उनकी स्थिति के अनुसार, विदेश यात्रा का समय बताती है।' },
    effect: { en: 'The book links travel abroad with the Dasha of the planets listed.', hi: 'पुस्तक सूची के ग्रहों की दशा को विदेश यात्रा से जोड़ती है।' },
    test: (c) => {
      const k = []
      if (c.st('mercury') === 'debilitated') k.push('mercury')
      if (c.st('jupiter') === 'exalted' || [1, 12].includes(c.h('jupiter'))) k.push('jupiter')
      if (c.h('venus') === 7 || c.occ(c.h('venus')).some((x) => MAL.includes(x))) k.push('venus')
      if (c.h('saturn') === 12 || c.exD9('saturn')) k.push('saturn')
      if ([3, 7, 9, 11].includes(c.h('rahu'))) k.push('rahu')
      for (const x of ['sun', 'moon', 'mars']) if (c.st(x) === 'exalted') k.push(x)
      if (c.h('mars') === c.h('sun')) k.push('mars')
      return ok(k.length, k)
    } },
  { id: 'ruchak', p: '882-883', engine: 'Ruchaka', name: { en: 'Ruchak Yog', hi: 'रुचक योग' },
    rule: { en: 'Mangal sits in a Kendra in its own, Mul-Trikon or exaltation sign.', hi: 'मंगल किसी केंद्र में अपनी, मूल त्रिकोण या उच्च राशि में हो।' },
    effect: { en: 'The book reads a brave, energetic, prosperous and victorious person.', hi: 'पुस्तक उत्साही, साहसी, संपन्न और विजेता व्यक्ति बताती है।' },
    test: (c) => ok(KENDRA.includes(c.h('mars')) && STRONG.has(c.st('mars')), ['mars']) },
  { id: 'bhadra', p: '883', engine: 'Bhadra', name: { en: 'Bhadra Yog', hi: 'भद्र योग' },
    rule: { en: 'Budh sits in a Kendra in its own, Mul-Trikon or exaltation sign.', hi: 'बुध किसी केंद्र में अपनी, मूल त्रिकोण या उच्च राशि में हो।' },
    effect: { en: 'The book counts it as the second of the five great-person Yogs.', hi: 'पुस्तक इसे पंच महापुरुष योगों में दूसरा गिनती है।' },
    test: (c) => ok(KENDRA.includes(c.h('mercury')) && STRONG.has(c.st('mercury')), ['mercury']) },
  { id: 'malavya', p: '883-884', engine: 'Malavya', name: { en: 'Malavya Yog', hi: 'मालव्य योग' },
    rule: { en: 'Shukr sits in a Kendra in Vrish, Tula or Meen.', hi: 'शुक्र किसी केंद्र में वृष, तुला या मीन राशि में हो।' },
    effect: { en: 'The book’s examples read charm and a comfortable life.', hi: 'पुस्तक के उदाहरण आकर्षण और सुख-सुविधा की बात कहते हैं।' },
    test: (c) => ok(KENDRA.includes(c.h('venus')) && [1, 6, 11].includes(c.sign('venus')), ['venus']) },
  { id: 'mahabhagya', p: '885', name: { en: 'Mahabhagya Yog', hi: 'महाभाग्य योग' },
    rule: { en: 'For a man, a day birth with Lagn, Surya and Chandra in odd signs. For a woman, a night birth with all three in even signs.', hi: 'पुरुष का दिन में जन्म और लग्न, सूर्य, चंद्र विषम राशियों में, या स्त्री का रात में जन्म और ये सम राशियों में।' },
    unchecked: { en: 'It depends on the person’s sex, which this site does not ask.', hi: 'यह व्यक्ति के लिंग पर निर्भर है, जो यह साइट नहीं पूछती।' } },
  { id: 'dhardhara', p: '886', name: { en: 'Dhardhara Yog', hi: 'धरधरा योग' },
    rule: { en: 'Planets other than Surya sit both 12th and 2nd from Chandra.', hi: 'सूर्य को छोड़कर ग्रह चंद्र से बारहवें और दूसरे, दोनों भावों में हों।' },
    effect: { en: 'The book reads land, vehicles and wealth, and no shortage of daily needs.', hi: 'पुस्तक भूमि, वाहन, धन और जीवन की वस्तुओं की कोई कमी न होने की बात कहती है।' },
    test: (c) => {
      const at = (d) => NINE.filter((x) => x !== 'sun' && x !== 'moon' && c.from(c.h('moon'), c.h(x)) === d)
      return ok(at(12).length && at(2).length, ['moon', ...at(12), ...at(2)])
    } },
  { id: 'kamadrum', p: '886', care: true, engine: 'Kemadruma Yoga', name: { en: 'Kamadrum Yog', hi: 'कामद्रुम योग' },
    rule: { en: 'No planet other than Surya sits 2nd or 12th from Chandra.', hi: 'सूर्य को छोड़कर कोई ग्रह चंद्र से दूसरे या बारहवें भाव में न हो।' },
    effect: { en: 'The book reads a strain on money. Read it as a caution.', hi: 'पुस्तक धन की तंगी की बात कहती है। इसे सावधानी समझें।' },
    test: (c) => ok(!NINE.some((x) => x !== 'sun' && x !== 'moon' && [2, 12].includes(c.from(c.h('moon'), c.h(x)))), ['moon']) },
  { id: 'lakshmi', p: '886', engine: 'Lakshmi Yoga', name: { en: 'Lakshmi Yog', hi: 'लक्ष्मी योग' },
    rule: { en: 'The 9th lord sits in its own, Mul-Trikon or exaltation sign in a Kendra or trine.', hi: 'नौवें भाव का स्वामी अपनी, मूल त्रिकोण या उच्च राशि में केंद्र या त्रिकोण में हो।' },
    effect: { en: 'The book reads wealth, good character, learning and success as an administrator.', hi: 'पुस्तक धन, सज्जनता, विद्वत्ता और सफल प्रशासक होने की बात कहती है।' },
    partialNote: { en: 'The strength of the Lagn and its link with the 9th are not checked here.', hi: 'लग्न का बल और उसका नौवें भाव से संबंध यहाँ नहीं जाँचा गया।' },
    test: (c) => ok(false, [c.lord(9)], { partial: STRONG.has(c.st(c.lord(9))) && KT.includes(c.h(c.lord(9))) }) },
  { id: 'lakshmi2', p: '886', name: { en: 'Lakshmi Yog', hi: 'लक्ष्मी योग' }, form: { en: '9th lord and Shukr', hi: 'नवमेश और शुक्र' },
    rule: { en: 'The 9th lord and Shukr sit in their own, Mul-Trikon or exaltation signs, in Kendras from each other.', hi: 'नौवें भाव का स्वामी और शुक्र अपनी, मूल त्रिकोण या उच्च राशि में हों और एक-दूसरे से केंद्र में।' },
    effect: { en: 'The book reads wealth, good character, learning and success as an administrator.', hi: 'पुस्तक धन, सज्जनता, विद्वत्ता और सफल प्रशासक होने की बात कहती है।' },
    test: (c) => ok(STRONG.has(c.st(c.lord(9))) && STRONG.has(c.st('venus')) && KENDRA.includes(c.from(c.h(c.lord(9)), c.h('venus'))), [c.lord(9), 'venus']) },
  { id: 'sunapha', p: '887', engine: 'Sunapha Yoga', name: { en: 'Sunapha Yog', hi: 'सुनफा योग' },
    rule: { en: 'Any planet other than Surya sits 2nd from Chandra.', hi: 'सूर्य को छोड़कर कोई ग्रह चंद्र से दूसरे भाव में हो।' },
    effect: { en: 'The book reads wealth earned by one’s own work, and a leading role in one’s community.', hi: 'पुस्तक अपने परिश्रम से धन और समाज में प्रमुख स्थान की बात कहती है।' },
    test: (c) => { const k = NINE.filter((x) => x !== 'sun' && x !== 'moon' && c.from(c.h('moon'), c.h(x)) === 2); return ok(k.length, ['moon', ...k]) } },
  { id: 'panchanan', p: '887-888', engine: 'Paasa', name: { en: 'Panchanan Yog', hi: 'पंचानन योग' },
    rule: { en: 'All nine planets sit in exactly five houses.', hi: 'सभी नौ ग्रह ठीक पाँच भावों में हों।' },
    effect: { en: 'The book reads a prosperous person with helpers, vehicles and houses.', hi: 'पुस्तक नौकर-चाकर, वाहन और भवनों वाले संपन्न व्यक्ति की बात कहती है।' },
    test: (c) => ok(new Set(NINE.map((k) => c.h(k))).size === 5, NINE) },
  { id: 'parijat', p: '888', name: { en: 'Parijat Yog', hi: 'पारिजात योग' },
    rule: { en: 'The lord of the sign holding the Lagn lord sits in a Kendra or trine, in its own or exaltation sign.', hi: 'लग्नेश जिस राशि में हो, उसका स्वामी केंद्र या त्रिकोण में अपनी या उच्च राशि में हो।' },
    effect: { en: 'The book reads a comfortable middle and later life, and many vehicles and houses.', hi: 'पुस्तक जीवन के मध्य और अंतिम भाग में सुख, और कई वाहन व भवनों की बात कहती है।' },
    test: (c) => { const s = c.disp(c.lord(1)); return ok(KT.includes(c.h(s)) && STRONG.has(c.st(s)), [c.lord(1), s]) } },
  { id: 'parijat2', p: '888', name: { en: 'Parijat Yog', hi: 'पारिजात योग' }, form: { en: 'through the Navamsh', hi: 'नवांश से' },
    rule: { en: 'Take the lord of the Lagn lord’s sign, then the lord of its Navamsh sign. That planet sits in a Kendra or trine, in its own or exaltation sign.', hi: 'लग्नेश की राशि का स्वामी जिस नवांश राशि में हो, उसका स्वामी केंद्र या त्रिकोण में अपनी या उच्च राशि में हो।' },
    effect: { en: 'The book reads a comfortable middle and later life, and many vehicles and houses.', hi: 'पुस्तक जीवन के मध्य और अंतिम भाग में सुख, और कई वाहन व भवनों की बात कहती है।' },
    test: (c) => { const s = c.disp(c.lord(1)), x = c.d9Lord(s); return ok(x && KT.includes(c.h(x)) && STRONG.has(c.st(x)), [c.lord(1), s, x]) } },
  { id: 'kusum', p: '888-889', name: { en: 'Kusum Yog', hi: 'कुसुम योग' },
    rule: { en: 'Guru sits in the Lagn, Chandra in the 7th and Surya in the 2nd.', hi: 'गुरु लग्न में, चंद्र सातवें और सूर्य दूसरे भाव में हो।' },
    effect: { en: 'The book reads a leader in one’s field, perhaps the head of a city or state.', hi: 'पुस्तक अपने क्षेत्र के शिरोमणि, संभवतः नगर या राज्य प्रमुख की बात कहती है।' },
    test: (c) => ok(c.h('jupiter') === 1 && c.h('moon') === 7 && c.h('sun') === 2, ['jupiter', 'moon', 'sun']) },
  { id: 'brahma', p: '889', name: { en: 'Brahma Yog', hi: 'ब्रह्मा योग' },
    rule: { en: 'Guru sits in a Kendra with the 9th lord and Shukr with the 11th lord. Budh sits in a Kendra with the Lagn lord or the 11th lord.', hi: 'गुरु नौवें भाव के स्वामी के साथ और शुक्र ग्यारहवें के स्वामी के साथ केंद्र में हों। बुध लग्नेश या ग्यारहवें के स्वामी के साथ केंद्र में हो।' },
    effect: { en: 'The book gives no result for it on this page.', hi: 'पुस्तक इस पृष्ठ पर इसका कोई फल नहीं देती।' },
    test: (c) => ok(KENDRA.includes(c.h('jupiter')) && c.h(c.lord(9)) === c.h('jupiter') && KENDRA.includes(c.h('venus')) && c.h(c.lord(11)) === c.h('venus') && KENDRA.includes(c.h('mercury')) && (c.h(c.lord(1)) === c.h('mercury') || c.h(c.lord(11)) === c.h('mercury')), ['jupiter', 'venus', 'mercury', c.lord(9), c.lord(11), c.lord(1)]) },
  { id: 'garud', p: '889', name: { en: 'Garud Yog', hi: 'गरुड़ योग' },
    rule: { en: 'A day birth in the bright half of the month, with the lord of Chandra’s Navamsh sign exalted.', hi: 'शुक्ल पक्ष में दिन का जन्म, और नवांश में चंद्र की राशि का स्वामी उच्च का हो।' },
    unchecked: { en: 'It needs the half of the lunar month, which this tab does not read.', hi: 'इसके लिए चंद्र मास का पक्ष चाहिए, जो यह भाग नहीं पढ़ता।' } },
  { id: 'bhaskar', p: '890', name: { en: 'Bhaskar Yog', hi: 'भास्कर योग' },
    rule: { en: 'The 10th lord sits in the 3rd with Shani, and Surya sits in the 10th.', hi: 'दसवें भाव का स्वामी तीसरे भाव में शनि के साथ हो, और सूर्य दसवें भाव में हो।' },
    effect: { en: 'The book calls it a first-rank Raj Yog, with fame from a young age.', hi: 'पुस्तक इसे प्रथम श्रेणी का राज योग कहती है, किशोरावस्था में ही ख्याति के साथ।' },
    test: (c) => ok(c.h(c.lord(10)) === 3 && c.h('saturn') === 3 && c.h('sun') === 10, [c.lord(10), 'saturn', 'sun']) },
  { id: 'indra', p: '890', name: { en: 'Indra Yog', hi: 'इंद्र योग' },
    rule: { en: 'The 5th and 11th lords sit in each other’s houses, and Chandra sits in the 5th.', hi: 'पाँचवें और ग्यारहवें भाव के स्वामी एक-दूसरे के भाव में हों, और चंद्र पाँचवें भाव में हो।' },
    effect: { en: 'The book reads lasting fame, great courage and high authority.', hi: 'पुस्तक अमर कीर्ति, परम साहस और ऊँचे अधिकार की बात कहती है।' },
    test: (c) => ok(c.h(c.lord(5)) === 11 && c.h(c.lord(11)) === 5 && c.h('moon') === 5, [c.lord(5), c.lord(11), 'moon']) },
  { id: 'devendra', p: '890', name: { en: 'Devendra Yog', hi: 'देवेंद्र योग' },
    rule: { en: 'A fixed sign rises. The Lagn and 11th lords sit in each other’s houses, and so do the 2nd and 10th lords.', hi: 'स्थिर राशि का लग्न हो। लग्नेश और ग्यारहवें के स्वामी, तथा दूसरे और दसवें के स्वामी, एक-दूसरे के भाव में हों।' },
    effect: { en: 'The book reads good looks, a builder of large buildings and a spotless name.', hi: 'पुस्तक सुंदर रूप, बड़े भवनों के निर्माता और बेदाग यश की बात कहती है।' },
    test: (c) => ok([1, 4, 7, 10].includes(c.L) && c.h(c.lord(1)) === 11 && c.h(c.lord(11)) === 1 && c.h(c.lord(2)) === 10 && c.h(c.lord(10)) === 2, [c.lord(1), c.lord(11), c.lord(2), c.lord(10)]) },
  { id: 'tridev', p: '891', name: { en: 'Tridev Yog', hi: 'त्रिदेव योग' },
    rule: { en: 'Benefics sit 8th and 12th from the 2nd lord. Guru, Chandra and Budh sit 4th, 8th and 9th from the 7th lord. Surya, Shukr and Mangal sit 4th, 10th and 11th from the Lagn lord.', hi: 'दूसरे भाव के स्वामी से आठवें और बारहवें में शुभ ग्रह हों। सातवें के स्वामी से गुरु, चंद्र, बुध क्रमशः चौथे, आठवें, नौवें हों। लग्नेश से सूर्य, शुक्र, मंगल क्रमशः चौथे, दसवें, ग्यारहवें हों।' },
    effect: { en: 'The book reads the qualities of creating, keeping and ending in one person.', hi: 'पुस्तक एक ही व्यक्ति में रचने, पालने और संहार करने के गुणों की बात कहती है।' },
    test: (c) => {
      const a = c.h(c.lord(2)), s = c.h(c.lord(7)), l = c.h(c.lord(1))
      const ben = (d) => BEN.some((k) => c.from(a, c.h(k)) === d)
      return ok(ben(8) && ben(12) && c.from(s, c.h('jupiter')) === 4 && c.from(s, c.h('moon')) === 8 && c.from(s, c.h('mercury')) === 9
        && c.from(l, c.h('sun')) === 4 && c.from(l, c.h('venus')) === 10 && c.from(l, c.h('mars')) === 11, SEVEN)
    } },
  { id: 'bharti', p: '891', name: { en: 'Bharti Yog', hi: 'भारती योग' },
    rule: { en: 'The Navamsh lords of the 2nd, 5th and 11th lords are exalted, with the 9th lord among them.', hi: 'दूसरे, पाँचवें और ग्यारहवें भाव के स्वामियों के नवांश-स्वामी उच्च के हों, और नौवें भाव का स्वामी उनमें या उनके साथ हो।' },
    unchecked: { en: 'The book does not make clear in which chart these lords are read.', hi: 'पुस्तक स्पष्ट नहीं करती कि ये स्वामी किस कुंडली में देखे जाएँ।' } },
]

/** Lines left out on purpose (shown so the reader knows they exist). */
export const RS_LEFT_OUT = {
  en: [
    'The book’s lines on lifespan and death under Hans, Shush, Har, Garud and Indra.',
    'A line under Chandra-Mangal that brands the person, and a few short career lines with no Yog name on pp.865-866.',
  ],
  hi: [
    'हंस, शश, हर, गरुड़ और इंद्र योग के साथ आयु और मृत्यु की पंक्तियाँ।',
    'चंद्र-मंगल योग की एक पंक्ति जो व्यक्ति पर ठप्पा लगाती है, और पृ.865-866 की बिना नाम वाली कुछ छोटी पंक्तियाँ।',
  ],
}

const nm = (k, l) => (NAME[k] ? NAME[k][l] : k)

/** "Guru in the 4th (Kark), Chandra in the 1st (Mesh)." for the planets a Yog turns on. */
export function placeLine(c, keys, l) {
  const byHouse = new Map()
  for (const k of keys.filter((x) => c.g[x])) byHouse.set(c.h(k), [...(byHouse.get(c.h(k)) || []), k])
  const and = (xs) => (xs.length < 2 ? xs[0] : `${xs.slice(0, -1).join(', ')} ${l === 'hi' ? 'और' : 'and'} ${xs[xs.length - 1]}`)
  const parts = [...byHouse].map(([hs, ks]) => {
    const names = and(ks.map((k) => nm(k, l))), sg = c.g[ks[0]].rasi
    return l === 'hi' ? `${names} ${HI_ORD[hs]} भाव (${RAASHI.hi[sg]}) में` : `${names} in the ${EN_ORD(hs)} (${RAASHI.en[sg]})`
  })
  if (!parts.length) return ''
  if (l === 'hi') return parts.map((p, i) => (i ? p : `आपकी कुंडली में ${p}`)).join('। ') + '।'
  return parts.map((p, i) => (i ? p[0].toUpperCase() + p.slice(1) : `In your chart, ${p}`)).join('. ') + '.'
}

/** Every Yog with its result on this chart. */
export function rsYogs(chart) {
  const c = rsContext(chart)
  const detected = new Set((chart?.analysis?.yogas?.detected || []).map((y) => y.name))
  return RS_YOGS.map((y) => {
    if (!y.test || !c) return { ...y, status: 'unchecked' }
    const r = y.test(c)
    const status = r.met ? 'met' : r.partial ? 'partial' : 'not'
    return {
      ...y, status, keys: r.keys, extra: r.extra,
      chart: { en: placeLine(c, r.keys, 'en'), hi: placeLine(c, r.keys, 'hi') },
      inClassical: !!(y.engine && detected.has(y.engine)),
    }
  })
}
