/**
 * The Yog and Rin tab: what Lal Kitab (1952) says about rin, and a check of remedy advice against the book.
 *
 * Owner, 2026-12-08: "remedies is not i want to sell but i want to always cross check what others
 * recommending so that we can remain authentic". Choices: public and check-only; Lal Kitab + the classical
 * texts, Ravan Samhita labelled as a modern compilation (not mapped yet).
 *
 * SOURCE. Pt. Roop Chand Joshi, Lal Kitab, 1952 Urdu edition (archive.org scans, read page by page) and
 * N.K. Bhardwaj's Hindi transliteration of pp.1-234. Page numbers are the BOOK's own. The reading notes,
 * with every page and every uncertain reading marked (?), are docs/lalkitab-1952-notes.md.
 *
 * RULES (test_lalkitab.mjs pins them):
 *   - Every line is OUR paraphrase with the book's page. The book's text is never copied.
 *   - Nothing is prescribed. The tab says what the book contains and what it does not, so a reader can
 *     check advice they were given. No "do this", no fee, nothing sold.
 *   - The results the book attaches to the charity warnings speak of children and death. They are NOT
 *     carried here at all: only the charity, the placement and the page.
 *   - Lal Kitab counts houses from the Lagn, one sign a house. That is the chart's whole-sign bhava.
 *   - The book has no chapter of nine rins. The tab says so and lists no rin the book does not state.
 */

export const LK_SOURCE = {
  en: 'Lal Kitab, 1952 Urdu edition (Pt. Roop Chand Joshi). Pages are the book’s own.',
  hi: 'लाल किताब, 1952 का उर्दू संस्करण (पं. रूपचंद जोशी)। पृष्ठ पुस्तक के अपने हैं।',
}

export const EN_ORD = (n) => `${n}${n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'}`
const HI_ORD = (n) => ({ 1: 'पहले', 2: 'दूसरे', 3: 'तीसरे', 4: 'चौथे', 5: 'पाँचवें', 6: 'छठे', 7: 'सातवें', 8: 'आठवें', 9: 'नौवें', 10: 'दसवें', 11: 'ग्यारहवें', 12: 'बारहवें' }[n] || `${n}वें`)

const NAME = {
  sun: { en: 'Surya', hi: 'सूर्य' }, moon: { en: 'Chandra', hi: 'चंद्र' }, mars: { en: 'Mangal', hi: 'मंगल' },
  mercury: { en: 'Budh', hi: 'बुध' }, jupiter: { en: 'Guru', hi: 'गुरु' }, venus: { en: 'Shukr', hi: 'शुक्र' },
  saturn: { en: 'Shani', hi: 'शनि' }, rahu: { en: 'Rahu', hi: 'राहु' }, ketu: { en: 'Ketu', hi: 'केतु' },
}
export const NINE = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'rahu', 'ketu']

export const INTRO = {
  en: [
    'This tab lists the Yogs your chart forms and what Lal Kitab says about rin.',
    'It also lets you check remedy advice against the book itself.',
    'We prescribe nothing and sell nothing. Each line gives the book’s page so you can look it up.',
  ],
  hi: [
    'यह भाग आपकी कुंडली के योग और ऋण के बारे में लाल किताब का कथन दिखाता है।',
    'इससे आप किसी के बताए उपाय को स्वयं पुस्तक से मिला सकते हैं।',
    'हम कोई उपाय नहीं बताते और कुछ नहीं बेचते। हर पंक्ति के साथ पुस्तक का पृष्ठ है, ताकि आप स्वयं देख सकें।',
  ],
}

