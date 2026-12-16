/**
 * The static learning pages: /learn/* and /tools/*, in English and Hindi.
 *
 * Plain HTML made at build time (build.mjs) so a search engine, or a reader with no JavaScript,
 * gets the whole page. The interactive tools stay in the React app; each page links to its tool.
 *
 * RULES (CLAUDE.md, the two that govern everything):
 *  - Every statement about a text names its locus. What the text does NOT say is said too.
 *  - Our own steps are labelled as ours (`ours` blocks).
 *  - Our sentences follow the site style: one idea, at most 25 words, no semicolon, no dash.
 *    A text's rendering (`passage` blocks) is the text's and is left as registered.
 *  - A passage marked sensitive (a death, a lost child or spouse) sits behind <details>: shown on request, whole.
 *  - Nothing sold, nothing prescribed.
 * The facts (Nakshatr passages, classes, years, tables) come from data.json, exported from the engine's own
 * modules by tools/seo_export.py, so a page cannot disagree with the engine. test_seo.mjs pins all of this.
 */
import { readFileSync } from 'node:fs'
import { lessons } from './lessons.mjs'

export const DATA = JSON.parse(readFileSync(new URL('./data.json', import.meta.url), 'utf8'))
export const LASTMOD = '2026-12-14'

const T = (en, hi) => ({ en, hi })
export const GRAHA = {
  sun: T('Surya', 'सूर्य'), moon: T('Chandra', 'चंद्र'), mars: T('Mangal', 'मंगल'), mercury: T('Budh', 'बुध'),
  jupiter: T('Guru', 'गुरु'), venus: T('Shukr', 'शुक्र'), saturn: T('Shani', 'शनि'), rahu: T('Rahu', 'राहु'), ketu: T('Ketu', 'केतु'),
}
export const RASI = {
  en: ['Mesh', 'Vrishabh', 'Mithun', 'Kark', 'Singh', 'Kanya', 'Tula', 'Vrishchik', 'Dhanu', 'Makar', 'Kumbh', 'Meen'],
  west: ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'],
  hi: ['मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन'],
}
const rasiName = (l, i) => (l === 'hi' ? RASI.hi[i] : `${RASI.en[i]} (${RASI.west[i]})`)
export const NAK_HI = {
  'Ashwini': 'अश्विनी', 'Bharani': 'भरणी', 'Krittika': 'कृत्तिका', 'Rohini': 'रोहिणी', 'Mrigashira': 'मृगशिरा',
  'Ardra': 'आर्द्रा', 'Punarvasu': 'पुनर्वसु', 'Pushya': 'पुष्य', 'Ashlesha': 'आश्लेषा', 'Magha': 'मघा',
  'Purva Phalguni': 'पूर्वाफल्गुनी', 'Uttara Phalguni': 'उत्तराफल्गुनी', 'Hasta': 'हस्त', 'Chitra': 'चित्रा',
  'Swati': 'स्वाती', 'Vishakha': 'विशाखा', 'Anuradha': 'अनुराधा', 'Jyeshtha': 'ज्येष्ठा', 'Mula': 'मूल',
  'Purva Ashadha': 'पूर्वाषाढा', 'Uttara Ashadha': 'उत्तराषाढा', 'Shravana': 'श्रवण', 'Dhanishta': 'धनिष्ठा',
  'Shatabhisha': 'शतभिषा', 'Purva Bhadrapada': 'पूर्वाभाद्रपदा', 'Uttara Bhadrapada': 'उत्तराभाद्रपदा', 'Revati': 'रेवती',
}
// naming.js DEITY_DEV, the site's Devanagari for vedic.py's deity strings.
const DEITY_DEV = {
  'Dastra (Ashwini Kumara)': 'दस्र (अश्विनीकुमार)', 'Yama': 'यम', 'Agni': 'अग्नि',
  'Brahma': 'ब्रह्मा', 'Chandra': 'चंद्र', 'Isha (Rudra)': 'ईश (रुद्र)', 'Aditi': 'अदिति',
  'Jiva (Brihaspati)': 'जीव (बृहस्पति)', 'Ahi (Sarpa)': 'अहि (सर्प)', 'Pitara': 'पितर',
  'Bhaga': 'भग', 'Aryama': 'अर्यमा', 'Surya': 'सूर्य', 'Tvashta': 'त्वष्टा', 'Marut': 'मरुत्',
  'Shakragni': 'शक्राग्नि', 'Mitra': 'मित्र', 'Vasava (Indra)': 'वासव (इंद्र)',
  'Rakshasa (Nirriti)': 'राक्षस (निरृति)', 'Varuna': 'वरुण', 'Vishvadeva': 'विश्वदेव',
  'Govinda (Vishnu)': 'गोविंद (विष्णु)', 'Vasu': 'वसु', 'Ajapa': 'अजैकपाद',
  'Ahirbudhanya': 'अहिर्बुध्न्य', 'Pusha': 'पूषा',
}
const HI_ORD = { 1: 'पहला', 2: 'दूसरा', 3: 'तीसरा', 4: 'चौथा', 6: 'छठा' }
const hiOrd = (n) => HI_ORD[n] || `${n}वाँ`
const YONI_EN = { ashwa: 'horse', gaja: 'elephant', mesha: 'ram', sarpa: 'serpent', swana: 'dog', marjara: 'cat',
  mushaka: 'rat', gau: 'cow', mahisha: 'buffalo', vyaghra: 'tiger', mriga: 'deer', vanara: 'monkey', nakula: 'mongoose', singha: 'lion' }
const cls = (l, k) => { const c = DATA.ashtakoota.class_names[k]; return l === 'hi' ? c[1] : c[0] }
const slugOf = (name) => name.toLowerCase().replace(/\s+/g, '-')

// Degrees as 13°20′.
export const dms = (x) => {
  const d = Math.floor(x + 1e-9), m = Math.round((x - d) * 60)
  return m === 60 ? `${d + 1}°00′` : `${d}°${String(m).padStart(2, '0')}′`
}
const inSign = (x) => `${dms(x % 30)}`

// ── the sources a page may cite ────────────────────────────────────────────────────────────────
export const REF = {
  bphs1: 'Bṛhat Parāśara Horā Śāstra, Vol I, tr. R. Santhanam (Ranjan Publications)',
  bphs2: 'Bṛhat Parāśara Horā Śāstra, Vol II, tr. R. Santhanam (Ranjan Publications)',
  mc: 'Muhūrta Cintāmaṇi of Daivajña Rāma, ch.6, tr. Girish Chand Sharma, checked against the edition with the Pīyūṣadhārā commentary',
  hs: 'Horā Sāra of Pṛthuyaśas, ch.28, tr. R. Santhanam (Ranjan Publications)',
  bj: 'Bṛhat Jātaka of Varāhamihira, ch.16, tr. B. Suryanarain Row (1919)',
  sar: 'Sārāvalī of Kalyāṇavarma, ch.45, tr. R. Santhanam (Ranjan Publications)',
  patel: 'C. S. Patel, Navamsa in Astrology (Sagar Publications, 1997): modern tier',
}

// Block helpers. `p` and `ours` are OUR sentences (style-checked). `passage` is a text's rendering.
const p = (en, hi) => ({ p: T(en, hi) })
const ours = (en, hi) => ({ ours: T(en, hi) })
const list = (en, hi) => ({ list: T(en, hi) })
const passage = (cite, en, hi = null, extra = {}) => ({ passage: { cite, text: T(en, hi), ...extra } })

