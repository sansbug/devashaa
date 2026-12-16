/**
 * The five illustrated lessons under /learn (owner's request, 2026-12-16):
 *   1. learn/astronomy           the sky behind a chart (plain astronomy, the traditional parts cited)
 *   2. learn/planets-and-signs   each planet, Raashi and Nakshatr, as the registered texts give them
 *   3. learn/planet-friendship   natural, temporary and five-fold friendship, BPHS ch.3 vv.55-58
 *   4. learn/aspects-and-degrees aspects by house and by degree, dignity arcs, the five stages, combustion
 *   5. learn/read-a-chart        the site's reading order, worked on BPHS's own example chart
 * Same rules as pages.mjs: cite or refuse, our steps labelled, the site's sentence style, EN + HI.
 * Every number comes from data.json (tools/seo_export.py), so a lesson cannot disagree with the engine.
 * Called from pages.mjs with its helpers (`ctx`), so there is no circular import.
 */
import * as F from './figures.mjs'

export function lessons(ctx) {
  const { DATA, T, GRAHA, RASI, NAK_HI, dms, REF, p, ours, list, passage, cls, YONI_EN, slugOf, DEITY_DEV } = ctx
  const SEVEN = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn']
  const NINE = [...SEVEN, 'rahu', 'ketu']
  const GCOL = { sun: '#e8730c', moon: '#5b7fa6', mars: '#c0392b', mercury: '#1f8a5b', jupiter: '#c79a00', venus: '#b04fa0', saturn: '#34495e', rahu: '#6d5a8a', ketu: '#8a6d5a' }
  const g = (l, k) => GRAHA[k][l]
  const sname = (l, i) => (l === 'hi' ? RASI.hi[i] : RASI.en[i])
  const signs = (l) => (l === 'hi' ? RASI.hi : RASI.en)
  const years = Object.fromEntries(DATA.vimshottari.map((v) => [v.key, v.years]))
  const P = DATA.planets, EX = DATA.example
  const and = (l, xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} ${l === 'hi' ? 'और' : 'and'} ${xs[xs.length - 1]}`)
  const fig = (svg, en, hi) => ({ figure: { svg, caption: T(en, hi) } })
  const BPHS = { en: 'BPHS', hi: 'BPHS' }

  // ══════════════════════════════════════════════════════════════════════════════════════════
  //  1. The sky behind a chart
  // ══════════════════════════════════════════════════════════════════════════════════════════
  const ay = DATA.ayanamsa.value, ms = DATA.moon_speed
  const ayText = dms(ay)
  const astronomy = {
    slug: 'learn/astronomy',
    title: T('The astronomy behind a birth chart: Earth, Sun, Raashis, Nakshatrs and the Lagn', 'जन्म कुंडली के पीछे का खगोल: पृथ्वी, सूर्य, राशियाँ, नक्षत्र और लग्न'),
    desc: T('Why the Lagn changes every two hours, how the Sun moves through the signs, why planets look retrograde, sidereal against tropical, and the 27 Nakshatrs, with moving diagrams.',
      'लग्न हर दो घंटे में क्यों बदलता है, सूर्य राशियों से कैसे गुज़रता है, ग्रह वक्री क्यों दिखते हैं, निरयण और सायन, और 27 नक्षत्र, चलते चित्रों के साथ।'),
    h1: T('The sky behind a birth chart', 'जन्म कुंडली के पीछे का आकाश'),
    tool: { href: '/', label: T('Cast a chart for any time and place', 'किसी भी समय और स्थान की कुंडली बनाएँ') },
    facts: (l) => [
      [l === 'hi' ? 'राशि' : 'Raashi', '12 × 30°'],
      [l === 'hi' ? 'नक्षत्र' : 'Nakshatr', '27 × 13°20′'],
      [l === 'hi' ? 'पाद' : 'Pada', '108 × 3°20′'],
      [l === 'hi' ? 'चंद्र की औसत गति' : 'Moon, mean speed', `${dms(ms.mean)} / ${l === 'hi' ? 'दिन' : 'day'}`],
      [l === 'hi' ? 'अयनांश (लाहिड़ी)' : 'Ayanamsa (Lahiri)', `${ayText} · 16-12-2026`],
    ],
    sections: [
      { slot: 'lagn', h: T('The Earth turns once a day', 'पृथ्वी दिन में एक बार घूमती है'), body: [
        p('The Earth turns on its axis once a day. From the ground, the whole sky seems to turn the other way.',
          'पृथ्वी अपनी धुरी पर दिन में एक बार घूमती है। ज़मीन से पूरा आकाश उल्टी दिशा में घूमता दिखता है।'),
        p('So each of the twelve Raashis rises in the east in turn. The sign rising at the moment of birth is the Lagn.',
          'इसलिए बारह राशियाँ बारी बारी से पूर्व में उदय होती हैं। जन्म के क्षण उदय हो रही राशि लग्न है।'),
        fig((l) => F.earthTurns(l, signs(l)),
          'The ring of signs turns once in about 24 hours, as seen from the Earth. The sign crossing the eastern horizon is the Lagn.',
          'पृथ्वी से देखने पर राशियों का चक्र लगभग 24 घंटे में एक बार घूमता है। पूर्वी क्षितिज पार करती राशि लग्न है।'),
        p('Twelve signs share about 24 hours. So the Lagn changes about every two hours on average.',
          'बारह राशियाँ लगभग 24 घंटे बाँटती हैं। इसलिए औसतन लगभग हर दो घंटे में लग्न बदलता है।'),
        p('Some signs rise faster than others, and the times change with the latitude. So our engine computes the Lagn for the exact place and minute.',
          'कुछ राशियाँ दूसरों से जल्दी उदय होती हैं, और समय अक्षांश के साथ बदलता है। इसलिए हमारा इंजन ठीक स्थान और मिनट के लिए लग्न निकालता है।'),
        passage('BPHS Vol I ch.3 vv.8-9', 'The positions of the planets for a given time be taken as per Drikganita. And with the help of Rashi durations applicable to the respective places, the ascendant at birth should be known.'),
      ] },
      { slot: 'sun', h: T('The year: the Sun moves through the signs', 'वर्ष: सूर्य राशियों से होकर चलता है'), body: [
        p('The Earth goes round the Sun once in about 365¼ days.',
          'पृथ्वी लगभग 365¼ दिन में सूर्य का एक चक्कर लगाती है।'),
        p('Seen from the Earth, the Sun stands in front of one sign and then the next. It moves about one degree a day.',
          'पृथ्वी से देखने पर सूर्य एक राशि के आगे दिखता है, फिर अगली के। वह लगभग एक अंश प्रतिदिन चलता है।'),
        p('So the Sun spends about a month in each sign.',
          'इसलिए सूर्य हर राशि में लगभग एक महीना रहता है।'),
        fig((l) => F.earthOrbit(l, signs(l)),
          'As the Earth goes round, the line from the Earth through the Sun points to a new sign each month.',
          'पृथ्वी के घूमने पर पृथ्वी से सूर्य तक की रेखा हर महीने नई राशि की ओर जाती है।'),
      ] },
      { slot: 'band', h: T('One band of sky for every planet', 'हर ग्रह के लिए आकाश की एक पट्टी'), body: [
        p('The Sun\'s yearly path across the stars is called the ecliptic. The orbits of the planets lie close to the same plane.',
          'तारों के बीच सूर्य का वार्षिक मार्ग क्रांतिवृत्त कहलाता है। ग्रहों की कक्षाएँ लगभग उसी तल में हैं।'),
        p('So the Moon and the planets always appear in a narrow band around the Sun\'s path. The Raashis and Nakshatrs divide this band.',
          'इसलिए चंद्र और ग्रह सदा सूर्य के मार्ग के आसपास एक पतली पट्टी में दिखते हैं। राशियाँ और नक्षत्र इसी पट्टी को बाँटते हैं।'),
        fig((l) => F.eclipticBand(l, signs(l), Object.fromEntries(SEVEN.map((k) => [k, g(l, k)]))),
          'The planets keep close to the Sun\'s path. The positions in this drawing are an example, not a date.',
          'ग्रह सूर्य के मार्ग के पास रहते हैं। इस चित्र में स्थितियाँ एक उदाहरण हैं, कोई तिथि नहीं।'),
        p('Rahu and Ketu are not bodies. They are the two points where the Moon\'s path crosses the Sun\'s path.',
          'राहु और केतु पिंड नहीं हैं। ये वे दो बिंदु हैं जहाँ चंद्र का मार्ग सूर्य के मार्ग को काटता है।'),
        p('Ketu is always opposite Rahu. Our engine uses the mean nodes, which always move backwards.',
          'केतु सदा राहु के सामने रहता है। हमारा इंजन मध्यम राहु केतु लेता है, जो सदा पीछे की ओर चलते हैं।'),
      ] },
      { slot: 'retro', h: T('Why planets look retrograde', 'ग्रह वक्री क्यों दिखते हैं'), body: [
        p('A chart shows the sky as seen from the Earth. The Earth moves too, so the view changes.',
          'कुंडली पृथ्वी से दिखता आकाश दिखाती है। पृथ्वी भी चलती है, इसलिए दृश्य बदलता है।'),
        p('The Earth moves faster than the outer planets. When it passes one, that planet seems to slip back against the stars for a while.',
          'पृथ्वी बाहरी ग्रहों से तेज़ चलती है। जब वह किसी से आगे निकलती है, वह ग्रह कुछ समय तारों के बीच पीछे खिसकता दिखता है।'),
        fig((l) => F.retrograde(l, { mars: g(l, 'mars') }),
          'Seven positions five weeks apart. The dark strip shows where the planet appears among the stars, and from 3 to 5 it runs backwards.',
          'पाँच सप्ताह के अंतर पर सात स्थितियाँ। गहरी पट्टी दिखाती है कि ग्रह तारों के बीच कहाँ दिखता है, और 3 से 5 तक वह पीछे चलता है।'),
        p('Budh and Shukr orbit inside the Earth\'s orbit. They look retrograde when they pass between the Earth and the Sun.',
          'बुध और शुक्र पृथ्वी की कक्षा के भीतर घूमते हैं। जब वे पृथ्वी और सूर्य के बीच से गुज़रते हैं, वे वक्री दिखते हैं।'),
        p('No planet really turns back. The backward look comes from the moving viewpoint.',
          'कोई ग्रह सच में पीछे नहीं मुड़ता। पीछे चलना बदलते दृष्टिकोण से दिखता है।'),
        p('The Sun and the Moon never look retrograde. Our engine marks a planet retrograde when its daily motion is below zero.',
          'सूर्य और चंद्र कभी वक्री नहीं दिखते। हमारा इंजन ग्रह को वक्री तब मानता है जब उसकी दैनिक गति शून्य से कम हो।'),
      ] },
      { slot: 'zodiac', h: T('Two zodiacs: sidereal and tropical', 'दो राशिचक्र: निरयण और सायन'), body: [
        p('The Earth\'s axis wobbles slowly. So the spring equinox point drifts against the stars, about one degree in 72 years.',
          'पृथ्वी की धुरी धीरे धीरे डोलती है। इसलिए वसंत विषुव बिंदु तारों के बीच खिसकता है, लगभग 72 वर्ष में एक अंश।'),
        p('The tropical zodiac starts its first sign at that moving point. Western astrology uses it.',
          'सायन राशिचक्र अपनी पहली राशि उसी खिसकते बिंदु से शुरू करता है। पश्चिमी ज्योतिष इसे लेता है।'),
        p('The sidereal zodiac stays fixed to the stars. Jyotish charts use it, and so does this site.',
          'निरयण राशिचक्र तारों से बँधा रहता है। ज्योतिष की कुंडलियाँ इसे लेती हैं, और यह साइट भी।'),
        p(`The gap between the two is the ayanamsa. On 16 December 2026 it was about ${ayText} by the Lahiri value.`,
          `दोनों के बीच का अंतर अयनांश है। 16 दिसंबर 2026 को लाहिड़ी मान से यह लगभग ${ayText} था।`),
        fig((l) => F.twoZodiacs(l, signs(l), l === 'hi' ? RASI.hi.map((s) => s) : RASI.west, ay, ayText),
          'The outer ring starts at the equinox point. The inner ring of Raashis starts at 0° Mesh, which lies further on by the ayanamsa.',
          'बाहरी चक्र विषुव बिंदु से शुरू होता है। राशियों का भीतरी चक्र मेष 0° से शुरू होता है, जो अयनांश जितना आगे है।'),
        p('So a planet\'s sidereal sign is often one sign earlier than its Western sign.',
          'इसलिए ग्रह की निरयण राशि अक्सर उसकी पश्चिमी राशि से एक राशि पहले होती है।'),
        ours('The Lahiri ayanamsa is a modern standard, not a value from BPHS. It is our engine\'s choice, computed with the Swiss Ephemeris.',
          'लाहिड़ी अयनांश एक आधुनिक मानक है, BPHS का मान नहीं। यह हमारे इंजन का चुनाव है, स्विस एफ़ेमेरिस से निकाला गया।'),
      ] },
      { slot: 'wheel', h: T('12 Raashis, 27 Nakshatrs and 108 padas', '12 राशियाँ, 27 नक्षत्र और 108 पाद'), body: [
        p('The circle of 360° is cut into 12 Raashis of 30° each, starting from Mesh.',
          '360° का वृत्त 30° की 12 राशियों में बँटा है, मेष से शुरू होकर।'),
        passage('BPHS Vol I ch.4 vv.1-2', 'Śrī Viṣṇu, the Invisible, is Time personified. His limbs are the 12 Rāśis commencing from Aries.'),
        p('The same circle is cut into 27 Nakshatrs of 13°20′ each. Each Nakshatr has four padas of 3°20′.',
          'वही वृत्त 13°20′ के 27 नक्षत्रों में बँटा है। हर नक्षत्र के 3°20′ के चार पाद हैं।'),
        p('Nine Nakshatrs fill exactly four signs. So a Nakshatr can start in one sign and end in the next.',
          'नौ नक्षत्र ठीक चार राशियाँ भरते हैं। इसलिए कोई नक्षत्र एक राशि में शुरू होकर अगली में ख़त्म हो सकता है।'),
        p('A pada has the same length as one Navamsa, the D9 part of a sign.',
          'एक पाद की लंबाई एक नवांश के बराबर है, जो राशि का D9 भाग है।'),
        fig((l) => F.wheel(l, signs(l), DATA.nakshatras.map((n) => (l === 'hi' ? NAK_HI[n.name] : n.name))),
          'The outer ring holds the Raashis, the middle ring the Nakshatrs, and the ticks the padas. In the drawing the Moon takes 1.5 seconds a Nakshatr.',
          'बाहरी चक्र में राशियाँ हैं, बीच में नक्षत्र, और निशान पाद हैं। चित्र में चंद्र एक नक्षत्र में 1.5 सेकंड लेता है।'),
        p('BPHS Vol II ch.46 vv.12-14 give the Nakshatr lords for the Dasha. The fitting of Nakshatrs onto signs is the translator\'s table in that chapter.',
          'BPHS खंड 2 अध्याय 46 श्लोक 12-14 दशा के लिए नक्षत्र स्वामी देते हैं। नक्षत्रों को राशियों पर बिठाना उसी अध्याय में अनुवादक की तालिका है।'),
      ] },
      { slot: 'moon', h: T('The Moon\'s speed', 'चंद्र की गति'), body: [
        p(`The Moon moves about ${dms(ms.mean)} a day on average. Over the four years from December 2026 its daily motion runs from ${dms(ms.min)} to ${dms(ms.max)}.`,
          `चंद्र औसतन लगभग ${dms(ms.mean)} प्रतिदिन चलता है। दिसंबर 2026 से चार वर्षों में उसकी दैनिक गति ${dms(ms.min)} से ${dms(ms.max)} तक है।`),
        p('So the Moon passes through one Nakshatr in about a day. It passes through one sign in about two and a quarter days.',
          'इसलिए चंद्र लगभग एक दिन में एक नक्षत्र पार करता है। वह लगभग सवा दो दिन में एक राशि पार करता है।'),
        p('It goes round all twelve signs in about 27⅓ days.',
          'वह लगभग 27⅓ दिन में बारहों राशियों का चक्कर पूरा करता है।'),
        p('This speed is why the birth Nakshatr and the Dasha balance at birth need the exact time.',
          'इसी गति के कारण जन्म नक्षत्र और जन्म के समय दशा शेष के लिए ठीक समय चाहिए।'),
      ] },
    ],
    refs: [[REF.bphs1, 'ch.3 vv.8-9, ch.4 vv.1-2'], [REF.bphs2, 'ch.46 vv.12-14 and the translator\'s table'],
      ['Swiss Ephemeris (Astrodienst), with the Lahiri ayanamsa', 'positions, speeds and the ayanamsa, computed by our engine']],
    related: ['learn/planets-and-signs', 'learn/nakshatra', 'learn/vimshottari-dasha'],
  }

  // ══════════════════════════════════════════════════════════════════════════════════════════
  //  2. Planets, Raashis and Nakshatrs
  // ══════════════════════════════════════════════════════════════════════════════════════════
  const NATURE = {
    sun: T('malefic', 'पाप'), mars: T('malefic', 'पाप'), saturn: T('malefic', 'पाप'), rahu: T('malefic', 'पाप'), ketu: T('malefic', 'पाप'),
    jupiter: T('benefic', 'शुभ'), venus: T('benefic', 'शुभ'),
    moon: T('benefic when waxing, malefic when waning', 'बढ़ता हो तो शुभ, घटता हो तो पाप'),
    mercury: T('benefic, malefic when with a malefic', 'शुभ, पाप ग्रह के साथ हो तो पाप'),
  }
  const SEX = { sun: 'male', mars: 'male', jupiter: 'male', moon: 'female', venus: 'female', mercury: 'neuter', saturn: 'neuter' }
  const SEX_W = { male: T('male', 'पुरुष'), female: T('female', 'स्त्री'), neuter: T('neuter', 'नपुंसक') }
  const ELEM = { mars: T('fire', 'अग्नि'), mercury: T('earth', 'पृथ्वी'), jupiter: T('ether', 'आकाश'), venus: T('water', 'जल'), saturn: T('air', 'वायु') }
  const at = (l, [s, d]) => `${sname(l, s)} ${d}°`
  const arc = (l, [s, a, b]) => `${sname(l, s)} ${a}° ${l === 'hi' ? 'से' : 'to'} ${b}°`
  const planetCards = (l) => NINE.map((k) => {
    const pl = P[k], L = (en, hi) => (l === 'hi' ? hi : en)
    return { title: g(l, k), color: GCOL[k], sub: `${years[k]} ${L('Dasha years', 'दशा वर्ष')}`, rows: [
      [L('Nature', 'स्वभाव'), NATURE[k][l]],
      [L('Sex', 'लिंग'), SEX[k] ? SEX_W[SEX[k]][l] : null],
      [L('Element', 'तत्त्व'), ELEM[k] ? ELEM[k][l] : null],
      [L('Own signs', 'स्वराशि'), pl ? pl.owns.map((s) => sname(l, s)).join(', ') : null],
      [L('Exaltation', 'उच्च'), pl ? at(l, pl.exaltation) : null],
      [L('Fall', 'नीच'), pl ? at(l, pl.debilitation) : null],
      [L('Mul-Trikon', 'मूलत्रिकोण'), pl ? arc(l, pl.moolatrikona) + (pl.moolatrikona_unverified ? L(' (scan damaged)', ' (स्कैन क्षतिग्रस्त)') : '') : null],
    ] }
  })
  const W = {
    'chara (movable)': T('movable', 'चर'), 'sthira (fixed)': T('fixed', 'स्थिर'), 'dvisvabhāva (dual)': T('dual', 'द्विस्वभाव'),
    male: T('male', 'पुरुष'), female: T('female', 'स्त्री'),
    fiery: T('fire', 'अग्नि'), earthy: T('earth', 'पृथ्वी'), airy: T('air', 'वायु'), watery: T('water', 'जल'),
    sattva: T('sattva', 'सत्त्व'), rajas: T('rajas', 'रज'), tamas: T('tamas', 'तम'), day: T('by day', 'दिन में'), night: T('by night', 'रात में'),
    'śīrṣodaya': T('head first', 'शीर्षोदय'), 'pṛṣṭhodaya': T('back first', 'पृष्ठोदय'), 'ubhayodaya': T('both ways', 'उभयोदय'),
    east: T('east', 'पूर्व'), west: T('west', 'पश्चिम'), north: T('north', 'उत्तर'), south: T('south', 'दक्षिण'),
    head: T('head', 'सिर'), face: T('face', 'मुख'), arms: T('arms', 'भुजाएँ'), heart: T('heart', 'हृदय'), stomach: T('stomach', 'पेट'), hip: T('hip', 'कमर'),
    'the space below the navel': T('below the navel', 'नाभि के नीचे'), privities: T('private parts', 'गुप्तांग'), thighs: T('thighs', 'जाँघें'),
    knees: T('knees', 'घुटने'), ankles: T('ankles', 'टखने'), feet: T('feet', 'पैर'),
  }
  const w = (l, v) => (W[v] ? W[v][l] : v)
  const attr = (l, a) => (a.src === 'ocr_lost' ? (l === 'hi' ? 'हमारी स्कैन प्रति में अपठनीय' : 'unreadable in our scan') : a.value == null ? null : w(l, a.value))
  const signCards = (l) => DATA.raashis.map((r) => {
    const L = (en, hi) => (l === 'hi' ? hi : en)
    const marks = [...r.exalts.map((e) => `${g(l, e.graha)} ${L('exalted', 'उच्च')} ${e.degree}°`), ...r.falls.map((e) => `${g(l, e.graha)} ${L('falls', 'नीच')} ${e.degree}°`)]
    return { title: sname(l, r.sign), color: GCOL[r.lord], sub: `${r.sign + 1} · ${l === 'hi' ? '' : RASI.west[r.sign] + ' · '}${r.sign * 30}° ${L('to', 'से')} ${r.sign * 30 + 30}°`, rows: [
      [L('Lord', 'स्वामी'), g(l, r.lord)],
      [L('Kind', 'प्रकार'), w(l, r.modality)],
      [L('Sex', 'लिंग'), w(l, r.gender)],
      [L('Element', 'तत्त्व'), attr(l, r.attrs.element)],
      [L('Guna', 'गुण'), attr(l, r.attrs.guna)],
      [L('Strong', 'बली'), attr(l, r.attrs.strong)],
      [L('Rises', 'उदय'), attr(l, r.attrs.rising)],
      [L('Direction', 'दिशा'), attr(l, r.attrs.direction)],
      [L('Limb of Time', 'कालपुरुष का अंग'), w(l, r.limb)],
      ...(marks.length ? [[L('Dignity here', 'यहाँ गरिमा'), marks.join(', ')]] : []),
    ] }
  })
  const NAK_CLASS = { Soft: T('soft', 'मृदु'), Light: T('light, swift', 'क्षिप्र'), Fixed: T('fixed', 'ध्रुव'), Mutable: T('moving', 'चर'), Mixed: T('mixed', 'मिश्र'), Fierce: T('fierce', 'उग्र'), Sharp: T('sharp', 'तीक्ष्ण') }
  // "Why?" (owner, 2026-12-16): what the texts give as a reason, and what they leave unexplained. Every pattern named
  // here is checked against data.json when the pages are built, so the page cannot state one the data does not show.
  const LORD = DATA.raashis.map((r) => r.lord)
  const OUTWARD = ['mercury', 'venus', 'mars', 'jupiter', 'saturn']
  if (LORD[3] !== 'moon' || LORD[4] !== 'sun' || OUTWARD.some((k, i) => LORD[(14 - i) % 12] !== k || LORD[5 + i] !== k)) throw new Error('lessons: the sign-lord pattern does not hold')
  if (SEVEN.some((k) => P[k].debilitation[0] !== (P[k].exaltation[0] + 6) % 12 || P[k].debilitation[1] !== P[k].exaltation[1])) throw new Error('lessons: a fall is not opposite its exaltation')
  const NAK_ORDER = DATA.vimshottari.map((v) => v.key)
  if (DATA.nakshatras.some((n, i) => n.lord !== NAK_ORDER[i % 9])) throw new Error('lessons: the Nakshatr lords do not follow the Dasha order')
  const nakN = (l, i) => (l === 'hi' ? NAK_HI[DATA.nakshatras[i].name] : DATA.nakshatras[i].name)
  const whyProps = [{ h: T('Why these properties? What the texts say and do not say', 'ये गुण ऐसे क्यों हैं? ग्रंथ क्या कहते हैं और क्या नहीं'), body: [
    p('Ch.3 and ch.4 state each planet\'s and each sign\'s properties as facts. They give no reason for them.',
      'अध्याय 3 और 4 हर ग्रह और हर राशि के गुण तथ्य की तरह बताते हैं। वे इनका कोई कारण नहीं देते।'),
    p('So the sex, the element and the nature of a planet are the text\'s own statements. No verse explains them.',
      'इसलिए ग्रह का लिंग, तत्त्व और स्वभाव ग्रंथ के अपने कथन हैं। कोई श्लोक इन्हें समझाता नहीं।'),
  ] }, { h: T('Why these sign lords? A pattern in the table', 'ये राशि स्वामी क्यों? तालिका में एक क्रम'), body: [
    p(`Chandra rules ${sname('en', 3)} and Surya rules ${sname('en', 4)}. Going out from these two signs both ways, each next pair of signs has one lord.`,
      `चंद्र ${sname('hi', 3)} का स्वामी है और सूर्य ${sname('hi', 4)} का। इन दो राशियों से दोनों ओर चलें, तो हर अगली जोड़ी का एक ही स्वामी है।`),
    { table: { head: T(['Lord', 'Sign before Kark', 'Sign after Singh'], ['स्वामी', 'कर्क से पहले की राशि', 'सिंह के बाद की राशि']),
      rows: (l) => [[g(l, 'moon'), sname(l, 3), '·'], [g(l, 'sun'), '·', sname(l, 4)], ...OUTWARD.map((k, i) => [g(l, k), sname(l, (14 - i) % 12), sname(l, 5 + i)])],
      caption: T('BPHS Vol I ch.4 vv.6-24 name each sign\'s lord. The table only lines them up.', 'BPHS खंड 1 अध्याय 4 श्लोक 6-24 हर राशि का स्वामी बताते हैं। तालिका बस उन्हें क्रम में रखती है।') } },
    ours('The order Budh, Shukr, Mangal, Guru, Shani is also the order of their time round the Sun. It takes about 88 days, 225 days, 687 days, 12 years and 29½ years.',
      'बुध, शुक्र, मंगल, गुरु, शनि का क्रम सूर्य की परिक्रमा के समय का क्रम भी है। इसमें लगभग 88 दिन, 225 दिन, 687 दिन, 12 वर्ष और 29½ वर्ष लगते हैं।'),
    ours('That is astronomy, and we point it out. No text we have registered gives it as the reason for the lords.',
      'यह खगोल है, और हम इसे बस दिखाते हैं। हमारे दर्ज किसी ग्रंथ में इसे स्वामियों का कारण नहीं बताया गया।'),
  ] }, { h: T('Exaltation and fall, opposite each other', 'उच्च और नीच, एक दूसरे के सामने'), body: [
    p('Each planet\'s deepest fall is the point exactly opposite its deepest exaltation, 180° away. Verses 49 and 50 give both points.',
      'हर ग्रह का परम नीच उसके परम उच्च के ठीक सामने का बिंदु है, 180° दूर। श्लोक 49 और 50 दोनों बिंदु बताते हैं।'),
    p('The verses do not say why a planet is exalted in its sign.',
      'श्लोक यह नहीं बताते कि ग्रह अपनी उच्च राशि में ही उच्च क्यों है।'),
  ] }, { h: T('Why a Nakshatr has a lord', 'नक्षत्र का स्वामी क्यों होता है'), body: [
    p(`The Nakshatr lords run in one order of nine. It starts at ${nakN('en', 0)}, again at ${nakN('en', 9)} and again at ${nakN('en', 18)}, so it fills the 27 three times.`,
      `नक्षत्रों के स्वामी नौ के एक ही क्रम में चलते हैं। यह ${nakN('hi', 0)} से, फिर ${nakN('hi', 9)} से और फिर ${nakN('hi', 18)} से शुरू होता है, इसलिए 27 को तीन बार भरता है।`),
    p(`The order is ${and('en', NAK_ORDER.map((k) => g('en', k)))}. It is the order of the Vimsottari Maha-Dashas in BPHS Vol II ch.46 vv.12-15.`,
      `क्रम ${and('hi', NAK_ORDER.map((k) => g('hi', k)))} है। यही BPHS खंड 2 अध्याय 46 श्लोक 12-15 में विंशोत्तरी महादशाओं का क्रम है।`),
    p('The text gives this order to time the Dashas. It does not say why the order runs this way.',
      'ग्रंथ यह क्रम दशाओं का समय निकालने के लिए देता है। वह यह नहीं बताता कि क्रम ऐसा क्यों है।'),
    p('Rahu and Ketu rule no sign in BPHS. Yet each of them is the lord of three Nakshatrs.',
      'BPHS में राहु और केतु किसी राशि के स्वामी नहीं हैं। फिर भी दोनों तीन तीन नक्षत्रों के स्वामी हैं।'),
    p('So the two kinds of lord do different jobs. A sign\'s lord takes part in dignity and friendship. A Nakshatr\'s lord, in these texts, times the Dasha.',
      'इसलिए दोनों तरह के स्वामी अलग काम करते हैं। राशि का स्वामी गरिमा और मित्रता में आता है। इन ग्रंथों में नक्षत्र का स्वामी दशा का समय तय करता है।'),
    p('A planet\'s own sign, exaltation and fall are judged by sign. No verse in BPHS ch.3 or ch.4 gives a planet a Nakshatr of its own in that way.',
      'ग्रह की स्वराशि, उच्च और नीच राशि से देखे जाते हैं। BPHS अध्याय 3 या 4 का कोई श्लोक ग्रह को इसी तरह अपना नक्षत्र नहीं देता।'),
  ] }]
  const properties = {
    slug: 'learn/planets-and-signs',
    title: T('The nine planets, 12 Raashis and 27 Nakshatrs: what the texts say about each', 'नौ ग्रह, 12 राशियाँ और 27 नक्षत्र: ग्रंथ हर एक के बारे में क्या कहते हैं'),
    desc: T('A card for each planet and Raashi from BPHS ch.3 and ch.4, and a table of the 27 Nakshatrs with lord, deity, Gana, Yoni and Nadi, each cited, with the gaps marked.',
      'BPHS अध्याय 3 और 4 से हर ग्रह और राशि का कार्ड, और 27 नक्षत्रों की तालिका: स्वामी, देवता, गण, योनि और नाड़ी, संदर्भ सहित, कमियाँ चिह्नित।'),
    h1: T('Planets, Raashis and Nakshatrs, card by card', 'ग्रह, राशियाँ और नक्षत्र, कार्ड दर कार्ड'),
    tool: { href: '/', label: T('See where they sit in your chart', 'देखें आपकी कुंडली में ये कहाँ हैं') },
    sections: [
      { slot: 'planets', h: T('The nine planets, BPHS ch.3', 'नौ ग्रह, BPHS अध्याय 3'), body: [
        p('BPHS Vol I ch.3 v.10 names nine planets. They are Surya, Chandra, Mangal, Budh, Guru, Shukr, Shani, Rahu and Ketu.',
          'BPHS खंड 1 अध्याय 3 श्लोक 10 नौ ग्रहों के नाम देता है। वे सूर्य, चंद्र, मंगल, बुध, गुरु, शुक्र, शनि, राहु और केतु हैं।'),
        { cards: planetCards },
        p('Each card cites its verse below. A cell that says not stated marks a place where the text is silent.',
          'हर कार्ड का श्लोक नीचे दिया है। जिस खाने में ग्रंथ में नहीं लिखा है, वहाँ ग्रंथ चुप है।'),
        passage('BPHS Vol I ch.3 v.11', 'Among these, the Sun, Saturn, Mars, decreasing Moon, Rahu and Ketu (the ascending and the descending nodes of the Moon) are malefic while the rest are benefices. Mercury, however, is a malefic if he joins a malefic.'),
        passage('BPHS Vol I ch.3 v.19', 'Mercury and Saturn are neuters. The Moon and Venus are females while the Sun, Mars and Jupiter are males.'),
        passage('BPHS Vol I ch.3 v.20', 'The Pancha Bhootas, viz. fire, earth, ether, water and air are respectively governed by Mars, Mercury, Jupiter, Venus and Saturn.'),
        p('Verse 20 names no element for Surya or Chandra. So those two cells say not stated.',
          'श्लोक 20 सूर्य या चंद्र का कोई तत्त्व नहीं बताता। इसलिए उन दो खानों में ग्रंथ में नहीं लिखा है।'),
        p('Verse 22 sorts the planets by guna. Its printed English can be read two ways for Guru, so the cards leave the guna out.',
          'श्लोक 22 ग्रहों को गुण के अनुसार बाँटता है। उसका छपा अंग्रेज़ी वाक्य गुरु के लिए दो तरह पढ़ा जा सकता है, इसलिए कार्ड गुण नहीं दिखाते।'),
        p('Exaltation, fall and Mul-Trikon come from ch.3 vv.49-54. The own signs come from ch.4 vv.6-24, where each sign names its lord.',
          'उच्च, नीच और मूलत्रिकोण अध्याय 3 श्लोक 49-54 से हैं। स्वराशियाँ अध्याय 4 श्लोक 6-24 से हैं, जहाँ हर राशि अपना स्वामी बताती है।'),
        p('BPHS gives Rahu and Ketu no exaltation, fall, Mul-Trikon or own sign. The note to v.50 says only that there are different views.',
          'BPHS राहु और केतु को कोई उच्च, नीच, मूलत्रिकोण या स्वराशि नहीं देता। श्लोक 50 की टिप्पणी बस इतना कहती है कि इस पर अलग मत हैं।'),
        p('Chandra\'s Mul-Trikon line is damaged in our scan. The card shows the usual reading and marks it.',
          'चंद्र के मूलत्रिकोण की पंक्ति हमारी स्कैन प्रति में क्षतिग्रस्त है। कार्ड सामान्य पाठ दिखाता है और उसे चिह्नित करता है।'),
        p('The Dasha years on each card are BPHS Vol II ch.46 v.15.',
          'हर कार्ड पर दशा वर्ष BPHS खंड 2 अध्याय 46 श्लोक 15 से हैं।'),
      ] },
      { slot: 'signs', h: T('The twelve Raashis, BPHS ch.4', 'बारह राशियाँ, BPHS अध्याय 4'), body: [
        p('Ch.4 describes each sign. It gives the lord, the element, the guna, when the sign is strong, how it rises and its direction.',
          'अध्याय 4 हर राशि का वर्णन करता है। वह स्वामी, तत्त्व, गुण, राशि कब बली है, कैसे उदय होती है और उसकी दिशा देता है।'),
        fig((l) => F.lordsWheel(l, signs(l), DATA.raashis, (k) => g(l, k), GCOL),
          'Each sign\'s lord is in the inner ring. Green marks are a planet\'s deepest exaltation, and red marks its deepest fall.',
          'हर राशि का स्वामी भीतरी चक्र में है। हरे निशान ग्रह का परम उच्च हैं, और लाल निशान उसका परम नीच।'),
        { cards: signCards },
        p('Movable, fixed and dual signs repeat in that order from Mesh (ch.4 vv.4½-5½). Odd signs are male and even signs female.',
          'चर, स्थिर और द्विस्वभाव राशियाँ मेष से इसी क्रम में दोहराती हैं (अध्याय 4 श्लोक 4½-5½)। विषम राशियाँ पुरुष और सम राशियाँ स्त्री हैं।'),
        p('The limb is the limb of Time personified, counted from Mesh (ch.4 vv.1-2). In a birth chart the translator counts the limbs from the Lagn.',
          'अंग कालपुरुष का अंग है, मेष से गिना हुआ (अध्याय 4 श्लोक 1-2)। जन्म कुंडली में अनुवादक अंग लग्न से गिनते हैं।'),
        p('Where the verse is silent, the card says not stated. A few words are unreadable in our scan, and those cells say so.',
          'जहाँ श्लोक चुप है, कार्ड में ग्रंथ में नहीं लिखा है। कुछ शब्द हमारी स्कैन प्रति में अपठनीय हैं, और वे खाने यही बताते हैं।'),
        p('Ch.4 gives no sign a lucky number, colour, gem or day. It does not call Mesh a ram or Singh a lion.',
          'अध्याय 4 किसी राशि को भाग्यशाली अंक, रंग, रत्न या दिन नहीं देता। वह मेष को मेढ़ा या सिंह को शेर नहीं कहता।'),
      ] },
      { slot: 'naks', h: T('The 27 Nakshatrs', '27 नक्षत्र'), body: [
        p('Each Nakshatr has a Dasha lord (BPHS Vol II ch.46 vv.12-14) and a deity (Vol I ch.6 vv.24-26).',
          'हर नक्षत्र का एक दशा स्वामी है (BPHS खंड 2 अध्याय 46 श्लोक 12-14) और एक देवता (खंड 1 अध्याय 6 श्लोक 24-26)।'),
        p('Gana, Yoni and Nadi come from Muhurta Chintamani ch.6, the text the site uses for Kundli Milan.',
          'गण, योनि और नाड़ी मुहूर्त चिंतामणि अध्याय 6 से हैं, वही ग्रंथ जो साइट कुंडली मिलान के लिए लेती है।'),
        p('The class, such as soft or fierce, is a muhurta grouping. It is on the traditional tier, from a modern table, and is not from BPHS.',
          'वर्ग, जैसे मृदु या उग्र, एक मुहूर्त समूह है। यह परंपरा के स्तर पर है, एक आधुनिक तालिका से, BPHS से नहीं।'),
        { table: { head: T(['#', 'Nakshatr', 'Span', 'Lord', 'Deity', 'Gana', 'Yoni', 'Nadi', 'Class'], ['#', 'नक्षत्र', 'विस्तार', 'स्वामी', 'देवता', 'गण', 'योनि', 'नाड़ी', 'वर्ग']),
          rows: (l) => DATA.nakshatras.map((n, i) => [String(i + 1),
            { href: `${l === 'hi' ? '/hi' : ''}/learn/nakshatra/${slugOf(n.name)}`, text: l === 'hi' ? NAK_HI[n.name] : n.name },
            `${dms(n.start)} ${l === 'hi' ? 'से' : 'to'} ${dms(n.end)}`, g(l, n.lord), l === 'hi' ? (DEITY_DEV[n.deity] || n.deity) : n.deity,
            cls(l, n.gana), l === 'hi' ? cls(l, n.yoni) : `${cls(l, n.yoni)} (${YONI_EN[n.yoni]})`, cls(l, n.nadi),
            NAK_CLASS[DATA.nak_quality[i].value][l]]),
          caption: T(`Class: ${DATA.nak_quality[0].source}.`, `वर्ग: ${DATA.nak_quality[0].source}।`) } },
      ] },
      ...whyProps,
    ],
    refs: [[REF.bphs1, 'ch.3 vv.10-11, 19-20, 22, 49-54; ch.4 vv.1-24; ch.6 vv.24-26'], [REF.bphs2, 'ch.46 vv.12-15'], [REF.mc, 'vv.25, 29, 34'],
      [DATA.nak_quality[0].source, 'the muhurta class (traditional tier)']],
    related: ['learn/astronomy', 'learn/planet-friendship', 'learn/nakshatra'],
  }

  // ══════════════════════════════════════════════════════════════════════════════════════════
  //  3. Friendship and enmity
  // ══════════════════════════════════════════════════════════════════════════════════════════
  const NREL = Object.fromEntries(SEVEN.map((k) => [k, P[k].natural]))
  const RW = { friend: T('friend', 'मित्र'), neutral: T('neutral', 'सम'), enemy: T('enemy', 'शत्रु'), great: T('great friend', 'अधिमित्र'), greatE: T('great enemy', 'अधिशत्रु') }
  // The v.55 count, run here from data.json and checked against the engine's grid (P[k].natural): the reason
  // the text gives for each friend, shown step by step (owner, 2026-12-16, "why section").
  const COUNTED = [2, 4, 5, 8, 9, 12]
  const count55 = (k) => {
    const mt = P[k].moolatrikona[0], exL = LORD[P[k].exaltation[0]]
    const lords = COUNTED.map((h) => LORD[(mt + h - 1) % 12])
    const out = {}
    for (const o of SEVEN) {
      if (o === k) continue
      const owns = P[o].owns.map((sg) => (sg - mt + 12) % 12 + 1)
      const f = owns.some((h) => COUNTED.includes(h)) || o === exL, e = owns.some((h) => !COUNTED.includes(h))
      out[o] = f && e ? 'neutral' : f ? 'friend' : 'enemy'
    }
    return { mt, exL, lords, out }
  }
  for (const k of SEVEN) { const { out } = count55(k); if (SEVEN.some((o) => o !== k && out[o] !== NREL[k][o])) throw new Error(`lessons: the v.55 count for ${k} disagrees with the engine`) }
  const S55 = count55('sun')
  const byRel = (l, k, rel) => { const xs = SEVEN.filter((o) => o !== k && NREL[k][o] === rel).map((o) => g(l, o)); return xs.length ? xs.join(', ') : '·' }
  const whyFriends = { h: T('Why these friends? The count, planet by planet', 'ये मित्र क्यों? गिनती, ग्रह दर ग्रह'), body: [
    p('Verse 55 is the reason the text gives. Every friend and enemy comes from one count of signs, so the grid follows from the signs.',
      'श्लोक 55 ही वह कारण है जो ग्रंथ देता है। हर मित्र और शत्रु राशियों की एक गिनती से आता है, इसलिए तालिका राशियों से निकलती है।'),
    p(`Take Surya. Its Mul-Trikon is ${sname('en', S55.mt)}. The 2nd, 4th, 5th, 8th, 9th and 12th signs from it are ${and('en', COUNTED.map((h) => sname('en', (S55.mt + h - 1) % 12)))}.`,
      `सूर्य को लें। उसका मूलत्रिकोण ${sname('hi', S55.mt)} है। उससे 2, 4, 5, 8, 9 और 12वीं राशियाँ ${and('hi', COUNTED.map((h) => sname('hi', (S55.mt + h - 1) % 12)))} हैं।`),
    p(`Their lords are ${and('en', [...new Set(S55.lords)].map((k) => g('en', k)))}. The lord of Surya's exaltation sign, ${sname('en', P.sun.exaltation[0])}, is ${g('en', S55.exL)}.`,
      `इनके स्वामी ${and('hi', [...new Set(S55.lords)].map((k) => g('hi', k)))} हैं। सूर्य की उच्च राशि ${sname('hi', P.sun.exaltation[0])} का स्वामी ${g('hi', S55.exL)} है।`),
    p('Chandra, Mangal and Guru rule only counted signs, or the exaltation sign. So they are Surya\'s friends.',
      'चंद्र, मंगल और गुरु केवल गिनी गई राशियों के, या उच्च राशि के, स्वामी हैं। इसलिए वे सूर्य के मित्र हैं।'),
    p(`Budh rules ${sname('en', 5)}, a counted sign, and also ${sname('en', 2)}, which is not counted. Counted both ways, Budh is neutral to Surya.`,
      `बुध ${sname('hi', 5)} का स्वामी है, जो गिनी गई राशि है, और ${sname('hi', 2)} का भी, जो नहीं गिनी गई। दोनों ओर गिने जाने से बुध सूर्य के लिए सम है।`),
    p('Shukr and Shani rule only signs that are not counted. So they are Surya\'s enemies.',
      'शुक्र और शनि केवल उन राशियों के स्वामी हैं जो नहीं गिनी गईं। इसलिए वे सूर्य के शत्रु हैं।'),
    { table: { head: T(['Planet', 'Mul-Trikon', 'Exaltation lord', 'Friends', 'Neutral', 'Enemies'], ['ग्रह', 'मूलत्रिकोण', 'उच्च राशि का स्वामी', 'मित्र', 'सम', 'शत्रु']),
      rows: (l) => SEVEN.map((k) => { const c = count55(k); return [g(l, k), sname(l, c.mt), g(l, c.exL), byRel(l, k, 'friend'), byRel(l, k, 'neutral'), byRel(l, k, 'enemy')] }),
      caption: T('The same count for each planet, with the sign lords of ch.4 vv.6-24. It gives the grid above, cell for cell.', 'हर ग्रह के लिए वही गिनती, अध्याय 4 श्लोक 6-24 के राशि स्वामियों के साथ। इससे ऊपर की तालिका खाने दर खाना बनती है।') } },
    p('When a counted sign belongs to the planet itself, it is left out. Budh is exalted in its own Kanya, so it gains no friend that way.',
      'जब गिनी गई राशि ग्रह की अपनी हो, तो वह छोड़ दी जाती है। बुध अपनी ही कन्या में उच्च है, इसलिए उसे इस तरह कोई मित्र नहीं मिलता।'),
    p('BPHS does not say why these six places count as friendly. It states the count and then uses it.',
      'BPHS यह नहीं बताता कि ये छह स्थान मित्रता के क्यों गिने जाते हैं। वह गिनती बताता है और फिर उसका उपयोग करता है।'),
    ours('Other writers offer reasons for the count. We have not registered any of them, so this page gives none.',
      'दूसरे लेखक इस गिनती के कारण बताते हैं। हमने उनमें से कोई दर्ज नहीं किया, इसलिए यह पेज कोई कारण नहीं देता।'),
  ] }
  const friendship = {
    slug: 'learn/planet-friendship',
    title: T('Planet friendship and enmity in BPHS: natural, temporary and five-fold', 'BPHS में ग्रहों की मित्रता और शत्रुता: नैसर्गिक, तात्कालिक और पंचधा'),
    desc: T('How BPHS ch.3 vv.55-58 makes planets friends, neutrals or enemies: the natural grid, the temporary rule by house, the five-fold result, and what the verses leave open.',
      'BPHS अध्याय 3 श्लोक 55-58 ग्रहों को मित्र, सम या शत्रु कैसे बनाता है: नैसर्गिक तालिका, भाव से तात्कालिक नियम, पंचधा परिणाम, और जो श्लोक खुला छोड़ते हैं।'),
    h1: T('Friends and enemies among the planets', 'ग्रहों में मित्र और शत्रु'),
    tool: { href: '/', label: T('See these relations in your own chart', 'अपनी कुंडली में ये संबंध देखें') },
    sections: [
      { slot: 'natural', h: T('Natural friendship, BPHS ch.3 v.55', 'नैसर्गिक मित्रता, BPHS अध्याय 3 श्लोक 55'), body: [
        passage('BPHS Vol I ch.3 v.55', 'Note the signs which are the 4th, 2nd, 12th, 5th, 9th and the 8th from the Mūlatrikoṇa of a planet. The planets ruling such signs are its friends, apart from the lord of its exaltation sign. Lords other than these are its enemies. If a planet becomes its friend as well as its enemy … then it is neutral.'),
        p('Our engine applies this rule to each planet\'s Mul-Trikon sign. The grid below is the result.',
          'हमारा इंजन यह नियम हर ग्रह की मूलत्रिकोण राशि पर लगाता है। नीचे की तालिका उसका परिणाम है।'),
        fig((l) => F.friendGrid(l, SEVEN, NREL, (k) => g(l, k)),
          'Read along a row. Friendship need not be mutual, so Budh counts Surya a friend while Surya counts Budh neutral.',
          'पंक्ति के साथ पढ़ें। मित्रता आपसी हो यह ज़रूरी नहीं, इसलिए बुध सूर्य को मित्र मानता है पर सूर्य बुध को सम।'),
        p('Chandra has no enemies in this grid. Chandra\'s Mul-Trikon line is damaged in our scan, so its row rests on the usual reading.',
          'इस तालिका में चंद्र का कोई शत्रु नहीं है। चंद्र के मूलत्रिकोण की पंक्ति हमारी स्कैन प्रति में क्षतिग्रस्त है, इसलिए उसकी पंक्ति सामान्य पाठ पर टिकी है।'),
        p('BPHS gives Rahu and Ketu no Mul-Trikon. So this rule gives them no friends and no enemies.',
          'BPHS राहु और केतु को कोई मूलत्रिकोण नहीं देता। इसलिए यह नियम उन्हें न मित्र देता है न शत्रु।'),
      ] },
      { slot: 'temporary', h: T('Temporary friendship in a chart, BPHS ch.3 v.56', 'कुंडली में तात्कालिक मित्रता, BPHS अध्याय 3 श्लोक 56'), body: [
        passage('BPHS Vol I ch.3 v.56', 'The planet posited in the [10th], 4th, [11th], 3rd, 2nd or the [12th] from another becomes mutual friend. There is enmity otherwise. (This applies to a given horoscope)',
          null, { note: 'Our scan is damaged at the bracketed numbers. The repairs are the ones recorded in the engine (api/relationships.py).' }),
        fig((l) => F.temporaryWheel(l, DATA.temporary_friend_houses),
          'Count from the sign a planet sits in. A planet in the 2nd, 3rd, 4th, 10th, 11th or 12th sign from it is a temporary friend.',
          'ग्रह जिस राशि में है, वहाँ से गिनें। उससे 2, 3, 4, 10, 11 या 12वीं राशि में बैठा ग्रह तात्कालिक मित्र है।'),
        p('Temporary friendship is mutual. If one planet is in the 4th from another, the other is in the 10th from it.',
          'तात्कालिक मित्रता आपसी होती है। अगर एक ग्रह दूसरे से चौथे में है, तो दूसरा उससे दसवें में है।'),
        p('The verse has no temporary neutral. Any other place is temporary enmity.',
          'श्लोक में कोई तात्कालिक सम नहीं है। कोई और स्थान तात्कालिक शत्रुता है।'),
        ours('Two planets in the same sign are not in the verse\'s list. We read that as temporary enmity, as the verse says enmity otherwise. Many modern books read it as friendship.',
          'एक ही राशि के दो ग्रह श्लोक की सूची में नहीं हैं। हम इसे तात्कालिक शत्रुता पढ़ते हैं, क्योंकि श्लोक बाकी को शत्रुता कहता है। कई आधुनिक पुस्तकें इसे मित्रता पढ़ती हैं।'),
      ] },
      { slot: 'compound', h: T('The five-fold result, BPHS ch.3 vv.57-58', 'पंचधा परिणाम, BPHS अध्याय 3 श्लोक 57-58'), body: [
        passage('BPHS Vol I ch.3 vv.57-58', 'Should two planets be naturally and temporarily [friendly], they become [extremely] friendly. Friendship on one count and neutrality on another count make them friendly. Enmity on one count [combined] with [affinity] on the other turns [into] equality. Enmity and neutralship cause only enmity. Should there be enmity in both manners, extreme enmity is obtained.'),
        { table: { head: T(['Natural', 'Temporary', 'Five-fold result'], ['नैसर्गिक', 'तात्कालिक', 'पंचधा परिणाम']),
          rows: (l) => [['friend', 'friend', 'great'], ['neutral', 'friend', 'friend'], ['enemy', 'friend', 'neutral'], ['friend', 'enemy', 'neutral'], ['neutral', 'enemy', 'enemy'], ['enemy', 'enemy', 'greatE']].map((r) => r.map((x) => RW[x][l])),
          caption: T('The six cases of vv.57-58. Neutral never comes from the temporary count.', 'श्लोक 57-58 की छह स्थितियाँ। तात्कालिक गिनती से सम कभी नहीं आता।') } },
        p('The five-fold relation to a sign\'s lord grades a planet\'s strength by sign in ch.27 vv.2-4.',
          'राशि के स्वामी से पंचधा संबंध अध्याय 27 श्लोक 2-4 में राशि से ग्रह के बल का दर्जा तय करता है।'),
      ] },
      whyFriends,
      { h: T('What the verses do not say', 'श्लोक क्या नहीं कहते'), body: [
        p('In these verses, friendship grades a planet\'s place and strength. It is not a verdict on two people.',
          'इन श्लोकों में मित्रता ग्रह के स्थान और बल का दर्जा तय करती है। यह दो लोगों पर कोई निर्णय नहीं है।'),
        p('Kundli Milan\'s Graha Maitri uses a different text, Muhurta Chintamani ch.6 vv.27-28.',
          'कुंडली मिलान का ग्रह मैत्री एक अलग ग्रंथ लेता है, मुहूर्त चिंतामणि अध्याय 6 श्लोक 27-28।'),
        ours('The planet matrix in Full analysis shows all three relations for your own chart.',
          'पूरे विश्लेषण में ग्रह तालिका आपकी अपनी कुंडली के लिए तीनों संबंध दिखाती है।'),
      ] },
    ],
    refs: [[REF.bphs1, 'ch.3 vv.55-58, ch.4 vv.6-24, ch.27 vv.2-4'], [REF.mc, 'vv.27-28']],
    related: ['learn/planets-and-signs', 'learn/aspects-and-degrees', 'tools/kundli-matching'],
  }

  // ══════════════════════════════════════════════════════════════════════════════════════════
  //  4. Aspects and degrees
  // ══════════════════════════════════════════════════════════════════════════════════════════
  const FR = DATA.drishti.fraction
  const fracSym = (h) => ({ 0.25: '¼', 0.5: '½', 0.75: '¾' }[FR[h]] || '')
  const STAGES = { en: ['Bal', 'Kumar', 'Yuva', 'Vriddha', 'Passive'], hi: ['बाल', 'कुमार', 'युवा', 'वृद्ध', 'निष्क्रिय'] }
  const GRADES = { en: ['¼', '½', 'full', 'negligible', 'nil'], hi: ['¼', '½', 'पूर्ण', 'नगण्य', 'शून्य'] }
  const aspects = {
    slug: 'learn/aspects-and-degrees',
    title: T('Aspects and degrees in BPHS: drawn aspects, virupa strength, dignity and the five stages', 'BPHS में दृष्टि और अंश: दृष्टि के चित्र, विरूप बल, गरिमा और पाँच अवस्थाएँ'),
    desc: T('Diagrams of the planetary aspects of BPHS ch.26, their strength by degree, the exaltation and Mul-Trikon arcs of ch.3, the Bal to Passive stages of ch.45, and combustion.',
      'BPHS अध्याय 26 की ग्रह दृष्टि के चित्र, अंश से उनका बल, अध्याय 3 के उच्च और मूलत्रिकोण, अध्याय 45 की बाल से निष्क्रिय अवस्थाएँ, और अस्त।'),
    h1: T('Aspects and degrees, drawn', 'दृष्टि और अंश, चित्रों में'),
    tool: { href: '/', label: T('See the aspects and degrees in your chart', 'अपनी कुंडली में दृष्टि और अंश देखें') },
    sections: [
      { slot: 'aspects', h: T('Aspects by house, BPHS ch.26 vv.2-5', 'भाव से दृष्टि, BPHS अध्याय 26 श्लोक 2-5'), body: [
        p('Every planet aspects the 7th house from itself fully. Mangal also aspects the 4th and 8th, Guru the 5th and 9th, and Shani the 3rd and 10th.',
          'हर ग्रह अपने से सातवें भाव को पूर्ण देखता है। मंगल 4 और 8 को भी देखता है, गुरु 5 और 9 को, और शनि 3 और 10 को।'),
        fig((l) => F.aspectWheels(l, [
          { title: l === 'hi' ? 'हर ग्रह' : 'Every planet', full: [7], partial: [3, 10, 5, 9, 4, 8].map((h) => [h, h]) },
          { title: g(l, 'mars'), full: DATA.drishti.special.mars.concat(7) },
          { title: g(l, 'jupiter'), full: DATA.drishti.special.jupiter.concat(7) },
          { title: g(l, 'saturn'), full: DATA.drishti.special.saturn.concat(7) },
        ], fracSym),
          'The planet sits in house 1. Orange arrows are full aspects, and purple dashed lines are the partial aspects of the general scale.',
          'ग्रह भाव 1 में है। नारंगी तीर पूर्ण दृष्टि हैं, और बैंगनी टूटी रेखाएँ सामान्य माप की आंशिक दृष्टि हैं।'),
        p('Houses 1, 2, 6, 11 and 12 from a planet get no aspect. Ch.26 does not name Rahu or Ketu, so they cast none on this site.',
          'ग्रह से भाव 1, 2, 6, 11 और 12 पर कोई दृष्टि नहीं होती। अध्याय 26 राहु या केतु का नाम नहीं लेता, इसलिए साइट पर वे दृष्टि नहीं डालते।'),
        p('The text has no rule that the 3rd, 5th and 7th aspects are good. The full rules are on the Graha Drishti page.',
          'ग्रंथ में ऐसा कोई नियम नहीं कि 3, 5 और 7 की दृष्टि शुभ है। पूरे नियम ग्रह दृष्टि पेज पर हैं।'),
        ours('The distance sets how strong an aspect is. The site sorts an aspect as helping or harming by the nature of the planet that casts it (ch.3 v.11).',
          'दूरी तय करती है कि दृष्टि कितनी बलवान है। साइट दृष्टि को मदद या हानि में देखने वाले ग्रह के स्वभाव से बाँटती है (अध्याय 3 श्लोक 11)।'),
      ] },
      { h: T('Aspects by degree, BPHS ch.26 vv.6-12', 'अंश से दृष्टि, BPHS अध्याय 26 श्लोक 6-12'), body: [
        p('Verses 6 to 12 measure an aspect by the distance in degrees. The value runs from 0 to 60 virupas, and 60 is a full aspect.',
          'श्लोक 6 से 12 दृष्टि को अंशों की दूरी से मापते हैं। मान 0 से 60 विरूप तक है, और 60 पूर्ण दृष्टि है।'),
        fig((l) => F.virupaChart(l, [
          { name: l === 'hi' ? 'सामान्य' : 'General', color: '#3b3f9e', values: DATA.virupa.sun },
          { name: g(l, 'mars'), color: GCOL.mars, values: DATA.virupa.mars },
          { name: g(l, 'jupiter'), color: GCOL.jupiter, values: DATA.virupa.jupiter },
          { name: g(l, 'saturn'), color: GCOL.saturn, values: DATA.virupa.saturn },
        ]),
          'The general curve peaks at 180°, the 7th house. The special curves reach 60 at Mangal\'s 90° and 210°, Guru\'s 120° and 240°, and Shani\'s 60° and 270°.',
          'सामान्य वक्र 180° पर, यानी सातवें भाव पर, शिखर पर है। विशेष वक्र मंगल के 90° और 210°, गुरु के 120° और 240°, और शनि के 60° और 270° पर 60 तक पहुँचते हैं।'),
        p('At three points the special rules do not join the general one. They are Mangal at 210°, and Guru at 150° and 270°.',
          'तीन बिंदुओं पर विशेष नियम सामान्य नियम से नहीं जुड़ते। वे मंगल का 210°, और गुरु के 150° और 270° हैं।'),
        p('The chart draws those steps as the engine computes them. We do not smooth them.',
          'चित्र ये अंतर वैसे ही दिखाता है जैसे इंजन निकालता है। हम इन्हें चिकना नहीं करते।'),
      ] },
      { slot: 'dignity', h: T('Dignity by degree, BPHS ch.3 vv.49-54', 'अंश से गरिमा, BPHS अध्याय 3 श्लोक 49-54'), body: [
        p('Verses 49 and 50 give each planet a sign of exaltation and a deepest degree. The fall is the same degree of the seventh sign.',
          'श्लोक 49 और 50 हर ग्रह को उच्च राशि और परम उच्च अंश देते हैं। नीच सातवीं राशि का वही अंश है।'),
        p('Verses 51 to 54 give each Mul-Trikon arc. The rest of that sign is the planet\'s own sign.',
          'श्लोक 51 से 54 हर मूलत्रिकोण का भाग देते हैं। उस राशि का बाकी भाग ग्रह की स्वराशि है।'),
        fig((l) => F.dignityStrips(l, SEVEN, P, (k) => g(l, k), GCOL, signs(l)),
          'Each row is the whole zodiac for one planet. Shaded cells are its own signs, the gold bar its Mul-Trikon, and the triangles its deepest exaltation and fall.',
          'हर पंक्ति एक ग्रह के लिए पूरा राशिचक्र है। रंगे खाने उसकी स्वराशियाँ हैं, सुनहरी पट्टी मूलत्रिकोण, और त्रिकोण परम उच्च और नीच।'),
        { table: { head: T(['Planet', 'Exaltation', 'Fall', 'Mul-Trikon'], ['ग्रह', 'उच्च', 'नीच', 'मूलत्रिकोण']),
          rows: (l) => SEVEN.map((k) => [g(l, k), at(l, P[k].exaltation), at(l, P[k].debilitation), arc(l, P[k].moolatrikona)]),
          caption: T('BPHS Vol I ch.3 vv.49-54. Chandra\'s Mul-Trikon line is damaged in our scan.', 'BPHS खंड 1 अध्याय 3 श्लोक 49-54। चंद्र के मूलत्रिकोण की पंक्ति हमारी स्कैन प्रति में क्षतिग्रस्त है।') } },
        p('Budh\'s Kanya is cut three ways. It is exaltation to 15°, Mul-Trikon to 20°, and own sign after that.',
          'बुध की कन्या तीन भागों में बँटी है। 15° तक उच्च, 20° तक मूलत्रिकोण, और उसके बाद स्वराशि।'),
      ] },
      { slot: 'stages', h: T('Degrees inside a sign: the five stages, BPHS ch.45 vv.3-4', 'राशि के भीतर अंश: पाँच अवस्थाएँ, BPHS अध्याय 45 श्लोक 3-4'), body: [
        passage('BPHS Vol I ch.45 v.3', 'Infant, youthful, adolescent, old and dead are the states of planets placed in the ascending ord[e]r at the rate of six degrees in odd signs. This arrangement is reverse in the case of even signs.'),
        passage('BPHS Vol I ch.45 v.4', 'RESULTS : One fourth, half, full, negligible and ni[l] are the grades of results due to a planet in infant, youthful, adolescent, old and dead states.',
          null, { note: 'Our scan prints this verse in five pieces. The engine records how they join (api/avastha.py).' }),
        p('The site calls the five stages Bal, Kumar, Yuva, Vriddha and Passive.',
          'साइट पाँच अवस्थाओं को बाल, कुमार, युवा, वृद्ध और निष्क्रिय कहती है।'),
        fig((l) => F.stagesBar(l, STAGES[l], GRADES[l]),
          'Each stage is six degrees. The order runs forward in odd signs and backward in even signs.',
          'हर अवस्था छह अंश की है। विषम राशियों में क्रम आगे चलता है और सम राशियों में पीछे।'),
        p('The odd signs are Mesh, Mithun, Singh, Tula, Dhanu and Kumbh.',
          'विषम राशियाँ मेष, मिथुन, सिंह, तुला, धनु और कुंभ हैं।'),
      ] },
      { slot: 'combust', h: T('Combustion: close to the Sun', 'अस्त: सूर्य के पास'), body: [
        p('A planet close to Surya is called combust. BPHS gives no fixed distance for it.',
          'सूर्य के पास का ग्रह अस्त कहलाता है। BPHS इसके लिए कोई निश्चित दूरी नहीं देता।'),
        p('Its combustion in ch.7 vv.28-29 is a proportion across 0° to 180° from Surya.',
          'अध्याय 7 श्लोक 28-29 में अस्त सूर्य से 0° से 180° तक एक अनुपात है।'),
        p('The fixed distances below come from a translator\'s note in BPHS Vol I, given for longevity. The site marks them as the later traditional convention.',
          'नीचे की निश्चित दूरियाँ BPHS खंड 1 में अनुवादक की एक टिप्पणी से हैं, जो आयु के लिए दी गई है। साइट इन्हें बाद की परंपरा का नियम बताती है।'),
        { table: { head: T(['Planet', 'Within this distance of Surya'], ['ग्रह', 'सूर्य से इतनी दूरी के भीतर']),
          rows: (l) => Object.entries(DATA.combust_orbs).map(([k, d]) => [g(l, k), `${d}°`]),
          caption: T('Direct motion. Traditional tier, not Parashara. The retrograde column of the same note is damaged in our scan.', 'मार्गी गति। परंपरा का स्तर, पराशर नहीं। उसी टिप्पणी का वक्री स्तंभ हमारी स्कैन प्रति में क्षतिग्रस्त है।') } },
      ] },
    ],
    refs: [[REF.bphs1, 'ch.3 vv.11, 49-54; ch.7 vv.28-29 and the translator\'s note on combustion; ch.26 vv.2-12; ch.45 vv.3-4']],
    related: ['learn/graha-drishti', 'learn/planet-friendship', 'learn/read-a-chart'],
  }

  // ══════════════════════════════════════════════════════════════════════════════════════════
  //  5. How to read a chart, worked on BPHS's own example
  // ══════════════════════════════════════════════════════════════════════════════════════════
  const E = EX.grahas, LG = EX.lagna, lagLord = DATA.raashis[LG].lord
  const houseOf = (k) => E[k].house
  const STATE = { exalted: T('exalted', 'उच्च'), debilitated: T('in fall', 'नीच'), moolatrikona: T('Mul-Trikon', 'मूलत्रिकोण'), own: T('own sign', 'स्वराशि'),
    friend: T('friend\'s sign', 'मित्र राशि'), neutral: T('neutral sign', 'सम राशि'), enemy: T('enemy\'s sign', 'शत्रु राशि') }
  const COND = { 'in the Ascendant': T('in the Lagn', 'लग्न में'), 'in the 6th, the 8th, or the 12th house': T('in the 6th, 8th or 12th house', '6, 8 या 12वें भाव में'),
    'in his sign of exaltation': T('in its sign of exaltation', 'उच्च राशि में'), 'in his sign of debilitation': T('in its sign of fall', 'नीच राशि में'),
    'in his own sign': T('in its own sign', 'स्वराशि में'), "in a friend's sign": T('in a friend\'s sign', 'मित्र राशि में'), 'in an inimical sign': T('in an enemy\'s sign', 'शत्रु राशि में') }
  const VERD = { favourable: T('favourable', 'अनुकूल'), adverse: T('unfavourable', 'प्रतिकूल'), contested: T('both sides met', 'दोनों पक्ष'), not_stated: T('the verse names no condition met', 'श्लोक की कोई शर्त नहीं मिली') }
  const byHouse = (l) => { const o = {}; for (const k of NINE) (o[E[k].house] ||= []).push(`${g(l, k)} ${Math.floor(E[k].deg)}°`); o[1] = [(l === 'hi' ? 'लग्न' : 'Lagn'), ...(o[1] || [])]; return o }
  const bal = EX.balance_years, balY = Math.floor(bal), balM = Math.round((bal - balY) * 12)
  const STEPS = {
    en: ['Lagn', 'Houses and their lords', 'Where the lord sits', 'Occupants and aspects', 'Karakas', 'The D9', 'Dasha for timing'],
    hi: ['लग्न', 'भाव और उनके स्वामी', 'स्वामी कहाँ बैठा है', 'भाव के ग्रह और दृष्टि', 'कारक', 'D9', 'समय के लिए दशा'],
  }
  const profQuotes = [...new Set(SEVEN.flatMap((k) => EX.lagna_profile[k].quote.split(/(?<=\.)\s+/)))].join(' ')
  const read = {
    slug: 'learn/read-a-chart',
    title: T('How to read a birth chart step by step, worked on the BPHS example chart', 'जन्म कुंडली कैसे पढ़ें, कदम दर कदम, BPHS की उदाहरण कुंडली पर'),
    desc: T('The order the site reads a chart in: Lagn, house lords, dignity, aspects, karakas, the D9 and the Dasha, each step cited and worked on the standard chart of BPHS ch.29.',
      'साइट जिस क्रम में कुंडली पढ़ती है: लग्न, भाव स्वामी, गरिमा, दृष्टि, कारक, D9 और दशा, हर कदम संदर्भ सहित, BPHS अध्याय 29 की मानक कुंडली पर।'),
    h1: T('How to read a chart, step by step', 'कुंडली कैसे पढ़ें, कदम दर कदम'),
    tool: { href: '/', label: T('Read your own chart this way', 'अपनी कुंडली इसी तरह पढ़ें') },
    facts: (l) => [
      [l === 'hi' ? 'उदाहरण' : 'Example', l === 'hi' ? 'BPHS अध्याय 29' : 'BPHS ch.29'],
      [l === 'hi' ? 'लग्न' : 'Lagn', sname(l, LG)],
      [l === 'hi' ? 'लग्नेश' : 'Lagn lord', g(l, lagLord)],
      [l === 'hi' ? 'आत्मकारक' : 'Atmakaraka', g(l, EX.atmakaraka)],
      [l === 'hi' ? 'जन्म नक्षत्र' : 'Birth Nakshatr', l === 'hi' ? NAK_HI[EX.moon_nakshatra] : EX.moon_nakshatra],
    ],
    sections: [
      { slot: 'steps', h: T('The seven steps', 'सात कदम'), body: [
        fig((l) => F.stepsFlow(l, STEPS[l]),
          'The site reads a chart in these seven steps. Each step uses one rule from a named text.',
          'साइट कुंडली इन सात कदमों में पढ़ती है। हर कदम किसी नामित ग्रंथ का एक नियम लेता है।'),
        ours('The order of the steps is ours. It is the order of the site\'s own Explain my chart. The rule inside each step is the text\'s.',
          'कदमों का क्रम हमारा है। यह साइट के अपने कुंडली समझाएँ का क्रम है। हर कदम के भीतर का नियम ग्रंथ का है।'),
        list([
          'Lagn: the sign rising at birth (BPHS Vol I ch.3 vv.8-9).',
          'Houses and their lords: what each house stands for (ch.11), and its lord from the sign descriptions (ch.4).',
          'Where the lord sits, and its dignity there (ch.3 vv.49-55). The lord-in-house verses are ch.24.',
          'Planets in the house and full aspects on it (ch.26 vv.2-5), sorted by natural nature (ch.3 v.11) and the nature for the Lagn (ch.34).',
          'Karakas: the planet furthest through its sign is the Atmakaraka (ch.32 vv.3-8).',
          'The D9: each sign cut into nine (ch.6 v.12), the chart of the spouse (ch.7 vv.1-5).',
          'Dasha for timing: the Moon\'s Nakshatr gives the first lord (Vol II ch.46), and ch.47 vv.5-6 give the verdict.',
        ], [
          'लग्न: जन्म के समय उदय होती राशि (BPHS खंड 1 अध्याय 3 श्लोक 8-9)।',
          'भाव और उनके स्वामी: हर भाव किसका है (अध्याय 11), और राशि वर्णन से उसका स्वामी (अध्याय 4)।',
          'स्वामी कहाँ बैठा है, और वहाँ उसकी गरिमा (अध्याय 3 श्लोक 49-55)। भाव में स्वामी के श्लोक अध्याय 24 में हैं।',
          'भाव के ग्रह और उस पर पूर्ण दृष्टि (अध्याय 26 श्लोक 2-5)। इन्हें नैसर्गिक स्वभाव (अध्याय 3 श्लोक 11) और लग्न के लिए स्वभाव (अध्याय 34) से छाँटा जाता है।',
          'कारक: अपनी राशि में सबसे आगे गया ग्रह आत्मकारक है (अध्याय 32 श्लोक 3-8)।',
          'D9: हर राशि नौ भागों में (अध्याय 6 श्लोक 12), जीवनसाथी की कुंडली (अध्याय 7 श्लोक 1-5)।',
          'समय के लिए दशा: चंद्र का नक्षत्र पहला स्वामी देता है (खंड 2 अध्याय 46), और अध्याय 47 श्लोक 5-6 निर्णय देते हैं।',
        ]),
        ours('The site counts houses by whole signs, from the Lagn\'s sign. That is our choice for the house count.',
          'साइट भाव पूरी राशियों से गिनती है, लग्न की राशि से। भाव गिनने का यह हमारा चुनाव है।'),
      ] },
      { h: T('The example chart: BPHS\'s standard nativity', 'उदाहरण कुंडली: BPHS की मानक कुंडली'), body: [
        p('BPHS Vol I ch.29 uses one chart as its standard example. The book prints its longitudes, and our tests check them.',
          'BPHS खंड 1 अध्याय 29 एक कुंडली को अपने मानक उदाहरण के रूप में लेता है। पुस्तक उसके अंश छापती है, और हमारे परीक्षण उन्हें जाँचते हैं।'),
        p('It is the book\'s published example. No reader\'s birth details are used on this page.',
          'यह पुस्तक का छपा उदाहरण है। इस पेज पर किसी पाठक का जन्म विवरण नहीं लिया गया है।'),
        fig((l) => F.northChart(l, LG, byHouse(l), { 1: '#3b3f9e', [houseOf(lagLord)]: '#e8730c' }),
          `The Lagn is ${sname('en', LG)} in house 1. Its lord ${g('en', lagLord)} sits in house ${houseOf(lagLord)}, marked in orange. The small numbers are the signs.`,
          `लग्न ${sname('hi', LG)} भाव 1 में है। उसका स्वामी ${g('hi', lagLord)} भाव ${houseOf(lagLord)} में है, नारंगी में चिह्नित। छोटी संख्याएँ राशियाँ हैं।`),
        { table: { head: T(['Planet', 'Sign and degree', 'House', 'By sign', 'Nakshatr, pada', 'D9 sign'], ['ग्रह', 'राशि और अंश', 'भाव', 'राशि से', 'नक्षत्र, पाद', 'D9 राशि']),
          rows: (l) => NINE.map((k) => [g(l, k), `${sname(l, E[k].sign)} ${dms(E[k].deg)}`, String(E[k].house), E[k].state ? STATE[E[k].state][l] : '', `${l === 'hi' ? NAK_HI[E[k].nakshatra] : E[k].nakshatra}, ${E[k].pada}`, sname(l, E[k].d9)]),
          caption: T('Longitudes from BPHS Vol I ch.29. The other columns are our engine\'s, by the rules named on this page.', 'अंश BPHS खंड 1 अध्याय 29 से। बाकी स्तंभ हमारे इंजन के हैं, इस पेज पर बताए नियमों से।') } },
      ] },
      { h: T('The steps, worked', 'कदम, करके देखें'), body: [
        p(`Step 1. The Lagn is ${sname('en', LG)}. Its lord is ${g('en', lagLord)} (ch.4 vv.15-16).`,
          `कदम 1. लग्न ${sname('hi', LG)} है। उसका स्वामी ${g('hi', lagLord)} है (अध्याय 4 श्लोक 15-16)।`),
        p(`Step 2. Counting whole signs from ${sname('en', LG)}, ${sname('en', (LG + 8) % 12)} is the 9th house and ${sname('en', (LG + 9) % 12)} the 10th.`,
          `कदम 2. ${sname('hi', LG)} से पूरी राशियाँ गिनें, तो ${sname('hi', (LG + 8) % 12)} नौवाँ भाव है और ${sname('hi', (LG + 9) % 12)} दसवाँ।`),
        p(`Step 3. ${g('en', lagLord)} sits in ${sname('en', E[lagLord].sign)}, the ${houseOf(lagLord)}th house. ${sname('en', E[lagLord].sign)} is its sign of fall (ch.3 vv.49-50).`,
          `कदम 3. ${g('hi', lagLord)} ${sname('hi', E[lagLord].sign)} में है, जो ${houseOf(lagLord)}वाँ भाव है। ${sname('hi', E[lagLord].sign)} उसकी नीच राशि है (अध्याय 3 श्लोक 49-50)।`),
        p(`${g('en', 'jupiter')} sits in the same house, in its sign of exaltation (ch.3 vv.49-50).`,
          `${g('hi', 'jupiter')} उसी भाव में अपनी उच्च राशि में है (अध्याय 3 श्लोक 49-50)।`),
        p(`Step 4. Three planets sit in the 6th house: ${and('en', NINE.filter((k) => houseOf(k) === 6).map((k) => g('en', k)))}. ${g('en', 'saturn')} in the 8th fully aspects houses ${and('en', E.saturn.full_aspects_on_houses.map(String))}.`,
          `कदम 4. छठे भाव में तीन ग्रह हैं: ${and('hi', NINE.filter((k) => houseOf(k) === 6).map((k) => g('hi', k)))}। आठवें भाव का ${g('hi', 'saturn')} भाव ${and('hi', E.saturn.full_aspects_on_houses.map(String))} को पूर्ण देखता है।`),
        p(`The nature of each planet for a ${sname('en', LG)} Lagn is ch.34 vv.35-36.`,
          `${sname('hi', LG)} लग्न के लिए हर ग्रह का स्वभाव अध्याय 34 श्लोक 35-36 में है।`),
        passage('BPHS Vol I ch.34 vv.35-36', profQuotes),
        p(`Step 5. ${g('en', EX.atmakaraka)} has gone furthest through its sign, ${dms(E[EX.atmakaraka].deg)}. So it is the Atmakaraka, as the book's own table in ch.32 says.`,
          `कदम 5. ${g('hi', EX.atmakaraka)} अपनी राशि में सबसे आगे है, ${dms(E[EX.atmakaraka].deg)}। इसलिए वह आत्मकारक है, जैसा अध्याय 32 में पुस्तक की अपनी तालिका कहती है।`),
        p(`Step 6. In the D9, ${g('en', lagLord)} moves to ${sname('en', E[lagLord].d9)} and ${g('en', 'jupiter')} to ${sname('en', E.jupiter.d9)}. ${NINE.some((k) => E[k].d9 === E[k].sign) ? '' : 'No planet holds the same sign in both charts.'}`,
          `कदम 6. D9 में ${g('hi', lagLord)} ${sname('hi', E[lagLord].d9)} में और ${g('hi', 'jupiter')} ${sname('hi', E.jupiter.d9)} में जाता है। ${NINE.some((k) => E[k].d9 === E[k].sign) ? '' : 'कोई ग्रह दोनों कुंडलियों में एक ही राशि में नहीं है।'}`),
        p(`Step 7. ${g('en', 'moon')} is in ${EX.moon_nakshatra}, whose lord is ${g('en', EX.first_dasha)}. So the first Maha-Dasha is ${g('en', EX.first_dasha)}'s (Vol II ch.46 vv.12-14).`,
          `कदम 7. ${g('hi', 'moon')} ${NAK_HI[EX.moon_nakshatra]} में है, जिसका स्वामी ${g('hi', EX.first_dasha)} है। इसलिए पहली महादशा ${g('hi', EX.first_dasha)} की है (खंड 2 अध्याय 46 श्लोक 12-14)।`),
        p(`About ${Math.round(EX.moon_fraction_gone * 100)}% of ${EX.moon_nakshatra} was passed at birth. So about ${balY} years and ${balM} months of ${g('en', EX.first_dasha)}'s ${years[EX.first_dasha]} years remain (ch.46 v.16).`,
          `जन्म के समय ${NAK_HI[EX.moon_nakshatra]} का लगभग ${Math.round(EX.moon_fraction_gone * 100)}% बीत चुका था। इसलिए ${g('hi', EX.first_dasha)} के ${years[EX.first_dasha]} वर्षों में से लगभग ${balY} वर्ष ${balM} महीने बचे हैं (अध्याय 46 श्लोक 16)।`),
        passage('BPHS Vol II ch.47 vv.5-6', 'The effects are favourable if, at the commencement of the Dasa, the Dasa lord be in the Ascendant, in his sign of exaltation, in his own sign or in a friend\'s sign. The results are unfavourable if the Dasa lord be in the 6th, the 8th, or the 12th house, in his sign of debilitation or in an inimical sign.'),
        { table: { head: T(['Maha-Dasha', 'Years', 'Conditions met', 'By vv.5-6'], ['महादशा', 'वर्ष', 'मिली शर्तें', 'श्लोक 5-6 से']),
          rows: (l) => EX.dasha_order.map((k) => { const v = EX.verdicts[k]; const c = [...v.favourable, ...v.adverse].map((x) => COND[x][l])
            return [g(l, k), String(years[k]), c.length ? c.join(', ') : '', VERD[v.state][l]] }),
          caption: T('The first four Maha-Dashas of the example. The verse tests the lord\'s birth place, so the verdict does not change during the period.', 'उदाहरण की पहली चार महादशाएँ। श्लोक स्वामी का जन्म स्थान जाँचता है, इसलिए अवधि में निर्णय नहीं बदलता।') } },
        p(`For Rahu the verse's sign tests do not apply, and the ${houseOf('rahu')}th house is not in its list. So the verse says nothing about this period.`,
          `राहु पर श्लोक की राशि जाँच लागू नहीं होती, और ${houseOf('rahu')}वाँ भाव उसकी सूची में नहीं है। इसलिए श्लोक इस अवधि पर कुछ नहीं कहता।`),
      ] },
      { h: T('What this reading does not do', 'यह पढ़ना क्या नहीं करता'), body: [
        p('Each step is shown on its own. The site does not add the steps into one score or one verdict on a life.',
          'हर कदम अलग दिखाया जाता है। साइट कदमों को जोड़कर एक अंक या जीवन पर एक निर्णय नहीं बनाती।'),
        p('A lifespan is never dated. A passage about a death or a loss is shown only when you ask for it.',
          'आयु की कोई तिथि कभी नहीं दी जाती। मृत्यु या हानि वाला अंश तभी दिखता है जब आप माँगें।'),
        p('Nothing is sold, and no remedy is prescribed.',
          'कुछ बेचा नहीं जाता, और कोई उपाय नहीं बताया जाता।'),
      ] },
    ],
    refs: [[REF.bphs1, 'ch.3 vv.8-11, 49-55; ch.4; ch.6 v.12; ch.7 vv.1-5; ch.11; ch.24; ch.26 vv.2-5; ch.29 (the standard nativity); ch.32 vv.3-8; ch.34 vv.35-36'],
      [REF.bphs2, 'ch.46 vv.12-16, ch.47 vv.5-6']],
    related: ['learn/aspects-and-degrees', 'learn/vimshottari-dasha', 'learn/navamsa-d9'],
  }

  // What the kundli chooser needs on the page (seo/study.mjs): names, lords, classes. Facts only, from data.json.
  const study = {
    graha: Object.fromEntries(NINE.map((k) => [k, [GRAHA[k].en, GRAHA[k].hi]])), signs: [RASI.en, RASI.hi], west: [RASI.west, RASI.hi], nakHi: NAK_HI,
    rasiLord: DATA.raashis.map((r) => r.lord), rasiAttr: DATA.raashis.map((r) => ({ kind: [w('en', r.modality), w('hi', r.modality)], sex: [w('en', r.gender), w('hi', r.gender)] })),
    naks: DATA.nakshatras.map((n) => ({ en: n.name, hi: NAK_HI[n.name], lord: n.lord, gana: [cls('en', n.gana), cls('hi', n.gana)], yoni: [cls('en', n.yoni), cls('hi', n.yoni)], nadi: [cls('en', n.nadi), cls('hi', n.nadi)] })),
    natural: NREL, planets: Object.fromEntries(SEVEN.map((k) => [k, { exaltation: P[k].exaltation, debilitation: P[k].debilitation }])), example: EX,
  }
  return [astronomy, properties, friendship, aspects, read].map((pg) => ({ ...pg, study }))
}