/** What the 1952 book says about rin, and what it does not. Static facts, each with its page. */
export const RIN_FACTS = [
  { p: '154', en: 'A remedy for pitri-rin or matri-rin is done by the whole family. It runs 43 weeks, once a week.',
    hi: 'पितृ-ऋण या मातृ-ऋण का उपाय पूरा परिवार मिलकर करता है। यह 43 सप्ताह तक, सप्ताह में एक बार होता है।' },
  { p: '159', en: 'When pitri-rin has made Ketu bad, the book names feeding 100 dogs on one day, before sunset.',
    hi: 'जब पितृ-ऋण से केतु खराब हो, तो पुस्तक एक ही दिन सूर्यास्त से पहले 100 कुत्तों को भोजन देना बताती है।' },
  { p: '161', en: 'The book calls pitri-rin a family sin. It says the matter is described elsewhere.',
    hi: 'पुस्तक पितृ-ऋण को खानदानी पाप कहती है। वह कहती है कि इसका वर्णन अलग से है।' },
  { p: '161', en: 'For a planet ruined by pitri-rin, the book gives an order. The lord of the empty house comes first and Budh comes last.',
    hi: 'पितृ-ऋण से बिगड़े ग्रह के लिए पुस्तक एक क्रम देती है। खाली घर का स्वामी पहले आता है और बुध सबसे बाद में।' },
  { p: '1099', en: 'In the chapter on income, the book says pitri-rin is Rahu itself.',
    hi: 'आय वाले अध्याय में पुस्तक कहती है कि पितृ-ऋण स्वयं राहु है।' },
]

export const RIN_ABSENT = {
  en: [
    'The 1952 book has no chapter of nine rins.',
    'Lists of nine rins, each set by planets in houses, are not in this edition.',
    'Pitri-rin is named on a few pages only. We found no heading for dosh in it.',
  ],
  hi: [
    '1952 की पुस्तक में नौ ऋणों का कोई अध्याय नहीं है।',
    'भावों में ग्रहों से बने नौ ऋणों की सूचियाँ इस संस्करण में नहीं हैं।',
    'पितृ-ऋण का नाम केवल कुछ पृष्ठों पर है। हमें इसमें दोष का कोई शीर्षक नहीं मिला।',
  ],
}

const houseOf = (chart) => Object.fromEntries((chart?.grahas || []).map((g) => [g.key, g.bhava]))
const inHouse = (H, k, n) => H[k] === n