// ══════════════════════════════════════════════════════════════════════════════════════════════
//  /learn/vimshottari-dasha
// ══════════════════════════════════════════════════════════════════════════════════════════════
const V = DATA.vimshottari
const vimshottari = {
  slug: 'learn/vimshottari-dasha',
  title: T('Vimsottari Dasha explained: the 120-year cycle in BPHS', 'विंशोत्तरी दशा: BPHS का 120 वर्ष का चक्र'),
  desc: T('How the Vimsottari Dasha works, from BPHS ch.46 and ch.47: the nine lords, their years, the birth Nakshatr, the balance at birth, and what the text leaves open.',
    'विंशोत्तरी दशा कैसे चलती है, BPHS अध्याय 46 और 47 से: नौ स्वामी, उनके वर्ष, जन्म नक्षत्र, जन्म के समय शेष दशा, और ग्रंथ क्या खुला छोड़ता है।'),
  h1: T('Vimsottari Dasha: the 120-year cycle of periods', 'विंशोत्तरी दशा: 120 वर्ष का दशा चक्र'),
  tool: { href: '/tools/dasha-calculator', label: T('Work out your own Dasha dates', 'अपनी दशा की तिथियाँ निकालें') },
  sections: [
    { h: T('What the Vimsottari Dasha is', 'विंशोत्तरी दशा क्या है'), body: [
      p('Vimsottari is a system of periods. Each period is ruled by one of the nine grahas in turn.',
        'विंशोत्तरी दशाओं की एक पद्धति है। हर दशा नौ ग्रहों में से एक की होती है, बारी बारी से।'),
      p('The whole cycle lasts 120 years. BPHS Vol II ch.46 v.15 gives each lord its number of years.',
        'पूरा चक्र 120 वर्ष का है। BPHS खंड 2 अध्याय 46 श्लोक 15 हर स्वामी के वर्ष बताता है।'),
      p('A main period is called a Maha-Dasha. It is divided into Antar-Dashas, and each Antar-Dasha into Pratyantar-Dashas.',
        'मुख्य दशा को महादशा कहते हैं। वह अंतर्दशाओं में बँटती है, और हर अंतर्दशा प्रत्यंतर दशाओं में।'),
    ] },
    { h: T('The nine lords and their years', 'नौ स्वामी और उनके वर्ष'), body: [
      { table: { head: T(['Order', 'Lord', 'Years'], ['क्रम', 'स्वामी', 'वर्ष']),
        rows: (l) => V.map((v, i) => [String(i + 1), GRAHA[v.key][l], String(v.years)]),
        caption: T('BPHS Vol II ch.46 v.15 (years) and vv.12-14 (order). The years add up to 120.', 'BPHS खंड 2 अध्याय 46 श्लोक 15 (वर्ष) और 12-14 (क्रम)। वर्षों का योग 120 है।') } },
      p('BPHS ch.46 vv.12-14 counts the lords from Krittika, starting with Surya. Counted from Ashwini, the same order starts with Ketu.',
        'BPHS अध्याय 46 श्लोक 12-14 स्वामियों को कृत्तिका से गिनता है, सूर्य से शुरू करके। अश्विनी से गिनें तो वही क्रम केतु से शुरू होता है।'),
      p('After Budh the order starts again with Ketu. So each lord rules three of the 27 Nakshatrs.',
        'बुध के बाद क्रम फिर केतु से शुरू होता है। इसलिए हर स्वामी 27 में से तीन नक्षत्रों का स्वामी है।'),
    ] },
    { h: T('Where the cycle starts', 'चक्र कहाँ से शुरू होता है'), body: [
      p('The first period belongs to the lord of the Moon\'s Nakshatr at birth. This is the birth Nakshatr.',
        'पहली दशा जन्म के समय चंद्र के नक्षत्र के स्वामी की होती है। यही जन्म नक्षत्र है।'),
      p('Only part of that first period is left at birth. BPHS ch.46 v.16 counts this balance from how far the Moon has gone through its Nakshatr.',
        'जन्म के समय पहली दशा का कुछ भाग ही बचा होता है। BPHS अध्याय 46 श्लोक 16 यह शेष इस बात से गिनता है कि चंद्र अपने नक्षत्र में कितना आगे जा चुका है।'),
      { formula: T('Balance = the lord\'s years × (1 − the part of the Nakshatr the Moon has crossed)', 'शेष दशा = स्वामी के वर्ष × (1 − नक्षत्र का वह भाग जो चंद्र पार कर चुका)') },
      p('Our engine measures that part by the Moon\'s longitude. The translator, R. Santhanam, calls this the method of modern researchers (Vol II pp.18-19).',
        'हमारा इंजन यह भाग चंद्र के अंशों से मापता है। अनुवादक आर. संतानम इसे आधुनिक शोधकर्ताओं की विधि कहते हैं (खंड 2 पृ. 18-19)।'),
      p('The older method used the time the Moon stays in the Nakshatr, from the almanac.',
        'पुरानी विधि पंचांग से चंद्र के नक्षत्र में रहने का समय लेती थी।'),
    ] },
    { h: T('How BPHS reads a period', 'BPHS किसी दशा को कैसे पढ़ता है'), body: [
      p('BPHS Vol II ch.47 vv.5-6 looks at the lord of a period at the start of that period.',
        'BPHS खंड 2 अध्याय 47 श्लोक 5-6 दशा के आरंभ में दशा स्वामी की स्थिति देखता है।'),
      list([
        'The verse calls the results favourable when that lord is in the Lagn, its sign of exaltation, its own sign or a friend\'s sign.',
        'It calls them unfavourable when the lord is in the 6th, 8th or 12th house, its sign of fall or an enemy\'s sign.',
      ], [
        'श्लोक फल को शुभ कहता है जब वह स्वामी लग्न में, अपनी उच्च राशि में, अपनी राशि में या मित्र की राशि में हो।',
        'वह फल को अशुभ कहता है जब स्वामी 6, 8 या 12वें भाव में, अपनी नीच राशि में या शत्रु की राशि में हो।',
      ]),
      p('These two lines are our words for the verse. The verse names these two outcomes and no middle one.',
        'ये दो पंक्तियाँ श्लोक का हमारे शब्दों में सार हैं। श्लोक यही दो फल बताता है, बीच का कोई नहीं।'),
      p('BPHS Vol II chs 52-60 list results for each Antar-Dasha inside each Maha-Dasha. The calculator shows a list when the chart meets its conditions.',
        'BPHS खंड 2 अध्याय 52-60 हर महादशा के भीतर हर अंतर्दशा के फल बताते हैं। कैलकुलेटर वह सूची दिखाता है जब कुंडली उसकी शर्तें पूरी करती है।'),
    ] },
    { h: T('What the text does not settle', 'ग्रंथ क्या तय नहीं करता'), body: [
      p('BPHS does not say how many days make one Dasha year. Its own worked example in ch.46 fits a year of 360 days.',
        'BPHS यह नहीं बताता कि दशा का एक वर्ष कितने दिन का हो। अध्याय 46 का उसका अपना उदाहरण 360 दिन के वर्ष से मेल खाता है।'),
      p('Most software uses 365.25 days. Our calculator uses 365.25 by default and can switch to 360.',
        'अधिकतर सॉफ़्टवेयर 365.25 दिन लेते हैं। हमारा कैलकुलेटर पहले से 365.25 लेता है और 360 पर बदला जा सकता है।'),
      ours('The calculator divides each period among the nine lords by their share of 120 years. It starts with the period\'s own lord. We have not yet tied this step to a verse of our edition.',
        'कैलकुलेटर हर दशा को नौ स्वामियों में उनके 120 वर्ष के हिस्से के अनुपात में बाँटता है। वह दशा के अपने स्वामी से शुरू करता है। इस कदम को हमने अभी अपने संस्करण के किसी श्लोक से नहीं जोड़ा है।'),
    ] },
  ],
  refs: [
    [REF.bphs2, 'ch.46 vv.12-16 (lords, years, balance), pp.18-19 (the translator on the two methods), ch.47 vv.5-6, chs 52-60'],
  ],
  related: ['tools/dasha-calculator', 'learn/nakshatra', 'learn/navamsa-d9'],
}

