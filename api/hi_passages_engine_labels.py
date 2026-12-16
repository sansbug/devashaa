"""Our Hindi for the full analysis's signal labels and the engine's own reasons (see hi_passages.py).
Written by hand: these are the site's words (and the Vimsopaka band words of BPHS ch.7 vv.26-27, as the
engine names them), not a text's passage. PATTERNS covers labels built from a template with numbers."""
import re

HI = {
    "not capable of giving auspicious results":
        "शुभ फल देने में समर्थ नहीं",
    "yields some good effects":
        "कुछ अच्छे फल देता है",
    "indicative of mediocre effect":
        "मध्यम फल का संकेत",
    "yields wholly favourable effects":
        "पूरी तरह अनुकूल फल देता है",
    "the Sun is the source of combustion":
        "सूर्य ही अस्त होने का कारण है",
    "Rāhu/Ketu are shadow points. Combustion does not apply":
        "राहु/केतु छाया बिंदु हैं। उन पर अस्त होना लागू नहीं होता",
    "No exaltation point exists for the nodes, so there is no distance to one.":
        "राहु-केतु का कोई उच्च बिंदु नहीं है, इसलिए उससे कोई दूरी नहीं है।",
    "No debilitation point is given for Rāhu and Ketu, so there are no exaltation rays to start from.":
        "राहु और केतु का कोई नीच बिंदु नहीं दिया गया है, इसलिए उच्च रश्मियों की गणना का कोई आरंभ नहीं है।",
    "Jāgradādi is read from the graha's dignity, which BPHS does not assign to Rāhu or Ketu (ch.3 v.50).":
        "जाग्रदादि अवस्था ग्रह की गरिमा से पढ़ी जाती है, जो ग्रंथ राहु या केतु को नहीं देता (अध्याय 3 श्लोक 50)।",
    "BPHS assigns Rāhu and Ketu no exaltation, debilitation or mūlatrikoṇa. v.50's note says only that 'there are different views'. The absence is the finding.":
        "ग्रंथ राहु और केतु को कोई उच्च, नीच या मूलत्रिकोण नहीं देता। श्लोक 50 की टिप्पणी बस इतना कहती है कि 'इस पर अलग-अलग मत हैं'। यह अनुपस्थिति ही निष्कर्ष है।",
    "Viṁśopaka rests on the graha's relationship with each division's lord. BPHS gives Rāhu and Ketu no rāśi lordship and no natural relationships (ch.3 v.50), so the ladder has no rung for them. This is an absence in the text, not a missing feature.":
        "विंशोपक हर वर्ग के स्वामी से ग्रह के संबंध पर टिका है। ग्रंथ राहु और केतु को न किसी राशि का स्वामित्व देता है, न नैसर्गिक संबंध (अध्याय 3 श्लोक 50), इसलिए इस क्रम में उनका कोई स्थान नहीं है। यह ग्रंथ में अनुपस्थिति है, साइट की कोई कमी नहीं।",
    "Cheṣṭā bala requires each graha's Seeghrocha (śīghrocca). BPHS ch.27 vv.24-25 instructs its use but never tabulates a single value. The word appears three times in 1,034 pages, always undefined. There is also no worked Ṣaḍbala example in either volume to validate against.":
        "चेष्टा बल के लिए हर ग्रह का शीघ्रोच्च चाहिए। ग्रंथ (अध्याय 27 श्लोक 24-25) इसका प्रयोग बताता है, पर इसका एक भी मान तालिका में नहीं देता। यह शब्द 1,034 पृष्ठों में तीन बार आता है और हर बार अपरिभाषित है। जाँच के लिए किसी भी खंड में षड्बल का हल किया उदाहरण भी नहीं है।",
    "Cheṣṭā Raśmi needs the graha's Seeghrocha, which BPHS never tabulates. Only Sūrya and Chandra avoid it (vv.3-4).":
        "चेष्टा रश्मि के लिए ग्रह का शीघ्रोच्च चाहिए, जो ग्रंथ कभी तालिका में नहीं देता। केवल सूर्य और चंद्र इससे बचते हैं (श्लोक 3-4)।",
    "vv.26-27 read 'below 5', 'above 5 but below [10]', 'upto [15]', 'above 15'. A score of exactly 5.0, 10.0 or 15.0 is not addressed by the sloka. Each band here is taken as [low, high) — lower bound inclusive.":
        "श्लोक 26-27 कहते हैं: '5 से कम', '5 से ऊपर पर [10] से कम', '[15] तक', '15 से ऊपर'। ठीक 5.0, 10.0 या 15.0 के अंक पर श्लोक कुछ नहीं कहता। यहाँ हर श्रेणी [निचला, ऊपरी) ली गई है: निचली सीमा शामिल।",
    "modern secular mean longitudes (Meeus), not Raman's Book-of-Fate tables; kendra is ayanāṁśa-independent":
        "आधुनिक औसत देशांतर (मीयस), रमन की 'बुक ऑफ फेट' तालिकाएँ नहीं। केंद्र अयनांश पर निर्भर नहीं।",
    "kranti from tropical longitude, β=0, 24° obliquity (Raman's method)":
        "क्रांति सायन देशांतर से, β=0, 24° झुकाव (रमन की विधि)",
    "Keeping the planets at birth as it is, prepare various Bhava charts with respect to each special ascendant and analyse as done for the natal ascendant.":
        "जन्म के ग्रहों को वैसा ही रखकर, हर विशेष लग्न से अलग-अलग भाव कुंडलियाँ बनाएँ और जन्म लग्न की तरह उनका विश्लेषण करें।",
    "The second reduction asks if a sign holds a planet. The main figures count the seven planets only. Some software also counts the sign of the Lagn. That reading is shown beside them.":
        "दूसरा शोधन पूछता है कि किसी राशि में ग्रह है या नहीं। मुख्य आँकड़े केवल सात ग्रह गिनते हैं। कुछ सॉफ्टवेयर लग्न की राशि भी गिनते हैं। वह गणना उनके साथ दिखाई गई है।",
    "The book prints two measures for Kanya. Its table gives 6 and its verse reads differently. Both sums are shown where they differ.":
        "पुस्तक कन्या के लिए दो मान छापती है। उसकी तालिका 6 देती है और उसका श्लोक कुछ और पढ़ता है। जहाँ योग अलग हैं, वहाँ दोनों दिखाए गए हैं।",
    "Rao rejects the commentators' rule of adding/deducting a year for an exalted/debilitated lord (it can zero out a sign, and 'no rashi can ever have zero years'), and rejects fractional/expired-portion lengths (P.S. Sastri's method) — full years only, minimum 1, maximum 12.":
        "राव टीकाकारों का यह नियम नहीं मानते कि उच्च/नीच स्वामी के लिए एक वर्ष जोड़ा/घटाया जाए (इससे कोई राशि शून्य हो सकती है, और 'किसी राशि के शून्य वर्ष नहीं हो सकते'), और भिन्न या बीते भाग वाली अवधियाँ (पी.एस. शास्त्री की विधि) भी नहीं मानते। केवल पूरे वर्ष, कम से कम 1, अधिक से अधिक 12।",
    "lord of the debilitation sign": "नीच राशि का स्वामी",
    "no strength gate (computable from D1)": "बल की कोई शर्त नहीं (लग्न कुंडली से गणना योग्य)",
    "the planets in that sign (stanza 1: 'powerful')": "उस राशि के ग्रह (श्लोक 1: 'बलवान')",
    "participating benefics (balakramat)": "भाग लेने वाले शुभ ग्रह (बलक्रमात्)",
    "beyond the mean orb, within the sum (Charak p.125 note)": "औसत दीप्तांश से बाहर, योग के भीतर (चरक पृष्ठ 125 टिप्पणी)",
    "rāśyanta — the fast graha at 29°+ operates from the next sign": "राश्यंत: 29°+ पर तेज ग्रह अगली राशि से काम करता है",
    "planet exalted in that sign": "उस राशि में उच्च होने वाला ग्रह",
    "formed via a clause requiring no Ṣaḍbala — fully computable from D1":
        "ऐसे खंड से बना जिसमें षड्बल की शर्त नहीं: पूरी तरह लग्न कुंडली से गणना योग्य",
    "the office follows the participants' strength order": "पद भाग लेने वाले ग्रहों के बल के क्रम से तय होता है",
    "the Moon is not made year-lord even when strongest and aspecting (Charak p.80)":
        "चंद्र को वर्षेश नहीं बनाया जाता, भले ही वह सबसे बलवान हो और दृष्टि डालता हो (चरक पृष्ठ 80)",
}