const placed = (keys, H, l) => keys.map((k) => (l === 'hi' ? `${NAME[k].hi} ${HI_ORD(H[k])} भाव में` : `${NAME[k].en} in the ${EN_ORD(H[k])}`))
const joinList = (xs, l) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} ${l === 'hi' ? 'और' : 'and'} ${xs[xs.length - 1]}`)

/**
 * The two conditions the book states that touch rin and can be read from the chart.
 * Each: { id, p, rule, chart, met } with rule and chart as { en, hi }.
 */
export function rinChecks(chart) {
  const H = houseOf(chart)
  if (!Object.keys(H).length) return []
  const out = []
  {
    const hits = ['mercury', 'venus', 'rahu', 'saturn'].filter((k) => [2, 5, 9, 12].includes(H[k]))
    out.push({
      id: 'guru-weak', p: '250',
      rule: {
        en: 'The book’s condition for Guru’s weak state is Budh, Shukr, Rahu or Shani in the 2nd, 5th, 9th or 12th house. Many later books call this pitri-rin. The 1952 book does not use that word here.',
        hi: 'पुस्तक में गुरु की मंदी हालत की शर्त है कि बुध, शुक्र, राहु या शनि दूसरे, पाँचवें, नौवें या बारहवें भाव में हों। बाद की कई पुस्तकें इसे पितृ-ऋण कहती हैं। 1952 की पुस्तक यहाँ यह शब्द नहीं लेती।',
      },
      met: hits.length > 0,
      chart: hits.length
        ? { en: `Your chart meets it: ${joinList(placed(hits, H, 'en'), 'en')}.`, hi: `आपकी कुंडली में यह शर्त है: ${joinList(placed(hits, H, 'hi'), 'hi')}।` }
        : { en: 'Your chart does not meet it. None of the four sits in those houses.', hi: 'आपकी कुंडली में यह शर्त नहीं है। इन चारों में से कोई उन भावों में नहीं है।' },
    })
  }
  {
    const met = inHouse(H, 'ketu', 6) && inHouse(H, 'rahu', 12)
    out.push({
      id: 'rahu-ketu', p: '1099', unsure: true,
      rule: {
        en: 'The book says pitri-rin weighs on savings with Ketu in the 6th and Rahu in the 12th. Part of this page is hard to read.',
        hi: 'पुस्तक कहती है कि केतु छठे और राहु बारहवें भाव में हो तो पितृ-ऋण बचत पर भारी पड़ता है। इस पृष्ठ का कुछ भाग पढ़ना कठिन है।',
      },
      met,
      chart: met
        ? { en: 'Your chart meets it. Ketu is in the 6th and Rahu in the 12th.', hi: 'आपकी कुंडली में यह शर्त है। केतु छठे और राहु बारहवें भाव में हैं।' }
        : { en: `Your chart does not meet it. Ketu is in the ${EN_ORD(H.ketu)} and Rahu in the ${EN_ORD(H.rahu)}.`,
            hi: `आपकी कुंडली में यह शर्त नहीं है। केतु ${HI_ORD(H.ketu)} और राहु ${HI_ORD(H.rahu)} भाव में हैं।` },
    })
  }
  return out
}

/**
 * The Khairat-nama (pp.1086-1087): public charities the book lists as harmful for one placement each.
 * Only the charity, the placement and the page travel. The book's stated results do not.
 */
export const CHARITY = [
  { id: 'water', need: [['moon', 6]],
    en: 'Water for the public, such as a well, a tank or repairing wells', hi: 'जनता के लिए पानी, जैसे कुआँ, तालाब या कुओं की मरम्मत' },
  { id: 'inn', need: [['saturn', 8]],
    en: 'An inn or rest house where travellers stay free', hi: 'सराय या धर्मशाला जहाँ यात्री मुफ्त ठहरें' },
  { id: 'coins', need: [['saturn', 1], ['jupiter', 5]],
    en: 'Copper coins to begging faqirs', hi: 'माँगने वाले फकीरों को तांबे के पैसे' },
  { id: 'worship', need: [['jupiter', 10], ['moon', 4]],
    en: 'Building a temple, mosque or gurdwara for public use', hi: 'जनता के लिए मंदिर, मस्जिद या गुरुद्वारा बनवाना' },
  { id: 'stipend', need: [['venus', 9]],
    en: 'A fixed free stipend to orphans or widows', hi: 'अनाथों या विधवाओं को बँधा हुआ मुफ्त वजीफा' },
  { id: 'bread', need: [['moon', 12]],
    en: 'Daily free bread to a religious leader, or a school with free teaching', hi: 'धार्मिक गुरु को रोज़ मुफ्त रोटी, या मुफ्त शिक्षा का स्कूल' },
  { id: 'clothes', need: [['jupiter', 7]],
    en: 'Free new clothes to the priest of a place of worship', hi: 'धर्मस्थान के पुजारी को मुफ्त नए कपड़े' },
]
export const CHARITY_PAGE = '1086-1087'

const needText = (need, l) => joinList(need.map(([k, n]) => (l === 'hi' ? `${NAME[k].hi} ${HI_ORD(n)} भाव में` : `${NAME[k].en} in the ${EN_ORD(n)}`)), l)

/** Each charity with the placement it is listed against and whether this chart has that placement. */
export function charityChecks(chart) {
  const H = houseOf(chart)
  return CHARITY.map((c) => ({
    ...c,
    when: { en: needText(c.need, 'en'), hi: needText(c.need, 'hi') },
    match: Object.keys(H).length > 0 && c.need.every(([k, n]) => H[k] === n),
  }))
}

export const CHARITY_NOTE = {
  en: [
    'The book lists these public charities as harmful for one placement each.',
    'It reads the placement from the birth chart. A year chart with the same placement counts for that year only.',
    'The book also states what the harm is. We do not show it here.',
  ],
  hi: [
    'पुस्तक इन सार्वजनिक दानों को एक-एक ग्रह-स्थिति के लिए हानिकर बताती है।',
    'वह स्थिति जन्म कुंडली से देखती है। वर्षफल में वही स्थिति हो तो केवल उस वर्ष के लिए गिनी जाती है।',
    'पुस्तक हानि का विवरण भी देती है। हम उसे यहाँ नहीं दिखाते।',
  ],
}

/** p.1086 rule 2: an exalted planet's things are not given, a debilitated planet's are not taken free. */
export function giveTake(chart) {
  const gs = (chart?.grahas || []).filter((g) => NINE.includes(g.key) && g.dignity)
  return {
    give: gs.filter((g) => g.dignity.state === 'exalted').map((g) => g.key),
    take: gs.filter((g) => g.dignity.state === 'debilitated').map((g) => g.key),
  }
}
export const GIVE_TAKE = {
  p: '1086',
  rule: {
    en: 'The book says not to give away the things of an exalted planet. It also says not to take a debilitated planet’s things free.',
    hi: 'पुस्तक कहती है कि उच्च ग्रह की वस्तुएँ दान में न दें। नीच ग्रह की वस्तुएँ किसी से मुफ्त न लें।',
  },
  basis: {
    en: 'We mark exalted and debilitated by sign. Lal Kitab may read them by house, which we have not yet checked.',
    hi: 'हम उच्च और नीच राशि से दिखाते हैं। लाल किताब इन्हें भाव से भी पढ़ सकती है, यह अभी जाँचा नहीं गया।',
  },
}

/**
 * The book's remedy kinds per planet (with pages) and what its pages do NOT contain.
 * Items are short labels, not instructions.
 */
export const PLANETS = {
  sun: { pages: '303-356', kinds: [
    { p: '303, 318-320, 347', en: 'Charity given, never taken', hi: 'दान देना, कभी न लेना' },
    { p: '324, 327', en: 'Food for the blind', hi: 'अंधों को भोजन' },
    { p: '331, 334', en: 'Jaggery to monkeys, grain to ants', hi: 'बंदरों को गुड़, चींटियों को अनाज' },
    { p: '313, 334, 336, 341', en: 'The hearth fire put out with milk', hi: 'चूल्हे की आग दूध से बुझाना' },
    { p: '311', en: 'An earthen pot of water on the south side, 40-43 days', hi: 'दक्षिण की ओर पानी का मिट्टी का घड़ा, 40-43 दिन' },
    { p: '336, 341, 350', en: 'Copper buried or let into water', hi: 'तांबा दबाना या पानी में बहाना' },
    { p: '317, 329, 333, 335', en: 'House rules such as a kitchen on the east wall', hi: 'घर के नियम, जैसे पूर्वी दीवार पर रसोई' },
  ], not: { en: 'No ruby or other gem to wear. No mantra, no havan, no fee.', hi: 'माणिक या कोई रत्न पहनना नहीं। कोई मंत्र, हवन या शुल्क नहीं।' } },
  moon: { pages: '356-A-422', kinds: [
    { p: '371, 373, 385, 388, 398, 412', en: 'Milk given free, never sold', hi: 'दूध मुफ्त देना, कभी न बेचना' },
    { p: '395, 409', en: 'Milk drunk by day only', hi: 'दूध केवल दिन में पीना' },
    { p: '377', en: 'Silver in the house foundation', hi: 'घर की नींव में चाँदी' },
    { p: '373, 409', en: 'River or well water kept at home', hi: 'नदी या कुएँ का पानी घर में रखना' },
    { p: '360, 369, 372, 401, 403', en: 'Serving the mother and touching elders’ feet', hi: 'माता की सेवा और बड़ों के पैर छूना' },
    { p: '394-395, 408, 413, 420', en: 'Milk or a friend planet’s things given at a place of worship', hi: 'धर्मस्थान पर दूध या मित्र ग्रह की वस्तुएँ देना' },
    { p: '375, 378', en: 'No temple with bells inside the house', hi: 'घर के अंदर घंटियों वाला मंदिर नहीं' },
  ], not: { en: 'No pearl, moonstone or other gem to wear. No mantra, no havan, no fee.', hi: 'मोती, चंद्रकांत या कोई रत्न पहनना नहीं। कोई मंत्र, हवन या शुल्क नहीं।' } },
  mars: { pages: '478-A-527', kinds: [
    { p: '502, 526', en: 'Sweets fed to birds or shared', hi: 'पक्षियों को मीठा खिलाना या बाँटना' },
    { p: '501, 522', en: 'Honey kept or buried', hi: 'शहद रखना या दबाना' },
    { p: '501, 511, 515', en: 'Solid silver kept, or worn at the neck', hi: 'ठोस चाँदी रखना या गले में पहनना' },
    { p: '515, 526', en: 'Sweet bread to dogs', hi: 'कुत्तों को मीठी रोटी' },
    { p: '497-498, 501', en: 'The house itself, such as no south door', hi: 'घर स्वयं, जैसे दक्षिण का दरवाज़ा नहीं' },
    { p: '487, 520, 523', en: 'Not living on charity, not selling gold or ancestral land', hi: 'दान पर न जीना, सोना या पुश्तैनी ज़मीन न बेचना' },
  ], not: { en: 'No coral or other gem to wear. No mantra, no havan, no fee. Blood and body matters go to a doctor, p.511.', hi: 'मूंगा या कोई रत्न पहनना नहीं। कोई मंत्र, हवन या शुल्क नहीं। खून और शरीर की बात डॉक्टर तय करे, पृ.511।' } },
  mercury: { pages: '528-A-594', kinds: [
    { p: '528, 531, 545, 581, 592', en: 'The nose pierced', hi: 'नाक छिदवाना' },
    { p: '531, 550, 551', en: 'Teeth cleaned with alum', hi: 'फिटकरी से दाँत साफ़ करना' },
    { p: '528, 531', en: 'Worship and service of girls', hi: 'कन्याओं की पूजा और सेवा' },
    { p: '556, 576', en: 'A copper coin at the neck', hi: 'गले में तांबे का सिक्का' },
    { p: '560, 565', en: 'A pot of milk or honey buried in a waste place', hi: 'वीरान जगह में दूध या शहद का बर्तन दबाना' },
    { p: '592-593', en: 'A steel ring without a joint, never taken free', hi: 'बिना जोड़ का स्टील का छल्ला, कभी मुफ्त न लेना' },
    { p: '594', en: 'The tongue in check and promises kept', hi: 'ज़बान पर काबू और वादा निभाना' },
  ], not: { en: 'No emerald or other gem to wear. No mantra, no havan, no fee. The book warns against an amulet from a faqir, pp.576, 581.', hi: 'पन्ना या कोई रत्न पहनना नहीं। कोई मंत्र, हवन या शुल्क नहीं। पुस्तक फकीर से तावीज़ लेने के विरुद्ध चेताती है, पृ.576, 581।' } },
  jupiter: { pages: '235-302', kinds: [
    { p: '282-283', en: 'Gold on the body', hi: 'शरीर पर सोना' },
    { p: '292, 302', en: 'A saffron tilak', hi: 'केसर का तिलक' },
    { p: '285', en: 'Guru’s or Shukr’s things at a place of worship', hi: 'धर्मस्थान पर गुरु या शुक्र की वस्तुएँ' },
    { p: '292', en: 'A copper coin into running water, 43 days unbroken', hi: 'बहते पानी में तांबे का सिक्का, लगातार 43 दिन' },
    { p: '243', en: 'Coconut or almonds into running water', hi: 'बहते पानी में नारियल या बादाम' },
    { p: '273, 295, 300', en: 'Conduct: no begging in religion’s name, promises kept', hi: 'आचरण: धर्म के नाम पर न माँगना, वादा निभाना' },
    { p: '279', en: 'No shrine at home when Guru is in the 7th', hi: 'गुरु सातवें भाव में हो तो घर में मंदिर नहीं' },
  ], not: { en: 'No yellow sapphire or other gem to wear. No havan, no fee, no named pilgrimage.', hi: 'पुखराज या कोई रत्न पहनना नहीं। कोई हवन, शुल्क या तीर्थ का नाम नहीं।' } },
  venus: { pages: '422-A-478', kinds: [
    { p: '433, 449, 466, 472, 475, 478', en: 'The cow served, kept or given', hi: 'गाय की सेवा, पालना या दान' },
    { p: '476, 478', en: 'Charity in the wife’s name or by her hand', hi: 'पत्नी के नाम से या उसके हाथ से दान' },
    { p: '455, 457, 468-469', en: 'Gold or solid silver kept', hi: 'सोना या ठोस चाँदी रखना' },
    { p: '444-445, 464, 466, 478', en: 'Things buried or let into a drain', hi: 'वस्तुएँ दबाना या नाली में बहाना' },
    { p: '451, 457, 462, 465', en: 'No black or blue clothes, no taking charity', hi: 'काले या नीले कपड़े नहीं, दान लेना नहीं' },
    { p: '443', en: 'The wedding rite done again with the same wife', hi: 'उसी पत्नी के साथ विवाह की रस्म दोबारा' },
  ], not: { en: 'No diamond or other gem to wear. No mantra, no havan, no fee. Medical matters go to a doctor, pp.456, 463.', hi: 'हीरा या कोई रत्न पहनना नहीं। कोई मंत्र, हवन या शुल्क नहीं। रोग की बात डॉक्टर तय करे, पृ.456, 463।' } },
  saturn: { pages: '585-640', kinds: [
    { p: '587, 619, 622, 631, 636', en: 'No drink above all', hi: 'सबसे पहले शराब नहीं' },
    { p: '604, 626, 638-639', en: 'A dark room kept at the back of the house', hi: 'घर के पीछे अँधेरा कमरा बनाए रखना' },
    { p: '594, 599', en: 'A tilak of milk or curd, not oil', hi: 'दूध या दही का तिलक, तेल का नहीं' },
    { p: '607', en: 'Milk to a snake, food to fish, crows or labourers', hi: 'साँप को दूध, मछलियों, कौओं या मज़दूरों को भोजन' },
    { p: '608, 610', en: 'Almonds taken to a temple, half brought home', hi: 'मंदिर में बादाम ले जाना, आधे घर लाना' },
    { p: '615-616', en: 'Coconut or almonds into a river, a pot of mustard oil buried under water', hi: 'नदी में नारियल या बादाम, पानी के नीचे सरसों के तेल का बर्तन' },
    { p: '603, 615', en: 'Dogs kept, a black dog', hi: 'कुत्ते पालना, काला कुत्ता' },
  ], not: { en: 'No blue sapphire or other gem. No mantra, no havan, no fee.', hi: 'नीलम या कोई रत्न नहीं। कोई मंत्र, हवन या शुल्क नहीं।' } },
  rahu: { pages: '641-688', kinds: [
    { p: '641, 645, 651, 665, 670-671', en: 'Solid silver kept, such as a ball, a brick or an elephant', hi: 'ठोस चाँदी रखना, जैसे गोली, ईंट या हाथी' },
    { p: '645, 684', en: 'Masoor dal or a few coins to a sweeper', hi: 'सफाईकर्मी को मसूर दाल या कुछ पैसे' },
    { p: '645, 674', en: 'Barley, coal or worn coins into running water', hi: 'बहते पानी में जौ, कोयला या घिसे सिक्के' },
    { p: '660-661, 674', en: 'The house: no south door, no roof changed alone', hi: 'घर: दक्षिण का दरवाज़ा नहीं, अकेली छत न बदलना' },
    { p: '677, 688', en: 'Living jointly, eating where the food is cooked', hi: 'संयुक्त परिवार में रहना, रसोई में ही भोजन' },
    { p: '666, 677', en: 'A dog kept, a black dog', hi: 'कुत्ता पालना, काला कुत्ता' },
  ], not: { en: 'No hessonite or other gem. No Rahu mantra, no havan, no fee, no kaal sarp. A blue-stone ring makes Rahu in the 11th worse, p.684.', hi: 'गोमेद या कोई रत्न नहीं। राहु का कोई मंत्र, हवन, शुल्क या कालसर्प नहीं। नीले पत्थर की अंगूठी ग्यारहवें राहु को और बिगाड़ती है, पृ.684।' } },
  ketu: { pages: '689-739', kinds: [
    { p: '690, 701, 703, 728', en: 'Guru’s help, such as gold on the body or in the ear', hi: 'गुरु की सहायता, जैसे शरीर पर या कान में सोना' },
    { p: '693', en: 'A white silk thread or silver ring on the toes', hi: 'पैर की उँगलियों पर सफेद रेशमी धागा या चाँदी का छल्ला' },
    { p: '693, 725', en: 'A blanket given at a place of worship', hi: 'धर्मस्थान पर कंबल देना' },
    { p: '731', en: 'Milk and honey in the house foundation', hi: 'घर की नींव में दूध और शहद' },
    { p: '731, 736, 739', en: 'A dog kept, never killed', hi: 'कुत्ता पालना, कभी न मारना' },
    { p: '725', en: 'The ear pierced', hi: 'कान छिदवाना' },
  ], not: { en: 'No cat’s-eye or other gem. No Ketu mantra, no havan, no fee.', hi: 'लहसुनिया या कोई रत्न नहीं। केतु का कोई मंत्र, हवन या शुल्क नहीं।' } },
}

/** General rules from the remedies chapter (pp.150-161). */
export const GENERAL = [
  { p: '156', en: 'A remedy runs 40 to 43 days. A break starts it again.', hi: 'उपाय 40 से 43 दिन चलता है। बीच में टूटे तो फिर से शुरू होता है।' },
  { p: '156', en: 'Any blood relative may do it.', hi: 'कोई भी सगा संबंधी इसे कर सकता है।' },
]

/** Things often sold in Lal Kitab's name, and what the 1952 book itself says. */
export const RED_FLAGS = [
  { id: 'gem', en: 'A gem to wear for a planet', hi: 'किसी ग्रह के लिए रत्न पहनना',
    book: { en: 'None of the nine planets’ chapters tells you to wear a gem.', hi: 'नौ ग्रहों के किसी अध्याय में रत्न पहनने को नहीं कहा गया।' }, p: '235-739' },
  { id: 'fee', en: 'A paid havan, puja or mantra', hi: 'पैसे लेकर हवन, पूजा या मंत्र',
    book: { en: 'The planets’ chapters name no havan and no fee. Their remedies are household things.', hi: 'ग्रहों के अध्यायों में कोई हवन या शुल्क नहीं है। उनके उपाय घर की वस्तुओं से होते हैं।' }, p: '235-739' },
  { id: 'taweez', en: 'An amulet (taweez) from a faqir or sadhu', hi: 'फकीर या साधु से तावीज़',
    book: { en: 'The book warns against it under Budh.', hi: 'पुस्तक बुध के अध्याय में इसके विरुद्ध चेताती है।' }, p: '576, 581' },
  { id: 'kaalsarp', en: 'Kaal sarp dosh', hi: 'कालसर्प दोष',
    book: { en: 'The book does not name it.', hi: 'पुस्तक में इसका नाम नहीं है।' }, p: '641-688' },
  { id: 'ninerin', en: 'Nine rins set by planets in houses', hi: 'भावों में ग्रहों से बने नौ ऋण',
    book: { en: 'The 1952 edition has no such list.', hi: '1952 के संस्करण में ऐसी कोई सूची नहीं है।' }, p: '154, 161, 1099' },
  { id: 'charity', en: 'Public charity for everyone alike', hi: 'सबके लिए एक जैसा सार्वजनिक दान',
    book: { en: 'The book lists charities that harm certain placements.', hi: 'पुस्तक कुछ स्थितियों के लिए कुछ दानों को हानिकर बताती है।' }, p: '1086-1087' },
  { id: 'doctor', en: 'A remedy in place of a doctor', hi: 'डॉक्टर की जगह उपाय',
    book: { en: 'The book itself sends illness to a doctor or hakim.', hi: 'पुस्तक स्वयं रोग को डॉक्टर या हकीम के पास भेजती है।' }, p: '456, 463, 511' },
]

export const YOG_NOTE = {
  en: 'The Yogs below come from the classical texts, each with its verse. Ravan Samhita’s Yogs follow on their own, as a modern compilation.',
  hi: 'नीचे के योग शास्त्रीय ग्रंथों से हैं, हर योग अपने श्लोक के साथ। रावण संहिता के योग उसके बाद अलग से हैं, एक आधुनिक संकलन के रूप में।',
}

export const planetName = (k, l) => (NAME[k] ? NAME[k][l === 'hi' ? 'hi' : 'en'] : k)