// ══════════════════════════════════════════════════════════════════════════════════════════════
//  /tools/dasha-calculator
// ══════════════════════════════════════════════════════════════════════════════════════════════
const dashaCalc = {
  slug: 'tools/dasha-calculator',
  title: T('Vimsottari Dasha calculator: Maha-Dasha, Antar-Dasha and Pratyantar dates', 'विंशोत्तरी दशा कैलकुलेटर: महादशा, अंतर्दशा और प्रत्यंतर की तिथियाँ'),
  desc: T('A free Vimsottari Dasha calculator from your birth date, time and place. See the method step by step, with BPHS ch.46\'s own worked example.',
    'जन्म तिथि, समय और स्थान से मुफ़्त विंशोत्तरी दशा कैलकुलेटर। विधि कदम दर कदम देखें, BPHS अध्याय 46 के अपने उदाहरण के साथ।'),
  h1: T('Vimsottari Dasha calculator', 'विंशोत्तरी दशा कैलकुलेटर'),
  tool: { href: '/', label: T('Open the calculator', 'कैलकुलेटर खोलें') },
  sections: [
    { h: T('How to use it', 'कैसे इस्तेमाल करें'), body: [
      list([
        'Enter the birth date, the birth time and the birth place on the home page.',
        'The chart is cast with the Swiss Ephemeris and the Lahiri ayanamsha.',
        'Open Full analysis and then Dasha. Every Maha-Dasha is shown as a card with its dates.',
        'Click a period to see its Antar-Dashas and Pratyantar-Dashas, and what BPHS says about it.',
      ], [
        'होम पेज पर जन्म तिथि, जन्म समय और जन्म स्थान भरें।',
        'कुंडली स्विस एफ़ेमेरिस और लाहिरी अयनांश से बनती है।',
        'पूरा विश्लेषण खोलें, फिर दशा। हर महादशा अपनी तिथियों के साथ एक कार्ड में दिखती है।',
        'किसी दशा पर क्लिक करें तो उसकी अंतर्दशाएँ और प्रत्यंतर दशाएँ दिखती हैं, और BPHS उसके बारे में क्या कहता है।',
      ]),
    ] },
    { h: T('Step 1: the birth Nakshatr gives the first lord', 'कदम 1: जन्म नक्षत्र पहला स्वामी देता है'), body: [
      p('The Moon\'s sidereal longitude at birth falls in one of 27 Nakshatrs. Each Nakshatr is 13°20′ wide.',
        'जन्म के समय चंद्र का निरयण अंश 27 नक्षत्रों में से किसी एक में होता है। हर नक्षत्र 13°20′ का है।'),
      { table: { head: T(['Nakshatr', 'Lord', 'Years'], ['नक्षत्र', 'स्वामी', 'वर्ष']),
        rows: (l) => DATA.nakshatras.map((n) => [{ href: `/learn/nakshatra/${slugOf(n.name)}`, text: l === 'hi' ? NAK_HI[n.name] : n.name }, GRAHA[n.lord][l], String(V.find((v) => v.key === n.lord).years)]),
        caption: T('BPHS Vol II ch.46 vv.12-14 and v.15.', 'BPHS खंड 2 अध्याय 46 श्लोक 12-14 और 15।') } },
    ] },
    { h: T('Step 2: the balance at birth', 'कदम 2: जन्म के समय शेष दशा'), body: [
      p('Find how much of the Nakshatr the Moon has crossed. Take that fraction away from 1. Multiply by the lord\'s years.',
        'देखें कि चंद्र नक्षत्र का कितना भाग पार कर चुका है। वह भिन्न 1 में से घटाएँ। स्वामी के वर्षों से गुणा करें।'),
      p('BPHS ch.46 works one example. The Moon is at 13°00′ of Dhanu. That is in Mula, whose lord is Ketu with 7 years.',
        'BPHS अध्याय 46 एक उदाहरण हल करता है। चंद्र धनु के 13°00′ पर है। यह मूल नक्षत्र है, जिसका स्वामी केतु है, 7 वर्ष।'),
      p('Mula runs from 0°00′ to 13°20′ of Dhanu. The Moon has crossed 13 of its 13⅓ degrees, which is 0.975 of it.',
        'मूल धनु के 0°00′ से 13°20′ तक है। चंद्र उसके 13⅓ में से 13 अंश पार कर चुका है, यानी 0.975 भाग।'),
      p('The balance of Ketu is 7 × 0.025 = 0.175 years. With a 360-day year that is 2 months 3 days, the figure the text prints.',
        'केतु की शेष दशा 7 × 0.025 = 0.175 वर्ष है। 360 दिन के वर्ष से यह 2 महीने 3 दिन है, जो ग्रंथ में छपा है।'),
      p('With a year of 365.25 days the same balance is about 2 months 4 days.',
        '365.25 दिन के वर्ष से यही शेष लगभग 2 महीने 4 दिन है।'),
    ] },
    { h: T('Step 3: the periods that follow', 'कदम 3: आगे की दशाएँ'), body: [
      p('After the first lord, each lord follows in the fixed order with its full years. The cycle closes after 120 years.',
        'पहले स्वामी के बाद हर स्वामी तय क्रम में अपने पूरे वर्षों के साथ आता है। 120 वर्ष बाद चक्र पूरा होता है।'),
      ours('Each Maha-Dasha is divided among the nine lords by their share of 120 years. The division starts with the period\'s own lord. This is the calculator\'s step, not yet tied to a verse.',
        'हर महादशा नौ स्वामियों में उनके 120 वर्ष के हिस्से के अनुपात में बँटती है। बँटवारा दशा के अपने स्वामी से शुरू होता है। यह कैलकुलेटर का कदम है, अभी किसी श्लोक से नहीं जुड़ा।'),
    ] },
    { h: T('What the calculator shows besides the dates', 'तिथियों के अलावा कैलकुलेटर क्या दिखाता है'), body: [
      list([
        'The running Maha-Dasha, Antar-Dasha and Pratyantar-Dasha, and the time left in each.',
        'Which houses each period lord rules and sits in.',
        'The reading of BPHS Vol II ch.47 vv.5-6 for the lord at the start of the period.',
        'The Antar-Dasha result lists of BPHS Vol II chs 52-60, when the chart meets their conditions.',
      ], [
        'चल रही महादशा, अंतर्दशा और प्रत्यंतर दशा, और हर एक में बचा समय।',
        'हर दशा स्वामी किन भावों का स्वामी है और किस भाव में बैठा है।',
        'दशा के आरंभ में स्वामी के लिए BPHS खंड 2 अध्याय 47 श्लोक 5-6 का पाठ।',
        'BPHS खंड 2 अध्याय 52-60 की अंतर्दशा फल सूचियाँ, जब कुंडली उनकी शर्तें पूरी करे।',
      ]),
      p('Nothing on the page is sold, and no remedy is prescribed.',
        'पेज पर कुछ भी बेचा नहीं जाता, और कोई उपाय नहीं बताया जाता।'),
    ] },
  ],
  refs: [[REF.bphs2, 'ch.46 vv.12-16 and the worked example (pp.20-23), ch.47 vv.5-6, chs 52-60']],
  related: ['learn/vimshottari-dasha', 'learn/nakshatra'],
}

// ══════════════════════════════════════════════════════════════════════════════════════════════
//  /learn/navamsa-d9
// ══════════════════════════════════════════════════════════════════════════════════════════════
const MOBILITY = ['movable', 'fixed', 'dual']
const MOB_HI = { movable: 'चर', fixed: 'स्थिर', dual: 'द्विस्वभाव' }
const d9Start = (s) => (s + [0, 8, 4][s % 3]) % 12
const navamsa = {
  slug: 'learn/navamsa-d9',
  title: T('Navamsa (D9 chart) explained from BPHS ch.6 and ch.7', 'नवांश (D9 कुंडली): BPHS अध्याय 6 और 7 से'),
  desc: T('How the Navamsa (D9) is counted, sign by sign, from BPHS ch.6 v.12. What BPHS says it is for, what Saravali adds, and what neither text states.',
    'नवांश (D9) कैसे गिना जाता है, राशि दर राशि, BPHS अध्याय 6 श्लोक 12 से। BPHS इसे किस लिए देखता है, सारावली क्या जोड़ती है, और कोई ग्रंथ क्या नहीं कहता।'),
  h1: T('Navamsa, the D9 chart', 'नवांश, D9 कुंडली'),
  tool: { href: '/', label: T('See the D9 of your own chart', 'अपनी कुंडली की D9 देखें') },
  sections: [
    { h: T('Nine parts of a sign', 'राशि के नौ भाग'), body: [
      p('The Navamsa divides each sign into nine equal parts. Each part is 3°20′ wide.',
        'नवांश हर राशि को नौ बराबर भागों में बाँटता है। हर भाग 3°20′ का है।'),
      p('BPHS Vol I ch.6 v.12 says where the counting starts. A movable sign counts from itself. A fixed sign counts from the 9th sign. A dual sign counts from the 5th sign.',
        'BPHS खंड 1 अध्याय 6 श्लोक 12 बताता है कि गिनती कहाँ से शुरू हो। चर राशि अपने से गिनती है। स्थिर राशि नौवीं राशि से। द्विस्वभाव राशि पाँचवीं राशि से।'),
      p('The translator\'s note gives the check. Mesh starts from Mesh, Vrishabh from Makar and Mithun from Tula.',
        'अनुवादक की टिप्पणी जाँच देती है। मेष मेष से शुरू होता है, वृषभ मकर से और मिथुन तुला से।'),
      { table: { head: T(['Sign', 'Kind', 'First part', 'Ninth part'], ['राशि', 'प्रकार', 'पहला भाग', 'नौवाँ भाग']),
        rows: (l) => RASI.en.map((_, s) => [rasiName(l, s), l === 'hi' ? MOB_HI[MOBILITY[s % 3]] : MOBILITY[s % 3], rasiName(l, d9Start(s)), rasiName(l, (d9Start(s) + 8) % 12)]),
        caption: T('Computed from BPHS Vol I ch.6 v.12.', 'BPHS खंड 1 अध्याय 6 श्लोक 12 से गणना।') } },
      ours('A check you can do yourself: read the table down. Each sign\'s first part follows the last part of the sign before it.',
        'एक जाँच जो आप खुद कर सकते हैं: तालिका ऊपर से नीचे पढ़ें। हर राशि का पहला भाग पिछली राशि के आखिरी भाग के ठीक बाद आता है।'),
      p('The same verse names a deity for each part. A movable sign runs Deva, Manushya, Rakshasa. A fixed sign starts at Manushya and a dual sign at Rakshasa.',
        'वही श्लोक हर भाग का देवता बताता है। चर राशि में क्रम देव, मनुष्य, राक्षस है। स्थिर राशि मनुष्य से और द्विस्वभाव राशि राक्षस से शुरू होती है।'),
      p('The order for fixed and dual signs is printed in the translator\'s brackets inside the verse.',
        'स्थिर और द्विस्वभाव राशियों का क्रम श्लोक के अनुवाद में अनुवादक के कोष्ठक में छपा है।'),
    ] },
    { h: T('What BPHS consults the D9 for', 'BPHS D9 को किस लिए देखता है'), body: [
      p(`BPHS Vol I ch.7 vv.1-5 names one topic for each division. For the Navamsa the topic is the ${DATA.varga_uses.D9}.`,
        'BPHS खंड 1 अध्याय 7 श्लोक 1-5 हर वर्ग का एक विषय बताता है। नवांश का विषय जीवनसाथी है।'),
      p('BPHS Vol I ch.7 vv.13-16 grade a part by where the degree falls in it. The beginning gives full effects, the middle medium and the end nil.',
        'BPHS खंड 1 अध्याय 7 श्लोक 13-16 बताते हैं कि भाग में अंश कहाँ है। आरंभ में पूरा फल, मध्य में मध्यम और अंत में शून्य।'),
      p('Those verses speak of the hora first. They then say the same is applied to the decanate, the Turyamsa and the Navamsa.',
        'ये श्लोक पहले होरा की बात करते हैं। फिर कहते हैं कि यही द्रेष्काण, तुर्यांश और नवांश पर भी लगे।'),
    ] },
    { h: T('What Saravali adds', 'सारावली क्या जोड़ती है'), body: [
      passage(DATA.navamsa_note.citation, DATA.navamsa_note.text, null, { ours: true }),
    ] },
    { h: T('What these texts do not say', 'ये ग्रंथ क्या नहीं कहते'), body: [
      p('BPHS gives the Navamsa a method, deities and a topic. It does not state Vargottam, Pushkar Navamsa or the 64th Navamsa.',
        'BPHS नवांश की विधि, देवता और विषय देता है। वह वर्गोत्तम, पुष्कर नवांश या 64वाँ नवांश नहीं बताता।'),
      p('Those readings come from later writers. The site shows them from C. S. Patel\'s Navamsa in Astrology, labelled as a modern source.',
        'ये पाठ बाद के लेखकों से आए हैं। साइट इन्हें सी. एस. पटेल की Navamsa in Astrology से दिखाती है, आधुनिक स्रोत के रूप में।'),
      p('Patel\'s combinations for the manner of death are not evaluated on this site.',
        'मृत्यु के प्रकार पर पटेल के योग इस साइट पर नहीं जाँचे जाते।'),
    ] },
  ],
  refs: [
    [REF.bphs1, 'ch.6 v.12 (p.72) and the translator\'s note, ch.7 vv.1-5 (pp.91-92), ch.7 vv.13-16 (p.94)'],
    [REF.sar, '45.22'],
    [REF.patel, 'chs III-VI'],
  ],
  related: ['tools/kundli-matching', 'learn/graha-drishti', 'learn/vimshottari-dasha'],
}