# Planet keys as the engine writes them inside a template, in the site's Hindi.
_G = {"sun": "सूर्य", "moon": "चंद्र", "mars": "मंगल", "mercury": "बुध", "jupiter": "गुरु", "venus": "शुक्र",
      "saturn": "शनि", "rahu": "राहु", "ketu": "केतु"}
_GK = "(sun|moon|mars|mercury|jupiter|venus|saturn|rahu|ketu)"
# The gate roles of yogas.py _GATE_ROLE, as they appear in a yoga's strength basis.
_ROLE = {"ascendant lord": "लग्नेश", "9th lord": "नवमेश", "ascendant / 9th lord": "लग्नेश / नवमेश",
         "the Moon": "चंद्र", "required graha": "आवश्यक ग्रह"}
_RK = "(ascendant lord|9th lord|ascendant / 9th lord|the Moon|required graha)"
_STATE = {"exalted": "उच्च", "debilitated": "नीच", "moolatrikona": "मूलत्रिकोण", "own": "अपनी राशि",
          "friend": "मित्र राशि", "neutral": "सम राशि", "enemy": "शत्रु राशि", "great friend": "अधिमित्र राशि",
          "great enemy": "अधिशत्रु राशि", "node": "छाया ग्रह"}

PATTERNS = [
    (r"Ishta ([\d.]+) and Kashta ([\d.]+), of 60\. Good rays ([\d.]+) and bad rays ([\d.]+), of 8\.",
     r"इष्ट \1 और कष्ट \2, 60 में से। शुभ रश्मियाँ \3 और अशुभ रश्मियाँ \4, 8 में से।"),
    (r"([\d.]+)° short of exact", r"परम उच्च से \1° पहले"),
    (r"([\d.]+)° past exact", r"परम उच्च से \1° आगे"),
    # dasha_effects.py: the ch.47 vv.5-6 verdict details
    (r"ruled by " + _GK + r", a natural (friend|enemy)",
     lambda m: f"{_G[m[1]]} की राशि, नैसर्गिक {'मित्र' if m[2] == 'friend' else 'शत्रु'}"),
    (r"the rāśi is ruled by " + _GK, lambda m: f"राशि का स्वामी {_G[m[1]]} स्वयं"),
    # functional.py: maraka reasons and the ch.34 lordship reasons
    (r"conjoined the maraka lord " + _GK, lambda m: f"मारक स्वामी {_G[m[1]]} के साथ युति"),
    (r"7th from the maraka lord " + _GK, lambda m: f"मारक स्वामी {_G[m[1]]} से सातवाँ"),
    (r"lord of maraka house \[([\d, ]+)\]", r"मारक भाव [\1] का स्वामी"),
    (r"malefic occupying the (\d+)(?:st|nd|rd|th)", r"\1वें भाव में बैठा पाप ग्रह"),
    (r"vv\.2-7: owns \(([\d, ]+)\) — 'will give evil effects'", r"श्लोक 2-7: (\1) का स्वामी, 'अशुभ फल देगा'"),
    (r"v\.13: owns angle \(([\d, ]+)\) and trine \(([\d, ]+)\)", r"श्लोक 13: केंद्र (\1) और त्रिकोण (\2) का स्वामी"),
    (r"vv\.2-7 \+ note\(4\): evil \(([\d, ]+)\) vs trine \(([\d, ]+)\), mūlatrikoṇa in the (\d+)th decides",
     r"श्लोक 2-7 + टिप्पणी(4): अशुभ (\1) बनाम त्रिकोण (\2), \3वें में मूलत्रिकोण निर्णय करता है"),
    (r"vv\.2-7: lagna lord \('specially auspicious'\) but also owns evil house \(([\d, ]+)\)",
     r"श्लोक 2-7: लग्नेश ('विशेष रूप से शुभ') पर अशुभ भाव (\1) का भी स्वामी"),
    (r"vv\.2-7: kendrādhipatya doṣa — natural benefic owning angle \(([\d, ]+)\) \(severity rank (\d) of 4\)",
     r"श्लोक 2-7: केंद्राधिपत्य दोष, नैसर्गिक शुभ ग्रह केंद्र (\1) का स्वामी (गंभीरता का क्रम 4 में से \2)"),
    (r"vv\.2-7: 'the lord of a trine will give auspicious results' \(([\d, ]+)\)",
     r"श्लोक 2-7: 'त्रिकोण का स्वामी शुभ फल देगा' (\1)"),
    (r"vv\.2-7: 'the effects due to the lords of the 12th, and 8th will depend on their association' \(([\d, ]+)\)",
     r"श्लोक 2-7: 'बारहवें और आठवें के स्वामियों के फल उनकी संगति पर निर्भर होंगे' (\1)"),
    # yogas.py: a strength-gated yoga's basis
    (r"the " + _RK + r" is strong \(Ṣaḍbala ≥ minimum\)", lambda m: f"{_ROLE[m[1]]} बलवान है (षड्बल ≥ न्यूनतम)"),
    (r"the " + _RK + r" is not strong, so the yoga does not fructify",
     lambda m: f"{_ROLE[m[1]]} बलवान नहीं, इसलिए योग नहीं फलता"),
    (r"the office follows the participants' strength order; strongest is " + _GK,
     lambda m: f"पद भाग लेने वाले ग्रहों के बल के क्रम से तय होता है; सबसे बलवान {_G[m[1]]}"),
    (r"(\d+) of (\d+) planets in the sign are strong \(stanza 1 needs four\)(?:; the strongest is " + _GK + r")?"
     r"(; it is combust, so stanza 2 applies: honouring renunciates, not renouncing)?",
     lambda m: (f"राशि के {m[2]} में से {m[1]} ग्रह बलवान हैं (श्लोक 1 को चार चाहिए)"
                + (f"; सबसे बलवान {_G[m[3]]}" if m[3] else "")
                + ("; वह अस्त है, इसलिए श्लोक 2 लागू: संन्यासियों का सम्मान, स्वयं संन्यास नहीं" if m[4] else ""))),
    # tajika.py: the year-lord steps
    (_GK + r" is strongest \(([\d.]+)\) but does not aspect the lagna \(lagna is its (\d+)th\) — excluded",
     lambda m: f"{_G[m[1]]} सबसे बलवान है ({m[2]}) पर लग्न को नहीं देखता (लग्न उससे {m[3]}वाँ है): बाहर"),
    # matrix.py: a house ledger's line for its lord
    (_GK + r" \((exalted|debilitated|moolatrikona|own|friend|neutral|enemy|great friend|great enemy|node)\), rules from house (\d+)",
     lambda m: f"{_G[m[1]]} ({_STATE[m[2]]}), भाव {m[3]} से शासन"),
    # antardasa.py: where the Antar-Dasha lord stands (the Ask answer's reading line)
    (r"the antardaśā lord stands in the (.+?) from the (lagna|dasa lord)",
     lambda m: (f"अंतर्दशा का स्वामी {'लग्न' if m[2] == 'lagna' else 'दशा के स्वामी'} से "
                + re.sub(r"(\d+)(?:st|nd|rd|th)", r"\1वें", m[1]) + " में है")),
    # matrix.py: a ledger's list of planets and their weights ("jupiter·1.0, moon·0.5")
    (r"(?:(?:sun|moon|mars|mercury|jupiter|venus|saturn|rahu|ketu)·[\d.]+(?:, |$))+",
     lambda m: re.sub(_GK, lambda g: _G[g[1]], m[0])),
    (r"sthira kāraka " + _GK, lambda m: f"स्थिर कारक {_G[m[1]]}"),
    # a ledger's occupants: two or more planet keys (one alone may be a code value, so it is never matched)
    (_GK + r"(?:, " + _GK[:-1] + r"))+", lambda m: re.sub(_GK, lambda g: _G[g[1]], m[0])),
]
