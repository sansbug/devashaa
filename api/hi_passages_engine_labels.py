"""Our Hindi for the full analysis's signal labels and the engine's own reasons (see hi_passages.py).
Written by hand: these are the site's words (and the Vimsopaka band words of BPHS ch.7 vv.26-27, as the
engine names them), not a text's passage. PATTERNS covers labels built from a template with numbers."""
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
}

PATTERNS = [
    (r"Ishta ([\d.]+) and Kashta ([\d.]+), of 60\. Good rays ([\d.]+) and bad rays ([\d.]+), of 8\.",
     r"इष्ट \1 और कष्ट \2, 60 में से। शुभ रश्मियाँ \3 और अशुभ रश्मियाँ \4, 8 में से।"),
    (r"([\d.]+)° short of exact", r"परम उच्च से \1° पहले"),
    (r"([\d.]+)° past exact", r"परम उच्च से \1° आगे"),
]