// ══════════════════════════════════════════════════════════════════════════════════════════════
//  /learn/graha-drishti
// ══════════════════════════════════════════════════════════════════════════════════════════════
const FR = DATA.drishti.fraction
const frac = (h) => ({ 0.25: '¼', 0.5: '½', 0.75: '¾', 1: T('full', 'पूर्ण') }[FR[h]] ?? null)
const fracText = (l, h) => { const f = frac(h); return f == null ? (l === 'hi' ? 'कोई नहीं' : 'none') : (typeof f === 'string' ? f : f[l]) }
const drishti = {
  slug: 'learn/graha-drishti',
  title: T('Graha Drishti: planetary aspects in BPHS ch.26, and what the text does not say', 'ग्रह दृष्टि: BPHS अध्याय 26 में ग्रहों की दृष्टि, और ग्रंथ क्या नहीं कहता'),
  desc: T('The full and partial aspects of the planets from BPHS ch.26 vv.2-12, the sign aspects of ch.8, and the popular rules that are not in the text.',
    'BPHS अध्याय 26 श्लोक 2-12 से ग्रहों की पूर्ण और आंशिक दृष्टि, अध्याय 8 की राशि दृष्टि, और वे प्रचलित नियम जो ग्रंथ में नहीं हैं।'),
  h1: T('Graha Drishti: how planets aspect in BPHS', 'ग्रह दृष्टि: BPHS में ग्रह कैसे देखते हैं'),
  tool: { href: '/', label: T('See the aspects in your own chart', 'अपनी कुंडली में दृष्टि देखें') },
  sections: [
    { h: T('Two kinds of aspect', 'दृष्टि के दो प्रकार'), body: [
      p('BPHS describes two kinds of aspect. Ch.8 gives the aspects of signs. Ch.26 gives the aspects of planets.',
        'BPHS दो प्रकार की दृष्टि बताता है। अध्याय 8 राशियों की दृष्टि देता है। अध्याय 26 ग्रहों की दृष्टि देता है।'),
      p('The two are separate rules. Our engine never mixes them.',
        'ये दो अलग नियम हैं। हमारा इंजन इन्हें कभी नहीं मिलाता।'),
    ] },
    { h: T('Planetary aspects by house, BPHS ch.26 vv.2-5', 'भाव के अनुसार ग्रह दृष्टि, BPHS अध्याय 26 श्लोक 2-5'), body: [
      p('Every planet aspects the 7th house from itself fully. Aspects on the 3rd and 10th, 5th and 9th, and 4th and 8th are partial.',
        'हर ग्रह अपने से सातवें भाव को पूर्ण दृष्टि से देखता है। 3 और 10, 5 और 9, तथा 4 और 8 पर दृष्टि आंशिक है।'),
      { table: { head: T(['House from the planet', 'Aspect'], ['ग्रह से भाव', 'दृष्टि']),
        rows: (l) => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((h) => [String(h), fracText(l, h)]),
        caption: T('BPHS Vol I ch.26 vv.2-5, the general scale.', 'BPHS खंड 1 अध्याय 26 श्लोक 2-5, सामान्य माप।') } },
      p('The verse says the effects are in proportion to the aspect.',
        'श्लोक कहता है कि फल दृष्टि के अनुपात में होता है।'),
      p('The scale does not rise with the house number. The 4th and 8th get ¾, more than the ½ of the 5th and 9th.',
        'यह माप भाव संख्या के साथ नहीं बढ़ता। 4 और 8 को ¾ मिलता है, जो 5 और 9 के ½ से अधिक है।'),
      p('The same verse gives three planets special aspects. Shani has them on the 3rd and 10th, Guru on the 5th and 9th, and Mangal on the 4th and 8th.',
        'वही श्लोक तीन ग्रहों को विशेष दृष्टि देता है। शनि की 3 और 10 पर, गुरु की 5 और 9 पर, और मंगल की 4 और 8 पर।'),
    ] },
    { h: T('Aspects by degree, BPHS ch.26 vv.6-12', 'अंश के अनुसार दृष्टि, BPHS अध्याय 26 श्लोक 6-12'), body: [
      p('Verses 6 to 12 measure the same aspects by the distance in degrees. The value runs from 0 to 60 virupas, and 60 is one full aspect.',
        'श्लोक 6 से 12 वही दृष्टि अंशों की दूरी से मापते हैं। मान 0 से 60 विरूप तक है, और 60 एक पूर्ण दृष्टि है।'),
      p('At the start of each house this measure gives the same fractions as the table above. Our test checks all twelve houses.',
        'हर भाव के आरंभ पर यह माप ऊपर की तालिका जैसे ही भिन्न देता है। हमारा परीक्षण सभी बारह भाव जाँचता है।'),
      p('Drig Bala, the strength from aspects, uses this measure (BPHS Vol I ch.27 v.19).',
        'दृग्बल, यानी दृष्टि से बल, यही माप लेता है (BPHS खंड 1 अध्याय 27 श्लोक 19)।'),
      p('The special rules for Mangal and Guru do not join up at three points. We leave those steps as the text has them.',
        'मंगल और गुरु के विशेष नियम तीन बिंदुओं पर आपस में नहीं जुड़ते। हम ये अंतर वैसे ही रखते हैं जैसे ग्रंथ में हैं।'),
    ] },
    { h: T('Sign aspects, BPHS ch.8', 'राशि दृष्टि, BPHS अध्याय 8'), body: [
      p('In ch.8 vv.1-3 a movable sign aspects the three fixed signs, but not the fixed sign next to it.',
        'अध्याय 8 श्लोक 1-3 में चर राशि तीन स्थिर राशियों को देखती है, पर अपने पास वाली स्थिर राशि को नहीं।'),
      p('A fixed sign aspects the three movable signs, but not the movable sign next to it. A dual sign aspects the other three dual signs.',
        'स्थिर राशि तीन चर राशियों को देखती है, पर अपने पास वाली चर राशि को नहीं। द्विस्वभाव राशि बाकी तीन द्विस्वभाव राशियों को देखती है।'),
      p('A planet in a sign gives the same aspect as its sign (vv.4-5). Chapter 8 gives these aspects no grades.',
        'राशि में बैठा ग्रह वही दृष्टि देता है जो उसकी राशि देती है (श्लोक 4-5)। अध्याय 8 इन दृष्टियों का कोई माप नहीं देता।'),
    ] },
    { h: T('What the text does not say', 'ग्रंथ क्या नहीं कहता'), body: [
      p('The text does not say that the 3rd, 5th and 7th aspects are good and the 2nd, 4th and 6th are bad.',
        'ग्रंथ यह नहीं कहता कि 3, 5 और 7 की दृष्टि शुभ है और 2, 4 और 6 की अशुभ।'),
      p('By ch.26 the 1st, 2nd, 6th, 11th and 12th houses from a planet receive no aspect at all.',
        'अध्याय 26 के अनुसार ग्रह से 1, 2, 6, 11 और 12वें भाव पर कोई दृष्टि नहीं होती।'),
      p('Ch.26 does not name Rahu or Ketu among the planets that aspect. The site gives them no aspect.',
        'अध्याय 26 राहु या केतु को दृष्टि देने वाले ग्रहों में नहीं गिनता। साइट उन्हें कोई दृष्टि नहीं देती।'),
      p('Verses 2 to 5 call the three aspects special. They do not print the word full for them.',
        'श्लोक 2 से 5 इन तीन दृष्टियों को विशेष कहते हैं। वे इनके लिए पूर्ण शब्द नहीं छापते।'),
      p('The degree rules of vv.9-12 give each special house the whole 60 virupas. Our engine reads a special aspect as full on that basis.',
        'श्लोक 9-12 के अंश नियम हर विशेष भाव को पूरे 60 विरूप देते हैं। इसी आधार पर हमारा इंजन विशेष दृष्टि को पूर्ण मानता है।'),
      ours('The distance sets how strong an aspect is. Whether it helps or harms is not given by the distance. The site sorts aspects by the natural nature of the planet that casts them (BPHS ch.3 v.11).',
        'दूरी तय करती है कि दृष्टि कितनी बलवान है। वह मदद करती है या हानि, यह दूरी से नहीं मिलता। साइट दृष्टि को देखने वाले ग्रह के नैसर्गिक स्वभाव से छाँटती है (BPHS अध्याय 3 श्लोक 11)।'),
    ] },
  ],
  refs: [[REF.bphs1, 'ch.8 vv.1-5 (pp.105-107), ch.26 vv.2-12 (p.255), ch.27 v.19 (p.278), ch.3 v.11']],
  related: ['learn/navamsa-d9', 'learn/ashtakavarga'],
}

