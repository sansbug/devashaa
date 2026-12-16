"""Our Hindi for the yoga_notes passages (see hi_passages.py). GENERATED: English keys are
copied from the engine's registered text, Hindi is devashaa's rendering of the English translation."""
HI = {
    "Not Ṣaḍbala-gated. But requires the natural benefic/malefic assignment; Mercury's and the Moon's benefic status is context-dependent (association / waxing-waning) — an engine choice, not stated in the śloka.":
        'षड्बल पर निर्भर नहीं। पर इसमें ग्रहों का नैसर्गिक शुभ/पाप विभाजन चाहिए। बुध और चंद्र का शुभ होना संदर्भ पर निर्भर है (संगति / बढ़ता-घटता चंद्र)। यह गणना का अपना चुनाव है, श्लोक में नहीं कहा गया।',
    'Not Ṣaḍbala-gated. Requires natural benefic/malefic assignment (Moon waxing/waning, Mercury association) which the śloka does not spell out.':
        'षड्बल पर निर्भर नहीं। इसमें नैसर्गिक शुभ/पाप विभाजन चाहिए (चंद्र बढ़ता/घटता, बुध की संगति), जो श्लोक स्पष्ट नहीं करता।',
    "Not Ṣaḍbala-gated; requires natural benefic/malefic split (Moon phase, Mercury association) — an engine convention, not fixed by the śloka. Santhanam's 'or' is inclusive of both axis-conditions holding jointly (the classical reading).":
        "षड्बल पर निर्भर नहीं। इसमें नैसर्गिक शुभ/पाप विभाजन चाहिए (चंद्र की कला, बुध की संगति), जो गणना की परिपाटी है, श्लोक से तय नहीं। अनुवाद का 'या' दोनों शर्तों के एक साथ होने को भी शामिल करता है (शास्त्रीय पाठ)।",
    'Not Ṣaḍbala-gated; requires natural benefic/malefic split, an engine convention not fixed by the śloka.':
        'षड्बल पर निर्भर नहीं। इसमें नैसर्गिक शुभ/पाप विभाजन चाहिए, जो गणना की परिपाटी है, श्लोक से तय नहीं।',
    'The void-if-earlier-Nabhasa exclusion (v.17) requires the engine to first evaluate all Asraya/Dala/Akriti yogas and suppress this Sankhya yoga if any fires.':
        'पहले के नाभस योग होने पर यह योग निरस्त होता है (श्लोक 17)। इसलिए गणना पहले सभी आश्रय/दल/आकृति योग जाँचती है, और उनमें से कोई बने तो यह संख्या योग नहीं दिखाती।',
    'Void-if-earlier-Nabhasa exclusion applies (v.17).':
        'पहले के नाभस योग होने पर निरस्त होने का नियम लागू है (श्लोक 17)।',
    "No Sadbala/rupa gating in the sloka; 'friendly Navamsa' is planetary-friendship-based and computable, so left clean.":
        "श्लोक में षड्बल/रूप की कोई शर्त नहीं। 'मित्र नवांश' ग्रह-मैत्री पर आधारित है और गणना हो सकती है, इसलिए इसे बिना शर्त रखा गया।",
    "The king / minister / army-chief tier is explicitly assigned 'according to the strength of the participating planets' (balakramat). Engine can detect the geometry (benefics in 6/7/8 from Moon) but must refuse to assign the specific tier, which depends on planetary strength (rupas/Sadbala).":
        "शासक / मंत्री / सेनापति का स्तर स्पष्ट रूप से 'भाग लेने वाले ग्रहों के बल के अनुसार' (बलक्रमात्) दिया गया है। गणना ज्यामिति पहचान सकती है (चंद्र से 6/7/8 में शुभ ग्रह), पर विशिष्ट स्तर नहीं बता सकती, क्योंकि वह ग्रहों के बल (रूप/षड्बल) पर निर्भर है।",
    'Gradation is by COUNT of benefics, not by rupa-strength, so left clean.':
        'श्रेणी शुभ ग्रहों की गिनती से है, रूप-बल से नहीं, इसलिए इसे बिना शर्त रखा गया।',
    'The kendra-from-ascendant cancellation clause (d) is stated in this Santhanam translation as part of the sloka body (not a Notes import); implement it as a defined breaker of the yoga.':
        'लग्न से केंद्र वाला निरस्तीकरण खंड (घ) इस अनुवाद में श्लोक के मूल भाग के रूप में दिया गया है (टिप्पणियों से नहीं लिया गया)। इसे योग को तोड़ने वाली निश्चित शर्त के रूप में लागू करें।',
    'Sloka 4: benefics causing the yoga give the stated effects; malefics produce contrary effects. So the sign of each effect clause flips by the benefic/malefic nature of the planet(s) forming the yoga — a defined (non-strength) modifier.':
        'श्लोक 4: योग बनाने वाले शुभ ग्रह कहे गए फल देते हैं, पाप ग्रह उलटे फल देते हैं। इसलिए हर फल-खंड का अर्थ योग बनाने वाले ग्रह(ग्रहों) के शुभ/पाप स्वभाव से पलट जाता है। यह एक निश्चित (बल से स्वतंत्र) संशोधक है।',
    'Sloka 4 benefic/malefic polarity modifier applies (benefic -> stated effects, malefic -> contrary).':
        'श्लोक 4 का शुभ/पाप वाला संशोधक लागू है (शुभ -> कहे गए फल, पाप -> उलटे फल)।',
    "Primary clause requires 'the ascendant lord is strong' (Sadbala/rupas). Engine can detect 4th-lord/Jupiter mutual angularity and the alternative parivartana-free clause, but must refuse the strength claim. The alternative clause (4th-lord own/exalt + conjunct 10th-lord) is fully computable from D1.":
        "मुख्य खंड में 'लग्नेश बलवान हो' (षड्बल/रूप) चाहिए। गणना चतुर्थेश/गुरु की परस्पर केंद्र स्थिति और परिवर्तन-रहित वैकल्पिक खंड पहचान सकती है, पर बल का दावा नहीं कर सकती। वैकल्पिक खंड (चतुर्थेश अपनी/उच्च राशि में + दशमेश के साथ) पूरी तरह लग्न कुंडली से निकल सकता है।",
    "Both clauses gate on 'ascendant lord is strong' / '9th lord is strong' (Sadbala). Engine detects the 5th-6th-lord mutual angularity and the asc-lord+10th-lord-in-movable-sign geometry, but must refuse the strength claim.":
        "दोनों खंड 'लग्नेश बलवान हो' / 'नवमेश बलवान हो' (षड्बल) पर निर्भर हैं। गणना पंचमेश-षष्ठेश की परस्पर केंद्र स्थिति और चर राशि में लग्नेश+दशमेश की ज्यामिति पहचानती है, पर बल का दावा नहीं कर सकती।",
    "Both clauses gate on '9th lord is strong' (Sadbala). 'Occupied' in the primary clause is unspecified as to which planets. Engine detects the house-occupancy and Venus/Jupiter/asc-lord-in-kendra geometry, but must refuse the strength claim.":
        "दोनों खंड 'नवमेश बलवान हो' (षड्बल) पर निर्भर हैं। मुख्य खंड में 'ग्रह हों' यह नहीं बताता कि कौन से ग्रह। गणना भाव में ग्रह और केंद्र में शुक्र/गुरु/लग्नेश की ज्यामिति पहचानती है, पर बल का दावा नहीं कर सकती।",
    "Gates on 'ascendant lord is strong' (Sadbala). Also under-specified: the sloka does not say which planets or how many must occupy the good positions. Engine can flag the dignity placements but must refuse the strength claim and cannot pin an exact predicate count.":
        "'लग्नेश बलवान हो' (षड्बल) पर निर्भर। यह अधूरा भी है: श्लोक नहीं बताता कि कौन से या कितने ग्रह शुभ स्थानों में हों। गणना गरिमा वाली स्थितियाँ दिखा सकती है, पर बल का दावा नहीं कर सकती और शर्तों की ठीक गिनती तय नहीं कर सकती।",
    "FLAG: the task grouped Srinatha with the strength-gated yogas, but the numbered sloka contains NO Sadbala/'is strong' term — its only 'strength' element is the 10th-lord's exaltation, which is a D1 dignity. Marked clean per CITE-OR-REFUSE. If the engine is to honour the task's blanket strength-gate label, override here; otherwise it is fully computable.":
        "सूचना: कार्य-सूची ने श्रीनाथ योग को बल पर निर्भर योगों में रखा था, पर गिने गए श्लोक में षड्बल/'बलवान हो' जैसा कोई शब्द नहीं है। इसका एकमात्र 'बल' तत्व दशमेश का उच्च होना है, जो लग्न कुंडली की गरिमा है। 'उद्धरण दो या मना करो' के नियम से इसे बिना शर्त रखा गया। यदि गणना को कार्य-सूची का सामान्य बल-शर्त वाला लेबल मानना हो, तो यहाँ बदलें; वरना यह पूरी तरह गणना योग्य है।",
    'Uses D9 for the fourth chain member (Navamsa dispositor). D9 is within the permitted D1/D9 scope, so marked clean rather than partial; note the D9 dependence for implementation.':
        'शृंखला के चौथे सदस्य (नवांश का स्वामी) के लिए नवांश (D9) का उपयोग होता है। D9 अनुमत D1/D9 सीमा में है, इसलिए इसे आंशिक नहीं, बिना शर्त रखा गया। लागू करते समय D9 पर निर्भरता ध्यान में रखें।',
    "Gated on 'the Moon endowed with strength' (bala). Engine can verify vargottama (D9 available) and the 4+ aspect count but must refuse the strength claim (implies Ṣaḍbala/Chandra-bala not modelled).":
        "'चंद्र बल से युक्त हो' (बल) पर निर्भर। गणना वर्गोत्तम (D9 उपलब्ध है) और 4 या अधिक दृष्टियों की गिनती जाँच सकती है, पर बल का दावा नहीं कर सकती (इसके लिए षड्बल/चंद्र-बल चाहिए, जो यहाँ नहीं बनाया गया)।",
    '9th lord in a kendra, in its own, mula-trikona or exaltation sign; the ascendant lord endowed with strength.':
        'नवमेश केंद्र में, अपनी, मूलत्रिकोण या उच्च राशि में; लग्नेश बल से युक्त।',
    "Gated on 'the ascendant lord endowed with strength' — resolved against the Shadbala engine (lagna lord at or above its minimum).":
        "'लग्नेश बल से युक्त हो' पर निर्भर: यह षड्बल गणना से तय होता है (लग्नेश अपनी न्यूनतम सीमा पर या उससे ऊपर)।",
    '6th lord in the 6th, 8th or 12th; or the 6th joined or aspected by malefics.':
        'षष्ठेश छठे, आठवें या बारहवें भाव में; या छठा भाव पाप ग्रहों से युक्त या दृष्ट।',
    "Adh.6 v.57 states the condition for each house in one sentence: its lord in the 6th, 8th or 12th, OR the house joined or aspected by malefics. devashaa reports which of the two clauses holds. Popular sites' 'Viparita Raja Yoga' is the first clause only. Malefics here are the seven-planet set (waning Moon, Sun, Mars, Saturn, afflicted Mercury); 'aspected' is a full graha drishti. Rahu and Ketu are not counted.":
        "अध्याय 6 श्लोक 57 हर भाव की शर्त एक वाक्य में देता है: उसका स्वामी छठे, आठवें या बारहवें में, या भाव पाप ग्रहों से युक्त या दृष्ट। devashaa बताता है कि दोनों में से कौन सा खंड लागू है। लोकप्रिय साइटों का 'विपरीत राजयोग' केवल पहला खंड है। यहाँ पाप ग्रह सात ग्रहों में से हैं (घटता चंद्र, सूर्य, मंगल, शनि, पीड़ित बुध)। 'दृष्ट' का अर्थ पूर्ण ग्रह दृष्टि है। राहु और केतु नहीं गिने जाते।",
    '8th lord in the 6th, 8th or 12th; or the 8th joined or aspected by malefics.':
        'अष्टमेश छठे, आठवें या बारहवें भाव में; या आठवाँ भाव पाप ग्रहों से युक्त या दृष्ट।',
    '12th lord in the 6th, 8th or 12th; or the 12th joined or aspected by malefics.':
        'द्वादशेश छठे, आठवें या बारहवें भाव में; या बारहवाँ भाव पाप ग्रहों से युक्त या दृष्ट।',
    "A planet in its debilitation sign, and the lord of that sign or the lord of the planet's exaltation sign in a kendra from the Lagn or the Moon.":
        'कोई ग्रह अपनी नीच राशि में, और उस राशि का स्वामी या उस ग्रह की उच्च राशि का स्वामी लग्न या चंद्र से केंद्र में।',
    "Sastri's note to Adh.7 v.26: some read 'the lord of the exaltation sign' as the planet that is EXALTED in the debilitation sign. devashaa evaluates both readings, labels which one holds, and chooses neither. Kendra = whole-sign 1st/4th/7th/10th.":
        "अनुवादक की टिप्पणी (अध्याय 7 श्लोक 26): कुछ लोग 'उच्च राशि का स्वामी' को वह ग्रह पढ़ते हैं जो उस नीच राशि में उच्च होता है। devashaa दोनों पाठ जाँचता है, बताता है कि कौन सा लागू है, और किसी एक को नहीं चुनता। केंद्र = पूरी राशि वाले पहले/चौथे/सातवें/दसवें भाव।",
    "A planet in its debilitation sign, and the lord of that sign and the lord of the planet's exaltation sign in kendras from each other.":
        'कोई ग्रह अपनी नीच राशि में, और उस राशि का स्वामी तथा उस ग्रह की उच्च राशि का स्वामी एक-दूसरे से केंद्र में।',
    'A planet in its debilitation sign, aspected by the lord of that sign.':
        'कोई ग्रह अपनी नीच राशि में, उस राशि के स्वामी से दृष्ट।',
    "v.28's stronger form (outside the 6th/8th/12th) is reported in the detail.":
        'श्लोक 28 का अधिक बलवान रूप (छठे/आठवें/बारहवें से बाहर) विवरण में बताया गया है।',
    'Four or more of the seven planets in one sign, powerful.':
        'सात ग्रहों में से चार या अधिक एक राशि में, बलवान।',
    "'Powerful' is resolved against the Shadbala engine: the yoga fructifies when four or more of the planets in that sign are strong. Planetary war ('defeat', stanza 1) is not evaluated. Rahu and Ketu are not counted.":
        "'बलवान' षड्बल गणना से तय होता है: योग तब फलता है जब उस राशि के चार या अधिक ग्रह बलवान हों। ग्रह युद्ध ('पराजय', श्लोक 1) नहीं जाँचा गया। राहु और केतु नहीं गिने जाते।",
    '1st lord in the 6th, 8th or 12th; or the 1st joined or aspected by malefics.':
        'लग्नेश छठे, आठवें या बारहवें भाव में; या पहला भाव पाप ग्रहों से युक्त या दृष्ट।',
    "Effect read from the 1950 scan's text layer (OCR); the page image is a JBIG2 layer this toolchain cannot decode, so it is not page-image checked.":
        'फल 1950 के स्कैन की पाठ-परत (OCR) से पढ़ा गया। पृष्ठ की छवि JBIG2 परत है जिसे यह उपकरण नहीं खोल सकता, इसलिए इसे पृष्ठ-छवि से नहीं जाँचा गया।',
    '2nd lord in the 6th, 8th or 12th; or the 2nd joined or aspected by malefics.':
        'द्वितीयेश छठे, आठवें या बारहवें भाव में; या दूसरा भाव पाप ग्रहों से युक्त या दृष्ट।',
    "Effect read from the 1950 scan's text layer (OCR); the page image is a JBIG2 layer this toolchain cannot decode, so it is not page-image checked. 'A barren wife' rendered as 'a childless marriage' (gender).":
        "फल 1950 के स्कैन की पाठ-परत (OCR) से पढ़ा गया। पृष्ठ की छवि JBIG2 परत है जिसे यह उपकरण नहीं खोल सकता, इसलिए इसे पृष्ठ-छवि से नहीं जाँचा गया। 'बांझ पत्नी' को 'निःसंतान विवाह' लिखा गया (लिंग-निरपेक्ष)।",
    '3rd lord in the 6th, 8th or 12th; or the 3rd joined or aspected by malefics.':
        'तृतीयेश छठे, आठवें या बारहवें भाव में; या तीसरा भाव पाप ग्रहों से युक्त या दृष्ट।',
    "Effect read from the 1950 scan's text layer (OCR); the page image is a JBIG2 layer this toolchain cannot decode, so it is not page-image checked. One OCR word ('bhame', likely 'shame' or 'fame') is left out rather than guessed. 'Brothers' rendered as 'siblings'.":
        "फल 1950 के स्कैन की पाठ-परत (OCR) से पढ़ा गया। पृष्ठ की छवि JBIG2 परत है जिसे यह उपकरण नहीं खोल सकता, इसलिए इसे पृष्ठ-छवि से नहीं जाँचा गया। OCR का एक शब्द ('bhame', शायद 'shame' या 'fame') अनुमान लगाने के बजाय छोड़ दिया गया। 'भाई' को 'भाई-बहन' लिखा गया।",
    '4th lord in the 6th, 8th or 12th; or the 4th joined or aspected by malefics.':
        'चतुर्थेश छठे, आठवें या बारहवें भाव में; या चौथा भाव पाप ग्रहों से युक्त या दृष्ट।',
    "Effect read from the 1950 scan's text layer (OCR); the page image is a JBIG2 layer this toolchain cannot decode, so it is not page-image checked. The verse's last clause (attachment to 'a low female') is omitted (section 5: caste/gender).":
        "फल 1950 के स्कैन की पाठ-परत (OCR) से पढ़ा गया। पृष्ठ की छवि JBIG2 परत है जिसे यह उपकरण नहीं खोल सकता, इसलिए इसे पृष्ठ-छवि से नहीं जाँचा गया। श्लोक का अंतिम खंड ('नीच स्त्री' से लगाव) छोड़ दिया गया (नीति §5: जाति/लिंग)।",
    '5th lord in the 6th, 8th or 12th; or the 5th joined or aspected by malefics.':
        'पंचमेश छठे, आठवें या बारहवें भाव में; या पाँचवाँ भाव पाप ग्रहों से युक्त या दृष्ट।',
    '7th lord in the 6th, 8th or 12th; or the 7th joined or aspected by malefics.':
        'सप्तमेश छठे, आठवें या बारहवें भाव में; या सातवाँ भाव पाप ग्रहों से युक्त या दृष्ट।',
    "Effect read from the 1950 scan's text layer (OCR); the page image is a JBIG2 layer this toolchain cannot decode, so it is not page-image checked. 'Lose his wife' rendered as 'losing a spouse'; 'others' wives' as 'adultery' (gender).":
        "फल 1950 के स्कैन की पाठ-परत (OCR) से पढ़ा गया। पृष्ठ की छवि JBIG2 परत है जिसे यह उपकरण नहीं खोल सकता, इसलिए इसे पृष्ठ-छवि से नहीं जाँचा गया। 'पत्नी को खोना' को 'जीवनसाथी का वियोग' लिखा गया, और 'परस्त्री' को 'व्यभिचार' (लिंग-निरपेक्ष)।",
    '9th lord in the 6th, 8th or 12th; or the 9th joined or aspected by malefics.':
        'नवमेश छठे, आठवें या बारहवें भाव में; या नौवाँ भाव पाप ग्रहों से युक्त या दृष्ट।',
    '10th lord in the 6th, 8th or 12th; or the 10th joined or aspected by malefics.':
        'दशमेश छठे, आठवें या बारहवें भाव में; या दसवाँ भाव पाप ग्रहों से युक्त या दृष्ट।',
    '11th lord in the 6th, 8th or 12th; or the 11th joined or aspected by malefics.':
        'एकादशेश छठे, आठवें या बारहवें भाव में; या ग्यारहवाँ भाव पाप ग्रहों से युक्त या दृष्ट।',
    "Effect read from the 1950 scan's text layer (OCR); the page image is a JBIG2 layer this toolchain cannot decode, so it is not page-image checked. 'Brotherhood' rendered as 'ties with siblings'.":
        "फल 1950 के स्कैन की पाठ-परत (OCR) से पढ़ा गया। पृष्ठ की छवि JBIG2 परत है जिसे यह उपकरण नहीं खोल सकता, इसलिए इसे पृष्ठ-छवि से नहीं जाँचा गया। 'भाईचारा' को 'भाई-बहनों से संबंध' लिखा गया।",
    'The 10th lord (an angle) related to the 9th lord (a trine): exchange, mutual aspect, conjunction, or mutual angular or trinal placement.':
        'दशमेश (केंद्र) का नवमेश (त्रिकोण) से संबंध: परिवर्तन, परस्पर दृष्टि, युति, या परस्पर केंद्र या त्रिकोण में स्थिति।',
    'Popular name. No registered text gives it. BPHS ch.41 v.28 states the rule for any angle lord and any trine lord; this entry is its 9th-lord and 10th-lord case.':
        'लोकप्रिय नाम। कोई पंजीकृत ग्रंथ यह नाम नहीं देता। ग्रंथ (अध्याय 41 श्लोक 28) किसी भी केंद्रेश और त्रिकोणेश का नियम देता है; यह प्रविष्टि उसका नवमेश और दशमेश वाला रूप है।',
    "The verse says only 'relationship'. The five kinds are Santhanam's Notes to v.28, which call exchange, mutual aspect and conjunction more powerful and the other two lesser; devashaa reports which kinds hold and does not weigh them. When one planet rules both the 9th and the 10th there is no pair to relate, and no yoga is reported. vv.29-34 (the pair's divisional dignities) are not evaluated.":
        "श्लोक केवल 'संबंध' कहता है। पाँच प्रकार श्लोक 28 पर अनुवादक की टिप्पणियाँ हैं, जो परिवर्तन, परस्पर दृष्टि और युति को अधिक बलवान और बाकी दो को कम कहती हैं। devashaa बताता है कि कौन से प्रकार लागू हैं, पर उन्हें तौलता नहीं। जब एक ही ग्रह नौवें और दसवें दोनों का स्वामी हो, तो संबंध के लिए कोई जोड़ी नहीं होती और कोई योग नहीं दिखाया जाता। श्लोक 29-34 (जोड़ी की वर्ग गरिमा) नहीं जाँचे गए।",
    'The Sun and Mercury in the same sign.':
        'सूर्य और बुध एक ही राशि में।',
    'B.V. Raman, Three Hundred Important Combinations (1947), no. 24. The stanza itself gives no name.':
        'बी.वी. रमन, थ्री हंड्रेड इम्पॉर्टेंट कॉम्बिनेशंस (1947), क्रमांक 24। श्लोक स्वयं कोई नाम नहीं देता।',
    "The stanza asks only that the two share a sign. Raman (modern) adds that Mercury should be more than 10 degrees from the Sun; that is his condition, not the text's, and is not applied. The distance is reported in the detail.":
        'श्लोक केवल इतना माँगता है कि दोनों एक राशि में हों। एक आधुनिक लेखक जोड़ते हैं कि बुध सूर्य से 10 अंश से अधिक दूर हो। यह उनकी शर्त है, ग्रंथ की नहीं, और लागू नहीं की गई। दूरी विवरण में बताई गई है।',
    'The Moon and Mars in the same sign.':
        'चंद्र और मंगल एक ही राशि में।',
    "The stanza's list of what is sold (women, wives or, in Row's Notes, wines, and pots) is not reproduced (section 5: gender).":
        'श्लोक में क्या बेचा जाता है उसकी सूची (स्त्रियाँ, पत्नियाँ या, अनुवादक की टिप्पणियों में, मदिरा, और बर्तन) नहीं दोहराई गई (नीति §5: लिंग)।',
    'B.V. Raman, Three Hundred Important Combinations (1947), no. 6. The stanza itself gives no name.':
        'बी.वी. रमन, थ्री हंड्रेड इम्पॉर्टेंट कॉम्बिनेशंस (1947), क्रमांक 6। श्लोक स्वयं कोई नाम नहीं देता।',
    "The stanza asks only that the two share a sign. Raman (modern) would also count the Moon and Mars in mutual aspect; that is his reading, not the text's, and is not applied.":
        'श्लोक केवल इतना माँगता है कि दोनों एक राशि में हों। एक आधुनिक लेखक चंद्र और मंगल की परस्पर दृष्टि को भी गिनेंगे। यह उनका पाठ है, ग्रंथ का नहीं, और लागू नहीं किया गया।',
    "A yoga is listed only when its geometric condition is met. Strength-gated yogas are resolved against the Ṣaḍbala engine. A yoga 'fructifies' when the gating graha is strong. It 'does not fructify' when the geometry is present but that strength is lacking. Effects are the cited śloka, not a fated prediction. There is no per-yoga score.":
        "कोई योग तभी दिखाया जाता है जब उसकी ज्यामितीय शर्त पूरी हो। बल पर निर्भर योग षड्बल गणना से तय होते हैं। योग तब 'फलता है' जब शर्त वाला ग्रह बलवान हो। जब ज्यामिति हो पर वह बल न हो, तो वह 'नहीं फलता'। फल उद्धृत श्लोक के हैं, नियत भविष्यवाणी नहीं। किसी योग का कोई अंक नहीं है।",
}