// ══════════════════════════════════════════════════════════════════════════════════════════════
//  /learn/ashtakavarga
// ══════════════════════════════════════════════════════════════════════════════════════════════
const AV = DATA.ashtakavarga
const SEVEN = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn']
const REFS8 = [...SEVEN, 'lagna']
const refName = (l, k) => (k === 'lagna' ? (l === 'hi' ? 'लग्न' : 'Lagn') : GRAHA[k][l])
const ashtakavarga = {
  slug: 'learn/ashtakavarga',
  title: T('Ashtakavarga explained: bindus, Sarva total 337 and the BPHS reductions', 'अष्टकवर्ग: बिंदु, सर्व योग 337 और BPHS के शोधन'),
  desc: T('How the Ashtakavarga counts benefic points from seven planets and the Lagn, the fixed totals that check the tables, and the reductions of BPHS chs 67-69.',
    'अष्टकवर्ग सात ग्रहों और लग्न से शुभ बिंदु कैसे गिनता है, तालिकाओं को जाँचने वाले तय योग, और BPHS अध्याय 67-69 के शोधन।'),
  h1: T('Ashtakavarga: the eight sources of points', 'अष्टकवर्ग: बिंदुओं के आठ स्रोत'),
  tool: { href: '/', label: T('See the Ashtakavarga of your own chart', 'अपनी कुंडली का अष्टकवर्ग देखें') },
  sections: [
    { h: T('Eight reference points', 'आठ संदर्भ बिंदु'), body: [
      p('Each of the seven planets gets its own table, called its Bhinna Ashtakavarga.',
        'सात ग्रहों में से हर एक की अपनी तालिका होती है, जिसे उसका भिन्न अष्टकवर्ग कहते हैं।'),
      p('The table counts from eight points: the seven planets and the Lagn. From each point, certain houses receive one benefic point, a bindu.',
        'तालिका आठ बिंदुओं से गिनती है: सात ग्रह और लग्न। हर बिंदु से कुछ भावों को एक शुभ बिंदु मिलता है।'),
      p('So a sign can hold from 0 to 8 bindus in one planet\'s table. The sum of the seven tables is the Sarva Ashtakavarga.',
        'इसलिए एक ग्रह की तालिका में किसी राशि को 0 से 8 बिंदु मिल सकते हैं। सातों तालिकाओं का योग सर्वाष्टकवर्ग है।'),
      p('Rahu and Ketu have no Ashtakavarga in this system. They neither give nor receive points.',
        'इस पद्धति में राहु और केतु का अष्टकवर्ग नहीं है। वे न बिंदु देते हैं न लेते हैं।'),
    ] },
    { h: T('An example: Surya\'s table', 'एक उदाहरण: सूर्य की तालिका'), body: [
      { table: { head: T(['Counted from', 'Houses that get a bindu', 'Count'], ['किससे गिना', 'जिन भावों को बिंदु मिलता है', 'संख्या']),
        rows: (l) => REFS8.map((r) => [refName(l, r), AV.benefic.sun[r].join(', '), String(AV.benefic.sun[r].length)]),
        caption: T('Houses are counted from the reference point\'s own sign as the 1st.', 'भाव संदर्भ बिंदु की अपनी राशि को पहला मानकर गिने जाते हैं।') } },
    ] },
    { h: T('Totals that check the tables', 'तालिकाओं को जाँचने वाले योग'), body: [
      p('However the chart is placed, each planet\'s table always adds up to the same number. These totals check that a table was copied rightly.',
        'कुंडली कैसी भी हो, हर ग्रह की तालिका का योग सदा एक ही रहता है। ये योग जाँचते हैं कि तालिका सही उतारी गई।'),
      { table: { head: T(['Planet', 'Total bindus'], ['ग्रह', 'कुल बिंदु']),
        rows: (l) => [...SEVEN.map((k) => [GRAHA[k][l], String(AV.totals[k])]), [l === 'hi' ? 'सर्व योग' : 'Sarva total', String(AV.sarva_total)]] } },
      p('Our engine checks its tables against these totals. It also matches an independent library on one real chart, sign by sign.',
        'हमारा इंजन अपनी तालिकाएँ इन योगों से जाँचता है। वह एक असली कुंडली पर एक स्वतंत्र लाइब्रेरी से भी राशि दर राशि मेल खाता है।'),
      p('These are the standard tables of the Parashari system. We have not yet tied each row to its verse in our edition.',
        'ये पाराशरी पद्धति की मानक तालिकाएँ हैं। हमने अभी हर पंक्ति को अपने संस्करण के श्लोक से नहीं जोड़ा है।'),
    ] },
    { h: T('The reductions, BPHS Vol II chs 67-69', 'शोधन, BPHS खंड 2 अध्याय 67-69'), body: [
      list([
        'Trikona Shodhana (ch.67). The signs fall in four groups of three. In each group the smallest number is taken from all three.',
        'Ekadhipatya Shodhana (ch.68 vv.1-5). Six rules reduce the two signs that one planet owns. Kark and Singh are left unchanged.',
        'Pinda (ch.69 vv.1-4). Each reduced number is multiplied by a measure of its sign, and of a planet sitting there.',
      ], [
        'त्रिकोण शोधन (अध्याय 67)। राशियाँ तीन तीन के चार समूहों में आती हैं। हर समूह में सबसे छोटी संख्या तीनों से घटाई जाती है।',
        'एकाधिपत्य शोधन (अध्याय 68 श्लोक 1-5)। छह नियम एक ग्रह की दो राशियों को घटाते हैं। कर्क और सिंह वैसे ही रहते हैं।',
        'पिंड (अध्याय 69 श्लोक 1-4)। हर घटी संख्या को उसकी राशि के माप से गुणा करते हैं, और वहाँ बैठे ग्रह के माप से भी।',
      ]),
      p('The printed edition disagrees with itself in places. Its prose gives Makar a measure of 6, but its table and worked example use 5.',
        'छपा संस्करण कुछ जगह अपने से ही असहमत है। उसका गद्य मकर का माप 6 देता है, पर उसकी तालिका और उदाहरण 5 लेते हैं।'),
      p('Its illustration for ch.68 does not follow the six rules printed above it. Our engine follows the rules and reproduces the worked chart of chs 67 and 69.',
        'अध्याय 68 का उसका उदाहरण ऊपर छपे छह नियमों का पालन नहीं करता। हमारा इंजन नियमों का पालन करता है और अध्याय 67 और 69 की हल की गई कुंडली दोहराता है।'),
    ] },
    { h: T('How the site uses it', 'साइट इसका उपयोग कैसे करती है'), body: [
      ours('Our projection grades a planet\'s passage through a sign by that sign\'s bindus in the planet\'s table. This use is our step, and we claim no verse for it.',
        'हमारा प्रक्षेपण किसी ग्रह के राशि से गुज़रने को उस ग्रह की तालिका में उस राशि के बिंदुओं से आँकता है। यह उपयोग हमारा कदम है, और हम इसके लिए कोई श्लोक नहीं बताते।'),
    ] },
  ],
  refs: [[REF.bphs2, 'chs 67-69 (pp.872-880) for the reductions and the worked chart']],
  related: ['learn/graha-drishti', 'learn/vimshottari-dasha'],
}

// ══════════════════════════════════════════════════════════════════════════════════════════════
//  /tools/kundli-matching
// ══════════════════════════════════════════════════════════════════════════════════════════════
const AKD = DATA.ashtakoota
const verse = (n) => AKD.verses[String(n)]
const mcCite = (n) => `${verse(n).citation}, p.${verse(n).page}`
const matching = {
  slug: 'tools/kundli-matching',
  title: T('Kundli matching (36 Guna Milan) from Muhurta Chintamani, verse by verse', 'कुंडली मिलान (36 गुण): मुहूर्त चिंतामणि से, श्लोक दर श्लोक'),
  desc: T('A free Ashtakoota kundli matching tool. Every Koota is traced to Muhurta Chintamani ch.6, and every point to the translator\'s notes, with the printed book\'s faults declared.',
    'मुफ़्त अष्टकूट कुंडली मिलान। हर कूट मुहूर्त चिंतामणि अध्याय 6 से, और हर गुण अनुवादक की टिप्पणियों से जुड़ा है, छपी पुस्तक की त्रुटियाँ बताई गई हैं।'),
  h1: T('Kundli matching: the 36 Gunas, traced verse by verse', 'कुंडली मिलान: 36 गुण, श्लोक दर श्लोक'),
  tool: { href: '/match', label: T('Match two charts', 'दो कुंडलियाँ मिलाएँ') },
  sections: [
    { h: T('What the tool does', 'यह टूल क्या करता है'), body: [
      p('It compares two birth charts in three sections. The sections are never added together.',
        'यह दो जन्म कुंडलियों की तुलना तीन भागों में करता है। इन भागों को कभी जोड़ा नहीं जाता।'),
      list([
        'The eight Kootas of Muhurta Chintamani ch.6, out of 36.',
        'Mangal dosh for each person, from BPHS ch.80 vv.47-49. It carries no score.',
        'The D1 and D9 charts side by side: the 7th house, its lord, Shukr, Guru and the D9 Lagn. It carries no score.',
      ], [
        'मुहूर्त चिंतामणि अध्याय 6 के आठ कूट, 36 में से।',
        'हर व्यक्ति का मंगल दोष, BPHS अध्याय 80 श्लोक 47-49 से। इसका कोई अंक नहीं।',
        'D1 और D9 कुंडलियाँ साथ साथ: सातवाँ भाव, उसका स्वामी, शुक्र, गुरु और D9 लग्न। इसका कोई अंक नहीं।',
      ]),
      p('There is no overall compatibility percentage. These methods come from different traditions, and the tool keeps them apart.',
        'कोई कुल अनुकूलता प्रतिशत नहीं है। ये विधियाँ अलग परंपराओं से हैं, और टूल इन्हें अलग रखता है।'),
      p('These are cultural and interpretive systems. They are not scientifically tested predictors.',
        'ये सांस्कृतिक और व्याख्या की पद्धतियाँ हैं। ये वैज्ञानिक रूप से परखे गए भविष्य सूचक नहीं हैं।'),
      p('The matching engine receives only the two Moon longitudes. The birth details go to the chart engine, as for any chart.',
        'मिलान इंजन को केवल दोनों चंद्र के अंश मिलते हैं। जन्म विवरण किसी भी कुंडली की तरह कुंडली इंजन को जाते हैं।'),
    ] },
    { h: T('The eight Kootas and their points', 'आठ कूट और उनके गुण'), body: [
      { table: { head: T(['Koota', 'Points', 'Verse'], ['कूट', 'गुण', 'श्लोक']),
        rows: (l) => AKD.kootas.map((k) => [AKD.names[k.key][l], String(k.points), k.verses.map((v) => `6.${v}`).join(', ')]),
        caption: T(`The points are the translator's note (p.${AKD.notes.points.page}). The verses give the classes and the rules, not the points.`, `गुण अनुवादक की टिप्पणी है (पृ. ${AKD.notes.points.page})। श्लोक वर्ग और नियम देते हैं, गुण नहीं।`) } },
      p('The 36 total is the plain sum of the eight. An exception in the text is listed with its condition and never changes the total.',
        '36 का योग आठों का सीधा जोड़ है। ग्रंथ का कोई अपवाद उसकी शर्त के साथ बताया जाता है और योग कभी नहीं बदलता।'),
    ] },
    { h: T('What each verse says', 'हर श्लोक क्या कहता है'), body: [
      ...[21, 22, 23, 24, 25, 26, 27, 28, 29, 32, 33, 37].map((n) => passage(mcCite(n), verse(n).gist.en, verse(n).gist.hi, { ours: true })),
      p('Three verses speak of a death or the loss of children. They are shown below only if you open them.',
        'तीन श्लोक मृत्यु या संतान की हानि की बात करते हैं। वे नीचे तभी दिखते हैं जब आप उन्हें खोलें।'),
      ...[30, 31, 34].map((n) => passage(mcCite(n), verse(n).gist.en, verse(n).gist.hi, { ours: true, sensitive: true })),
    ] },
    { h: T('The score bands', 'अंकों की श्रेणियाँ'), body: [
      passage(`Sharma's note, p.${AKD.notes.bands.page}`, AKD.notes.bands.en, AKD.notes.bands.hi, { ours: true }),
      passage(`Sharma's note, p.${AKD.notes.bands_bad_bhakoot.page}`, AKD.notes.bands_bad_bhakoot.en, AKD.notes.bands_bad_bhakoot.hi, { ours: true }),
    ] },
    { h: T('Faults in the printed book', 'छपी पुस्तक की त्रुटियाँ'), body: [
      p('The translation\'s tables have printing faults. The tool declares each one in the result it affects.',
        'अनुवाद की तालिकाओं में छपाई की त्रुटियाँ हैं। टूल हर त्रुटि उस परिणाम में बताता है जिस पर उसका असर है।'),
      list([
        'In the Yoni table two rows are printed one cell to the right.',
        'The Yoni table scores one pair of great enemies 1, though the note scores great enemies 0. The note is followed.',
        'The Graha-maitri note and its own table disagree on two scores. The table is used and the note\'s value is shown beside it.',
        'The verse and the Vashya table disagree on which half of Dhanu is human. Both readings are shown.',
      ], [
        'योनि तालिका में दो पंक्तियाँ एक खाना दाईं ओर खिसकी छपी हैं।',
        'योनि तालिका महावैरी के एक जोड़े को 1 देती है, जबकि टिप्पणी महावैर को 0 देती है। टिप्पणी मानी जाती है।',
        'ग्रह मैत्री की टिप्पणी और उसकी अपनी तालिका दो अंकों पर असहमत हैं। तालिका ली जाती है और टिप्पणी का मान साथ दिखाया जाता है।',
        'श्लोक और वश्य तालिका इस पर असहमत हैं कि धनु का कौन सा आधा मनुष्य है। दोनों पाठ दिखाए जाते हैं।',
      ]),
    ] },
    { h: T('What this text does not discuss', 'यह ग्रंथ किसकी चर्चा नहीं करता'), body: [
      p(AKD.silent.en, AKD.silent.hi),
      p('Mangal dosh is therefore taken from BPHS ch.80, as its own section. When both people have it, vv.48-49 say it has no effect.',
        'इसलिए मंगल दोष BPHS अध्याय 80 से, अपने अलग भाग में लिया जाता है। जब दोनों में हो, श्लोक 48-49 कहते हैं कि उसका कोई प्रभाव नहीं।'),
    ] },
  ],
  refs: [[REF.mc, 'vv.21-37, pp.156-176 (verses, the translator\'s notes and tables)'], [REF.bphs2, 'ch.80 vv.47-49']],
  related: ['learn/nakshatra', 'learn/navamsa-d9'],
}

// ══════════════════════════════════════════════════════════════════════════════════════════════
//  /tools/panchang
// ══════════════════════════════════════════════════════════════════════════════════════════════
const panchang = {
  slug: 'tools/panchang',
  title: T('Panchang for your city: tithi, vaar, Nakshatr, yog and karan at sunrise', 'आपके शहर का पंचांग: सूर्योदय पर तिथि, वार, नक्षत्र, योग और करण'),
  desc: T('What the five limbs of the Panchang are, how this site computes them at sunrise for your place, and why the same date differs between cities.',
    'पंचांग के पाँच अंग क्या हैं, यह साइट उन्हें आपके स्थान के सूर्योदय पर कैसे निकालती है, और एक ही तारीख अलग शहरों में अलग क्यों होती है।'),
  h1: T('Panchang: the five limbs of the day', 'पंचांग: दिन के पाँच अंग'),
  tool: { href: '/pooja/calendar', label: T('See the Panchang calendar for your city', 'अपने शहर का पंचांग देखें') },
  sections: [
    { h: T('The five limbs', 'पाँच अंग'), body: [
      p('The tool works out each limb at sunrise at your place. Sunrise begins the Hindu day.',
        'टूल हर अंग आपके स्थान के सूर्योदय पर निकालता है। सूर्योदय से हिंदू दिन शुरू होता है।'),
      { table: { head: T(['Limb', 'How our engine counts it', 'How many'], ['अंग', 'हमारा इंजन कैसे गिनता है', 'कितने']), rows: (l) => (l === 'hi' ? [
        ['तिथि', 'चंद्र सूर्य से जितना आगे है, उसका हर 12°', '30, दो पक्षों में'],
        ['वार', 'सूर्योदय की स्थानीय तारीख का दिन', '7'],
        ['नक्षत्र', 'चंद्र का निरयण अंश, 13°20′ के भागों में', '27'],
        ['योग', 'सूर्य और चंद्र के अंशों का योग, 13°20′ के भागों में', '27'],
        ['करण', 'आधी तिथि', '11 नाम: 7 चलते, 4 स्थिर'],
      ] : [
        ['Tithi', 'Each 12° that the Moon is ahead of the Sun', '30, in two fortnights'],
        ['Vaar', 'The weekday of the local date at sunrise', '7'],
        ['Nakshatr', 'The Moon\'s sidereal longitude, in parts of 13°20′', '27'],
        ['Yog', 'The sum of the Sun\'s and the Moon\'s longitudes, in parts of 13°20′', '27'],
        ['Karan', 'Half a tithi', '11 names: 7 that repeat, 4 fixed'],
      ]) } },
      ours('The table describes our engine. It uses the sidereal zodiac with the Lahiri ayanamsha, as the birth chart does.',
        'तालिका हमारे इंजन का वर्णन है। यह जन्म कुंडली की तरह निरयण राशिचक्र और लाहिरी अयनांश लेता है।'),
    ] },
    { h: T('Why the place matters', 'स्थान क्यों मायने रखता है'), body: [
      p('Sunrise comes at a different time in each city. So the tithi or Nakshatr at sunrise can differ for the same date.',
        'हर शहर में सूर्योदय अलग समय पर होता है। इसलिए एक ही तारीख को सूर्योदय की तिथि या नक्षत्र अलग हो सकता है।'),
      p('This is why a festival can fall on different dates in different places.',
        'इसी कारण कोई त्योहार अलग स्थानों पर अलग तारीख को पड़ सकता है।'),
    ] },
    { h: T('The day\'s time windows', 'दिन की समय अवधियाँ'), body: [
      p('Daytime from sunrise to sunset is split into eight equal parts. Rahu Kaal, Yamaganda and Gulika each take one part, set by the weekday.',
        'सूर्योदय से सूर्यास्त तक का दिन आठ बराबर भागों में बँटता है। राहु काल, यमगंड और गुलिक हर एक एक भाग लेते हैं, जो वार से तय होता है।'),
      p('Abhijit is the 8th of the 15 muhurtas of daytime. Brahma muhurta is the 14th of the 15 muhurtas of the night.',
        'अभिजित दिन के 15 मुहूर्तों में आठवाँ है। ब्रह्म मुहूर्त रात के 15 मुहूर्तों में चौदहवाँ है।'),
      ours('These follow the common almanac tables. We have not registered a verse for them, so the tool shows them as the almanac convention.',
        'ये सामान्य पंचांग तालिकाओं के अनुसार हैं। हमने इनके लिए कोई श्लोक दर्ज नहीं किया है, इसलिए टूल इन्हें पंचांग की परंपरा के रूप में दिखाता है।'),
    ] },
    { h: T('The month', 'मास'), body: [
      p('The tool names the lunar month from new moon to new moon. In the north the dark fortnight carries the next month\'s name, and the tool shows that name too.',
        'टूल चंद्र मास को अमावस्या से अमावस्या तक गिनता है। उत्तर में कृष्ण पक्ष अगले मास के नाम से जाना जाता है, और टूल वह नाम भी दिखाता है।'),
    ] },
  ],
  refs: [],
  related: ['learn/nakshatra', 'tools/kundli-matching'],
}

// ══════════════════════════════════════════════════════════════════════════════════════════════
//  /learn/nakshatra and /learn/nakshatra/<name>: 27 pages, each from its own registered passages
// ══════════════════════════════════════════════════════════════════════════════════════════════
const NAKS = DATA.nakshatras
const nakName = (l, n) => (l === 'hi' ? NAK_HI[n.name] : n.name)
const signsOf = (l, n) => n.signs.map((s) => (l === 'hi' ? RASI.hi[s] : RASI.en[s])).join(l === 'hi' ? ' और ' : ' and ')

const nakHub = {
  slug: 'learn/nakshatra',
  title: T('The 27 Nakshatrs: span, Dasha lord, Gana, Yoni and Nadi', '27 नक्षत्र: विस्तार, दशा स्वामी, गण, योनि और नाड़ी'),
  desc: T('All 27 Nakshatrs with their degrees, their Vimsottari lord from BPHS ch.46, and their Gana, Yoni and Nadi from Muhurta Chintamani ch.6.',
    'सभी 27 नक्षत्र, उनके अंश, BPHS अध्याय 46 से विंशोत्तरी स्वामी, और मुहूर्त चिंतामणि अध्याय 6 से गण, योनि और नाड़ी।'),
  h1: T('The 27 Nakshatrs', '27 नक्षत्र'),
  tool: { href: '/', label: T('Find your birth Nakshatr', 'अपना जन्म नक्षत्र जानें') },
  sections: [
    { h: T('Each Nakshatr in one table', 'हर नक्षत्र एक तालिका में'), body: [
      p('The 27 Nakshatrs divide the sidereal zodiac into equal parts of 13°20′. Each part has four padas of 3°20′.',
        '27 नक्षत्र निरयण राशिचक्र को 13°20′ के बराबर भागों में बाँटते हैं। हर भाग में 3°20′ के चार पाद हैं।'),
      p('Your birth Nakshatr is the one the Moon was in when you were born. Click a name to read what the texts say about it.',
        'आपका जन्म नक्षत्र वह है जिसमें आपके जन्म के समय चंद्र था। किसी नाम पर क्लिक करें और पढ़ें कि ग्रंथ उसके बारे में क्या कहते हैं।'),
      { table: { head: T(['#', 'Nakshatr', 'Span', 'Lord', 'Gana', 'Yoni', 'Nadi'], ['#', 'नक्षत्र', 'विस्तार', 'स्वामी', 'गण', 'योनि', 'नाड़ी']),
        rows: (l) => NAKS.map((n) => [String(n.index + 1), { href: `/learn/nakshatra/${slugOf(n.name)}`, text: nakName(l, n) },
          `${l === 'hi' ? RASI.hi[Math.floor(n.start / 30)] : RASI.en[Math.floor(n.start / 30)]} ${inSign(n.start)}`, GRAHA[n.lord][l], cls(l, n.gana), cls(l, n.yoni), cls(l, n.nadi)]),
        caption: T('Lord: BPHS Vol II ch.46 vv.12-14. Gana, Yoni and Nadi: Muhurta Chintamani 6.29, 6.25 and 6.34.', 'स्वामी: BPHS खंड 2 अध्याय 46 श्लोक 12-14। गण, योनि और नाड़ी: मुहूर्त चिंतामणि 6.29, 6.25 और 6.34।') } },
    ] },
  ],
  refs: [[REF.bphs2, 'ch.46 vv.12-14'], [REF.mc, 'vv.25, 29 and 34'], [REF.hs, 'vv.1-27'], [REF.bj, 'stanzas 5-14']],
  related: ['learn/vimshottari-dasha', 'tools/kundli-matching'],
}

function nakPage(n) {
  const i = n.index, prev = NAKS[(i + 26) % 27], next = NAKS[(i + 1) % 27]
  const years = V.find((v) => v.key === n.lord).years
  const hs = n.hora_sara, bj = n.brihat_jataka
  const across = n.signs.length > 1
  const texts = [
    bj ? passage(bj.citation, bj.gist, null, { note: bj.note })
      : p(`The Brihat Jataka stanza for ${n.name} is not shown. ${DATA.bj_missing}`, `${NAK_HI[n.name]} पर बृहत् जातक का श्लोक नहीं दिखाया गया। हमारे संस्करण की स्कैन प्रति में छपा पृष्ठ 186 नहीं है, जिसमें अश्विनी से पुनर्वसु तक के श्लोक हैं।`),
    passage(hs.citation, hs.gist, null, { note: hs.note, sensitive: hs.sensitive }),
  ]
  return {
    slug: `learn/nakshatra/${slugOf(n.name)}`,
    title: T(`${n.name} Nakshatr: span, lord ${GRAHA[n.lord].en}, and what Hora Sara${bj ? ' and Brihat Jataka say' : ' says'}`,
      `${NAK_HI[n.name]} नक्षत्र: विस्तार, स्वामी ${GRAHA[n.lord].hi}, और ग्रंथ क्या कहते हैं`),
    desc: T(`${n.name} is Nakshatr ${i + 1} of 27, from ${RASI.en[Math.floor(n.start / 30)]} ${inSign(n.start)}. Its Dasha lord is ${GRAHA[n.lord].en}. The birth description in ${bj ? 'Hora Sara 28 and Brihat Jataka 16' : 'Hora Sara 28'}, cited.`,
      `${NAK_HI[n.name]} 27 में से ${hiOrd(i + 1)} नक्षत्र है, ${RASI.hi[Math.floor(n.start / 30)]} ${inSign(n.start)} से। दशा स्वामी ${GRAHA[n.lord].hi}। होरा सार ${bj ? 'और बृहत् जातक ' : ''}में जन्म का वर्णन, संदर्भ सहित।`),
    h1: T(`${n.name} Nakshatr`, `${NAK_HI[n.name]} नक्षत्र`),
    crumb: 'learn/nakshatra',
    tool: { href: '/', label: T('Cast a chart to find your birth Nakshatr', 'अपना जन्म नक्षत्र जानने के लिए कुंडली बनाएँ') },
    facts: (l) => [
      [l === 'hi' ? 'क्रम' : 'Number', `${i + 1} / 27`],
      [l === 'hi' ? 'विस्तार' : 'Span', `${dms(n.start)} – ${dms(n.end)}`],
      [l === 'hi' ? 'राशि' : 'Raashi', signsOf(l, n)],
      [l === 'hi' ? 'दशा स्वामी' : 'Dasha lord', `${GRAHA[n.lord][l]} · ${years} ${l === 'hi' ? 'वर्ष' : 'years'}`],
      [l === 'hi' ? 'गण' : 'Gana', cls(l, n.gana)],
      [l === 'hi' ? 'योनि' : 'Yoni', l === 'hi' ? cls(l, n.yoni) : `${cls(l, n.yoni)} (${YONI_EN[n.yoni]})`],
      [l === 'hi' ? 'नाड़ी' : 'Nadi', cls(l, n.nadi)],
    ],
    sections: [
      { h: T('Where it is', 'यह कहाँ है'), body: [
        p(`${n.name} is the ${ord(i + 1)} of the 27 Nakshatrs. It runs from ${dms(n.start)} to ${dms(n.end)} of the sidereal zodiac.`,
          `${NAK_HI[n.name]} 27 नक्षत्रों में ${hiOrd(i + 1)} है। यह निरयण राशिचक्र में ${dms(n.start)} से ${dms(n.end)} तक है।`),
        across
          ? p(`It falls across two signs, ${signsOf('en', n)}. Its padas are split between them.`, `यह दो राशियों में फैला है, ${signsOf('hi', n)}। इसके पाद दोनों में बँटे हैं।`)
          : p(`All four of its padas fall in ${rasiName('en', n.signs[0])}.`, `इसके चारों पाद ${RASI.hi[n.signs[0]]} में हैं।`),
        { table: { head: T(['Pada', 'Starts at', 'Sign'], ['पाद', 'आरंभ', 'राशि']),
          rows: (l) => n.padas.map((q) => [String(q.pada), `${l === 'hi' ? RASI.hi[q.sign] : RASI.en[q.sign]} ${inSign(q.start)}`, l === 'hi' ? RASI.hi[q.sign] : RASI.en[q.sign]]) } },
        p(`Before it comes ${prev.name}. After it comes ${next.name}.`, `इससे पहले ${NAK_HI[prev.name]} आता है। इसके बाद ${NAK_HI[next.name]} आता है।`),
      ] },
      { h: T('Its Dasha lord', 'इसका दशा स्वामी'), body: [
        p(`BPHS Vol II ch.46 vv.12-14 gives ${n.name} to ${GRAHA[n.lord].en}. A person born with the Moon here starts life in the Maha-Dasha of ${GRAHA[n.lord].en}.`,
          `BPHS खंड 2 अध्याय 46 श्लोक 12-14 ${NAK_HI[n.name]} को ${GRAHA[n.lord].hi} का बताते हैं। जिसके जन्म के समय चंद्र यहाँ हो, उसका जीवन ${GRAHA[n.lord].hi} की महादशा से शुरू होता है।`),
        p(`${GRAHA[n.lord].en} rules ${years} years of the 120-year cycle. How much of it is left at birth depends on how far the Moon has gone through ${n.name}.`,
          `${GRAHA[n.lord].hi} 120 वर्ष के चक्र में ${years} वर्ष का स्वामी है। जन्म के समय उसमें से कितना बचा है, यह इस पर निर्भर है कि चंद्र ${NAK_HI[n.name]} में कितना आगे जा चुका है।`),
      ] },
      { h: T('Its classes in Kundli matching', 'कुंडली मिलान में इसके वर्ग'), body: [
        p(`Muhurta Chintamani 6.29 puts ${n.name} in the ${cls('en', n.gana)} Gana. Verse 6.25 gives it the ${cls('en', n.yoni)} Yoni. Verse 6.34 puts it in the ${cls('en', n.nadi)} Nadi.`,
          `मुहूर्त चिंतामणि 6.29 ${NAK_HI[n.name]} को ${cls('hi', n.gana)} गण में रखता है। श्लोक 6.25 इसे ${cls('hi', n.yoni)} योनि देता है। श्लोक 6.34 इसे ${cls('hi', n.nadi)} नाड़ी में रखता है।`),
        p('These classes are used when two charts are matched. They are not a description of the person.',
          'ये वर्ग दो कुंडलियों के मिलान में काम आते हैं। ये व्यक्ति का वर्णन नहीं हैं।'),
        p(`BPHS Vol I ch.6 vv.24-26 list the deities of the 27 parts of the D27 in Nakshatr order. The ${ord(i + 1)} is ${n.deity}.`,
          `BPHS खंड 1 अध्याय 6 श्लोक 24-26 D27 के 27 भागों के देवता नक्षत्र क्रम में बताते हैं। ${hiOrd(i + 1)} ${DEITY_DEV[n.deity] || n.deity} है।`),
      ] },
      { h: T('What the texts say about a person born in it', 'इसमें जन्मे व्यक्ति के बारे में ग्रंथ क्या कहते हैं'), body: [
        p(`These are descriptions of a person whose Moon is in ${n.name} at birth. Each is our close rendering of the named translation, kept whole.`,
          `ये उस व्यक्ति के वर्णन हैं जिसके जन्म के समय चंद्र ${NAK_HI[n.name]} में हो। हर एक नामित अनुवाद का हमारा निकट रूपांतर है, पूरा रखा गया।`),
        ...texts,
        passage(DATA.bj_strength_note.citation, DATA.bj_strength_note.gist, null, { ours: true }),
      ] },
      { h: T('What the texts do not say', 'ग्रंथ क्या नहीं कहते'), body: [
        p('These passages describe the Moon\'s Nakshatr only. Our registered texts give no results for another planet placed in a Nakshatr.',
          'ये अंश केवल चंद्र के नक्षत्र का वर्णन करते हैं। हमारे दर्ज ग्रंथ किसी और ग्रह के नक्षत्र में होने का फल नहीं देते।'),
        p('No passage here dates an event or a lifespan. A chart is read as a whole, and one passage is never a verdict on a person.',
          'यहाँ कोई अंश किसी घटना या आयु की तिथि नहीं देता। कुंडली पूरी पढ़ी जाती है, और एक अंश किसी व्यक्ति पर निर्णय नहीं है।'),
      ] },
    ],
    refs: [[REF.bphs2, 'ch.46 vv.12-14'], [REF.bphs1, 'ch.6 vv.24-26 (pp.78-79)'], [REF.mc, 'vv.25, 29, 34'], [REF.hs, `v.${i + 1}`],
      ...(bj ? [[REF.bj, `stanza ${bj.citation.split('.').pop()}`]] : [])],
    related: ['learn/nakshatra', `learn/nakshatra/${slugOf(prev.name)}`, `learn/nakshatra/${slugOf(next.name)}`, 'tools/kundli-matching'],
    relatedLabel: { [`learn/nakshatra/${slugOf(prev.name)}`]: T(`${prev.name} (before)`, `${NAK_HI[prev.name]} (पहले)`), [`learn/nakshatra/${slugOf(next.name)}`]: T(`${next.name} (after)`, `${NAK_HI[next.name]} (बाद)`) },
  }
}
function ord(n) { const s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]) }

// ══════════════════════════════════════════════════════════════════════════════════════════════
const learnHub = {
  slug: 'learn',
  title: T('Learn Vedic astrology from the texts: Dasha, Navamsa, aspects, Nakshatrs', 'ग्रंथों से वैदिक ज्योतिष सीखें: दशा, नवांश, दृष्टि, नक्षत्र'),
  desc: T('Short, cited guides to Vimsottari Dasha, the Navamsa, Graha Drishti, Ashtakavarga and the 27 Nakshatrs, each with a free tool.',
    'विंशोत्तरी दशा, नवांश, ग्रह दृष्टि, अष्टकवर्ग और 27 नक्षत्रों पर छोटे, संदर्भ सहित लेख, हर एक के साथ मुफ़्त टूल।'),
  h1: T('Learn from the texts', 'ग्रंथों से सीखें'),
  tool: { href: '/', label: T('Make a birth chart', 'जन्म कुंडली बनाएँ') },
  sections: [
    { h: T('How these pages are written', 'ये पेज कैसे लिखे गए हैं'), body: [
      p('Every rule on these pages names the text and verse it comes from. Where a text is silent, the page says so.',
        'इन पेजों का हर नियम उस ग्रंथ और श्लोक का नाम बताता है जिससे वह आया है। जहाँ ग्रंथ चुप है, पेज यह बताता है।'),
      p('Our own steps are marked as ours. Nothing is sold, and no remedy is prescribed.',
        'हमारे अपने कदम हमारे बताए गए हैं। कुछ भी बेचा नहीं जाता, और कोई उपाय नहीं बताया जाता।'),
    ] },
  ],
  hubList: ['learn/astronomy', 'learn/planets-and-signs', 'learn/planet-friendship', 'learn/aspects-and-degrees', 'learn/read-a-chart', 'learn/vimshottari-dasha', 'learn/navamsa-d9', 'learn/graha-drishti', 'learn/ashtakavarga', 'learn/nakshatra', 'tools/dasha-calculator', 'tools/kundli-matching', 'tools/panchang'],
  refs: [],
  related: [],
}

const LESSONS = lessons({ DATA, T, GRAHA, RASI, NAK_HI, dms, REF, p, ours, list, passage, cls, YONI_EN, slugOf, DEITY_DEV })

export const PAGES = [learnHub, ...LESSONS, vimshottari, navamsa, drishti, ashtakavarga, nakHub, ...NAKS.map(nakPage), dashaCalc, matching, panchang]
