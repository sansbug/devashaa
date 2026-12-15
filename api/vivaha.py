"""
Marriage Muhurta: the days and hours Muhūrta Cintāmaṇi accepts or rejects for a wedding — CLASSICAL tier.

Source: Daivajña Rāma, Muhūrta Cintāmaṇi, ch.6 (Vivāha) with three verses of ch.1 and two of ch.5,
in Girish Chand Sharma's translation (the owner's PDF 512429522-Muhurtha-Chinthamani.pdf, printed
page = PDF page − 4). Every verse used here was read from the PAGE IMAGES on 2026-12-15 and its
number taken from the Sanskrit printed above it. Each `gist` is OUR short rendering of what the
translation prints. It is never our translation of the Sanskrit and never the translator's prose.

What this module does: it tests a day, and then each rising sign of that day, against the verses
below. Each test names its verse and reports ok / avoid / fault / regional / depends. There is NO
score, no ranking and no "best" day.
  * A stretch is LISTED when the season verses and 6.55 (Nakshatr, Tithi, weekday, Vedha) accept it.
  * A named fault verse met on it (6.45, 6.61, 6.67, 6.70) is reported beside it and does not hide it.
  * Latta, Upagraha and the burnt Tithi are "regional": 6.69 and the translator's note limit them.
  * A rising sign is ok, lifted (a verse rejects it and a removal verse of the text, 6.83 or 6.88-91, is
    met) or avoid. The fault and the removal are both shown. Neither is merged into the other.

Verse and translator kept apart (`kind`):
  * the verse gives the signs, Nakshatrs, Tithis, distances and houses;
  * the TRANSLATOR's notes give: the combustion arcs of 11° and 9° (p.129), the weekdays "Monday,
    Wednesday, Thursday and Friday" (p.191, in brackets), the Guru / Sun / Moon house table (p.152),
    the whole-Nakshatr Vedha by a malefic (p.193) and the region of the burnt Tithi (p.201).

Faults in the printed book, declared and handled (never silently fixed):
  * pp.219-220: the English lags one verse behind the Sanskrit. The dusk hour is cited by the
    Sanskrit verses that carry the word Godhūli: 6.99 (the praise) and 6.101 (what still rejects it).
  * p.184: the translation of 6.44 has the direct malefic in the 12th and the retrograde one in the
    2nd, and p.185 explains it so. The first Note on p.184 prints the reverse. The verse is followed.
  * p.196: the Note counts Rahu's kick forwards, the verse (6.59) backwards. The verse is followed.

OURS, declared in `readings`: natural malefics are the Sun, Mangal, Shani, Rahu and Ketu. Houses are
counted by whole signs from the rising sign. Two planets are "together" when they share a sign. Two
lords are "friends" when each names the other a friend in 6.27-28 (or one planet rules both signs).
Both fortnights are taken for the Tithi junctions of 6.43. A Ghati is 24 minutes.

NOT tested, each named in `not_checked` with its reason: the days of "childhood" and "old age" around
a setting of Guru or Shukr (the text records four opinions, 5.27-28), the Sun's southern course (5.26
names it, 6.13 allows Scorpio), the rules for a first-born child and the family (6.14-18), Pata
(6.60), Kharjura (6.62: the text itself records two counts), Ardha-yama and Kulika (6.64-65), Bana
(6.71-74), the Visha Ghatis (6.49-51), the Navamsha lords' aspects (6.76-78), the Vimshopaka count
(6.92), and every fault that needs an observed portent, an eclipse or "strength".

Results that name a death, widowhood or the loss of children (6.44, 6.45, 6.83, 6.101 and the notes on
Vedha and Latta) are NOT carried. The page says only that the text rejects the hour.
"""
from __future__ import annotations

import datetime as _dt
from zoneinfo import ZoneInfo

import swisseph as swe

import ashtakoota
import ashtakoota_rules as R
import panchang
import panchang_masa
from shadbala_context import _sun_events
from vedic import CALC_FLAGS, _configure_thread, _norm360

MC = "Muhūrta Cintāmaṇi"
NAK = 360.0 / 27
PADA = NAK / 4
NAV = 30.0 / 9
GHATI = 24.0 / 1440.0          # one Ghati, in days
MAX_DAYS = 190

IPL = {"sun": swe.SUN, "moon": swe.MOON, "mars": swe.MARS, "mercury": swe.MERCURY,
       "jupiter": swe.JUPITER, "venus": swe.VENUS, "saturn": swe.SATURN, "rahu": swe.MEAN_NODE}
MALEFIC = {"sun", "mars", "saturn", "rahu", "ketu"}
BENEFIC = {"mercury", "jupiter", "venus"}
FALL = {"sun": 6, "moon": 7, "mars": 3, "mercury": 11, "jupiter": 9, "venus": 5, "saturn": 0}

TITHI_EN = ["Pratipada", "Dwitiya", "Tritiya", "Chaturthi", "Panchami", "Shashthi", "Saptami", "Ashtami",
            "Navami", "Dashami", "Ekadashi", "Dwadashi", "Trayodashi", "Chaturdashi"]
TITHI_HI = ["प्रतिपदा", "द्वितीया", "तृतीया", "चतुर्थी", "पंचमी", "षष्ठी", "सप्तमी", "अष्टमी", "नवमी", "दशमी",
            "एकादशी", "द्वादशी", "त्रयोदशी", "चतुर्दशी"]
WD_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
WD_HI = ["रविवार", "सोमवार", "मंगलवार", "बुधवार", "गुरुवार", "शुक्रवार", "शनिवार"]


def _v(verse, page, en, hi, kind="verse"):
    return {"citation": f"{MC} {verse}", "verse": verse, "page": page, "kind": kind,
            "gist": {"en": en, "hi": hi}, "confidence": "page_image"}


# ── the register (Sharma's verse numbers and printed pages) ──
VERSES = {
    "1.46-47": _v("1.46-47", 37,
                  "Marriage is among the rites the text sets aside while Guru or Shukr is combust, old or newly risen. It sets them aside in an added or a dropped lunar month too.",
                  "गुरु या शुक्र अस्त, वृद्ध या बाल हों तो ग्रंथ जिन कर्मों को टालता है, उनमें विवाह भी है। अधिक मास और क्षय मास में भी यही है।"),
    "1.48": _v("1.48", "37-38",
               "The same rites are set aside while Guru is in Leo or Capricorn. They are set aside while Guru and the Sun share a sign.",
               "गुरु सिंह या मकर में हो तब भी ये कर्म टाले जाते हैं। गुरु और सूर्य एक राशि में हों तब भी।"),
    "1.49-50": _v("1.49-50", "38-39",
                  "With Guru in Leo the rule changes by region. The first five quarters from Magha are rejected everywhere. The rest is rejected between the Ganga and the Godavari, unless the Sun is in Aries. Kalinga, Gaur and Gujarat reject all of it.",
                  "गुरु सिंह में हो तो नियम प्रदेश के अनुसार बदलता है। मघा से पहले पाँच चरण हर जगह वर्जित हैं। बाकी भाग गंगा और गोदावरी के बीच वर्जित है, जब तक सूर्य मेष में न हो। कलिंग, गौड़ और गुजरात में पूरा समय वर्जित है।"),
    "5.27n": _v("5.27, note", 129,
                "The translator's note calls Guru combust within 11° of the Sun and Shukr within 9°.",
                "अनुवादक की टिप्पणी में गुरु सूर्य से 11° के भीतर और शुक्र 9° के भीतर अस्त माने गए हैं।", kind="note"),
    "6.12": _v("6.12", 151,
               "Marriage is good when Guru is favourable for the bride, the Sun for the groom, and the Moon for both.",
               "गुरु वधू के लिए, सूर्य वर के लिए और चंद्र दोनों के लिए शुद्ध हो तो विवाह शुभ है।"),
    "6.12t": _v("6.12, table", 152,
                "The translator's table counts the house from the birth Moon sign. Sun: 3, 6, 10, 11 favourable. Moon: 3, 6, 7, 10, 11. Guru: 2, 5, 7, 9, 11. Houses 4, 8 and 12 are unfavourable for all three. The other houses form a middle row.",
                "अनुवादक की सारणी जन्म राशि से भाव गिनती है। सूर्य: 3, 6, 10, 11 शुभ। चंद्र: 3, 6, 7, 10, 11। गुरु: 2, 5, 7, 9, 11। भाव 4, 8 और 12 तीनों के लिए अशुभ हैं। बाकी भाव बीच की पंक्ति में हैं।", kind="speculum"),
    "6.13": _v("6.13", 152,
               "Marriage is good while the Sun is in Gemini, Aquarius, Capricorn, Scorpio, Taurus or Aries. With the Sun in Gemini, only the first ten bright days of Ashadha are taken.",
               "सूर्य मिथुन, कुंभ, मकर, वृश्चिक, वृष या मेष में हो तो विवाह शुभ है। सूर्य मिथुन में हो तो आषाढ़ शुक्ल के केवल पहले दस दिन लिए जाते हैं।"),
    "6.43": _v("6.43", 183,
               "Three junctions are rejected. One is the two Ghatis on each side where Jyeshtha, Revati and Ashlesha meet the next Nakshatr. One is the half Ghati where a water sign meets a fire sign rising. One is the Ghati where a Purna Tithi meets a Nanda Tithi.",
               "तीन संधियाँ वर्जित हैं। एक, ज्येष्ठा, रेवती और आश्लेषा के अंत और अगले नक्षत्र के आरंभ की दो दो घटी। दूसरी, जल राशि के लग्न के अंत और अग्नि राशि के आरंभ की आधी घटी। तीसरी, पूर्णा तिथि के अंत और नंदा तिथि के आरंभ की एक घटी।"),
    "6.44": _v("6.44", 184,
               "Kartari forms when a direct malefic is in the house 12 from the rising sign and a retrograde malefic is in house 2. The text rejects it.",
               "लग्न से भाव 12 में मार्गी पाप ग्रह और भाव 2 में वक्री पाप ग्रह हो तो कर्तरी बनती है। ग्रंथ इसे वर्जित करता है।"),
    "6.45": _v("6.45", 185,
               "The verse reads the Moon by its company. With Budh or Guru it is good. With the Sun, Mangal, Shukr, Shani or two malefics it is not.",
               "श्लोक चंद्र को उसके साथी ग्रह से देखता है। बुध या गुरु के साथ शुभ है। सूर्य, मंगल, शुक्र, शनि या दो पाप ग्रहों के साथ नहीं।"),
    "6.46": _v("6.46", "185-186",
               "A rising sign that is the eighth from the birth Lagn or the birth Moon sign is not good. The fault does not apply when one planet rules both signs or the two lords are friends.",
               "जन्म लग्न या जन्म राशि से आठवीं राशि का लग्न शुभ नहीं है। दोनों राशियों का स्वामी एक हो या दोनों स्वामी मित्र हों तो दोष नहीं लगता।"),
    "6.47": _v("6.47", 186,
               "When that eighth sign is Pisces, Taurus, Cancer, Scorpio, Capricorn or Virgo, the fault does not apply.",
               "वह आठवीं राशि मीन, वृष, कर्क, वृश्चिक, मकर या कन्या हो तो दोष नहीं लगता।"),
    "6.48": _v("6.48", 187,
               "A rising sign that is the twelfth from the birth Lagn is said to bring quarrels to the couple.",
               "जन्म लग्न से बारहवीं राशि का लग्न दंपति में कलह देने वाला कहा गया है।"),
    "6.55": _v("6.55", 191,
               "Marriage is good in Mrigashira, Hasta, Mula, Anuradha, Magha, Rohini, Revati, the three Uttaras and Swati, when free of Vedha. Rikta Tithis and Amavasya are left out, and the day must be an auspicious one.",
               "मृगशिरा, हस्त, मूल, अनुराधा, मघा, रोहिणी, रेवती, तीनों उत्तरा और स्वाति में, वेध न हो तो, विवाह शुभ है। रिक्ता तिथि और अमावस्या छोड़ी जाती हैं, और वार शुभ होना चाहिए।"),
    "6.55n": _v("6.55, translator's words", 191,
                "The translator adds in brackets that the auspicious days are Monday, Wednesday, Thursday and Friday.",
                "अनुवादक ने कोष्ठक में जोड़ा है कि शुभ वार सोमवार, बुधवार, गुरुवार और शुक्रवार हैं।", kind="note"),
    "6.56": _v("6.56", 192,
               "A planet in one Nakshatr of a pair pierces the other. The fourth quarter pierces the first and the third pierces the second.",
               "जोड़ी के एक नक्षत्र में बैठा ग्रह दूसरे को वेधता है। चौथा चरण पहले को और तीसरा चरण दूसरे को वेधता है।"),
    "6.56n": _v("6.56, note", 193,
                "The translator's note rejects only the pierced quarter. It rejects the whole Nakshatr when the planet is a malefic.",
                "अनुवादक की टिप्पणी केवल विद्ध चरण को छोड़ती है। ग्रह पाप हो तो पूरा नक्षत्र छोड़ती है।", kind="note"),
    "6.59": _v("6.59", 196,
               "Each planet kicks one Nakshatr. Budh, Rahu and Shukr kick the seventh, ninth and fifth behind them. The Sun, Shani, Guru and Mangal kick the twelfth, eighth, sixth and third ahead.",
               "हर ग्रह एक नक्षत्र पर लत्ता मारता है। बुध, राहु और शुक्र अपने से पीछे सातवें, नौवें और पाँचवें पर। सूर्य, शनि, गुरु और मंगल आगे बारहवें, आठवें, छठे और तीसरे पर।"),
    "6.61": _v("6.61", "197-198",
               "The verse lists six pairs of signs. They are Leo with Aries, Taurus with Capricorn, Libra with Aquarius, Virgo with Pisces, Cancer with Scorpio, and Sagittarius with Gemini. The Sun in one sign of a pair and the Moon in the other is a fault.",
               "श्लोक राशियों की छह जोड़ियाँ देता है। सिंह और मेष, वृष और मकर, तुला और कुंभ, कन्या और मीन, कर्क और वृश्चिक, धनु और मिथुन। जोड़ी की एक राशि में सूर्य और दूसरी में चंद्र हो तो दोष है।"),
    "6.63": _v("6.63", 199,
               "Upagraha forms when the Moon's Nakshatr is the 5th, 7th, 8th, 10th, 14th, 15th, 18th, 19th or 21st to 25th from the Sun's.",
               "चंद्र का नक्षत्र सूर्य के नक्षत्र से 5, 7, 8, 10, 14, 15, 18, 19 या 21 से 25वाँ हो तो उपग्रह दोष बनता है।"),
    "6.66": _v("6.66", 201,
               "One Tithi is burnt for each pair of the Sun's signs. Sagittarius and Pisces burn the 2nd, Taurus and Aquarius the 4th, Cancer and Aries the 6th. Virgo and Gemini burn the 8th, Leo and Scorpio the 10th, Capricorn and Libra the 12th.",
               "सूर्य की राशियों की हर जोड़ी के लिए एक तिथि दग्ध है। धनु और मीन में द्वितीया, वृष और कुंभ में चतुर्थी, कर्क और मेष में षष्ठी, कन्या और मिथुन में अष्टमी, सिंह और वृश्चिक में दशमी, मकर और तुला में द्वादशी।"),
    "6.66n": _v("6.66, note", 201,
                "The translator's note, citing Kashyapa, limits the burnt Tithi to the middle country.",
                "अनुवादक की टिप्पणी कश्यप के हवाले से दग्ध तिथि को मध्य देश तक सीमित करती है।", kind="note"),
    "6.67": _v("6.67", 201,
               "A planet in the seventh sign from the rising sign or from the Moon is the Jamitra fault.",
               "लग्न या चंद्र से सातवीं राशि में कोई ग्रह हो तो जामित्र दोष है।"),
    "6.68": _v("6.68", 203,
               "A strong Sun and Moon in the rising sign remove the faults of Ekargala, Upagraha, Pata, Latta, Jamitra and Kartari.",
               "बलवान सूर्य और चंद्र लग्न में हों तो एकार्गल, उपग्रह, पात, लत्ता, जामित्र और कर्तरी के दोष मिटते हैं।"),
    "6.69": _v("6.69", 203,
               "Upagraha is rejected in Kuru and Bahlika, Pata in Kalinga and Bengal, Latta in Saurashtra and Shalva. Vedha is rejected everywhere.",
               "उपग्रह कुरु और बाह्लीक में, पात कलिंग और बंग में, लत्ता सौराष्ट्र और शाल्व में वर्जित है। वेध हर जगह वर्जित है।"),
    "6.70": _v("6.70", 203,
               "Add the numbers of the Sun's and the Moon's Nakshatrs and divide by 27. A remainder of 0, 1, 4, 6, 10, 11, 15, 18, 19 or 20 is the Dasha-yog fault.",
               "सूर्य और चंद्र के नक्षत्रों की संख्या जोड़कर 27 से भाग दें। शेष 0, 1, 4, 6, 10, 11, 15, 18, 19 या 20 हो तो दशयोग दोष है।"),
    "6.79": _v("6.79", 210,
               "Three days are rejected around the Sun's entry into Aries, Libra, Capricorn and Cancer. Around any other entry, 16 Ghatis before and after are rejected.",
               "सूर्य के मेष, तुला, मकर और कर्क में प्रवेश के आसपास तीन दिन वर्जित हैं। अन्य संक्रांति में पहले और बाद की 16 घटी वर्जित हैं।"),
    "6.81": _v("6.81", 211,
               "Libra and Scorpio rising are deaf by day, Capricorn and Sagittarius by night. Leo, Aries and Taurus are blind by day, Virgo, Gemini and Cancer by night. Aquarius is lame by day and Pisces by night.",
               "तुला और वृश्चिक लग्न दिन में बधिर हैं, मकर और धनु रात में। सिंह, मेष और वृष दिन में अंध हैं, कन्या, मिथुन और कर्क रात में। कुंभ दिन में और मीन रात में पंगु है।"),
    "6.83": _v("6.83", 212,
               "The text rejects a deaf, blind or lame rising sign. Guru's aspect on the rising sign or on its lord removes the fault.",
               "ग्रंथ बधिर, अंध या पंगु लग्न को वर्जित करता है। लग्न या लग्नेश पर गुरु की दृष्टि हो तो दोष नहीं रहता।"),
    "6.84": _v("6.84", 212,
               "The Navamshas of Sagittarius, Libra, Virgo, Gemini and Pisces are praised for the rising sign.",
               "लग्न के लिए धनु, तुला, कन्या, मिथुन और मीन के नवांश की प्रशंसा है।"),
    "6.85": _v("6.85", 213,
               "The last Navamsha of a sign is not taken unless it is Vargottam. With the Moon in Libra or Capricorn, a movable Navamsha of a movable rising sign is not taken.",
               "राशि का अंतिम नवांश नहीं लिया जाता, जब तक वह वर्गोत्तम न हो। चंद्र तुला या मकर में हो तो चर लग्न का चर नवांश नहीं लिया जाता।"),
    "6.86": _v("6.86", 213,
               "From the rising sign these places are not good. Shani in 12, Mangal in 10, Shukr in 3, the Moon or a malefic in 1. The Lagn lord, Shukr or the Moon in 6. The Moon, the Lagn lord, a benefic or Mangal in 8. Any planet in 7.",
               "लग्न से ये स्थान शुभ नहीं हैं। शनि 12 में, मंगल 10 में, शुक्र 3 में, चंद्र या पाप ग्रह 1 में। लग्नेश, शुक्र या चंद्र 6 में। चंद्र, लग्नेश, शुभ ग्रह या मंगल 8 में। कोई भी ग्रह 7 में।"),
    "6.87": _v("6.87", "213-214",
               "From the rising sign these places are good. The Sun, Ketu, Rahu and Shani in 3, 11, 8, 6. Mangal in 3, 11, 6. The Moon in 2, 3, 11. Budh and Guru anywhere but 7, 12, 8. Shukr anywhere but 8, 3, 7, 6, 12.",
               "लग्न से ये स्थान शुभ हैं। सूर्य, केतु, राहु और शनि 3, 11, 8, 6 में। मंगल 3, 11, 6 में। चंद्र 2, 3, 11 में। बुध और गुरु 7, 12, 8 को छोड़कर कहीं भी। शुक्र 8, 3, 7, 6, 12 को छोड़कर कहीं भी।"),
    "6.88": _v("6.88", 214,
               "Kartari does not form when its two malefics are in an enemy's sign, in their fall or combust. Shukr in 6 in an enemy's sign or its fall is no fault. Mangal in 8 in an enemy's sign, its fall or combust is no fault. The Moon in 6, 8 or 12 in its fall is no fault.",
               "कर्तरी के दोनों पाप ग्रह शत्रु राशि में, नीच या अस्त हों तो कर्तरी नहीं बनती। शुक्र भाव 6 में शत्रु राशि या नीच में हो तो दोष नहीं। मंगल भाव 8 में शत्रु राशि, नीच या अस्त हो तो दोष नहीं। चंद्र भाव 6, 8 या 12 में नीच हो तो दोष नहीं।"),
    "6.89": _v("6.89", "214-215",
               "Budh, Guru and Shukr in houses 1, 4, 10, 5 or 9 from the rising sign remove many faults. The verse names those of the season, the Tithi, the burnt Tithi and the blind, deaf and lame signs.",
               "बुध, गुरु और शुक्र लग्न से भाव 1, 4, 10, 5 या 9 में हों तो अनेक दोष मिटते हैं। श्लोक ऋतु, तिथि, दग्ध तिथि और अंध, बधिर, पंगु लग्न के दोष गिनाता है।"),
    "6.90": _v("6.90", 215,
               "Guru in an angle or a trine, the Sun in house 11, or a Vargottam rising sign or Moon removes all faults.",
               "गुरु केंद्र या त्रिकोण में हो, सूर्य भाव 11 में हो, या लग्न अथवा चंद्र वर्गोत्तम हो तो सभी दोष मिटते हैं।"),
    "6.91": _v("6.91", 215,
               "Budh, Shukr or Guru in houses 1, 4, 10, 5 or 9 removes many faults. The Lagn lord in house 11 or in 1, 4 or 10 removes them all.",
               "बुध, शुक्र या गुरु भाव 1, 4, 10, 5 या 9 में हो तो अनेक दोष मिटते हैं। लग्नेश भाव 11 में या 1, 4, 10 में हो तो सभी मिटते हैं।"),
    "6.99": _v("6.99", 219,
               "The dusk hour, Godhuli, is praised for every rite. The faults of the Nakshatr, Tithi, Karan, rising sign, weekday and Navamsha are not weighed in it.",
               "गोधूलि वेला हर शुभ कार्य के लिए प्रशंसित है। इसमें नक्षत्र, तिथि, करण, लग्न, वार और नवांश के दोष नहीं गिने जाते।"),
    "6.101": _v("6.101", "219-220",
                "On Thursday the dusk hour is taken only after sunset, on Saturday only before it. The Moon in house 1, 6 or 8, or Mangal in 1, 7 or 8, rejects even the dusk hour. The Moon in 11, 2 or 3 is good.",
                "गुरुवार को गोधूलि केवल सूर्यास्त के बाद और शनिवार को केवल पहले ली जाती है। चंद्र भाव 1, 6 या 8 में, या मंगल 1, 7 या 8 में हो तो गोधूलि भी वर्जित है। चंद्र 11, 2 या 3 में शुभ है।"),
    "6.106-109": _v("6.106-109", "222-224",
                    "The chapter closes with a list of faults to avoid. It names a dropped and a lengthened Tithi, Gandanta, Bhadra and the day of an ingress among them.",
                    "अध्याय के अंत में टालने योग्य दोषों की सूची है। उसमें क्षय तिथि, वृद्धि तिथि, गंडांत, भद्रा और संक्रांति का दिन भी हैं।"),
}

# 6.55: the Nakshatrs of marriage (0-based).
MARRIAGE_NAK = {4, 12, 18, 16, 9, 3, 26, 11, 20, 25, 14}
# 6.56: the Pancha-shalaka pairs. 27 = Abhijit (6.55: the last quarter of Uttara Ashadha and the first 15th of Shravana).
ABHIJIT = 27
_PAIRS = [(3, ABHIJIT), (1, 16), (20, 4), (21, 9), (12, 25), (14, 23), (18, 6), (11, 26)]
VEDHA_PAIR = {}
for _a, _b in _PAIRS:
    VEDHA_PAIR[_a], VEDHA_PAIR[_b] = _b, _a
# 6.59: (planet, steps from its own Nakshatr to the one it kicks; counted inclusively in the text).
LATTA = {"mercury": -6, "rahu": -8, "venus": -4, "sun": 11, "saturn": 7, "jupiter": 5, "mars": 2}
UPAGRAHA = {5, 7, 8, 10, 14, 15, 18, 19, 21, 22, 23, 24, 25}                       # 6.63
DASHA_YOGA = {0, 1, 4, 6, 10, 11, 15, 18, 19, 20}                                 # 6.70
KRANTI = [{4, 0}, {1, 9}, {6, 10}, {5, 11}, {3, 7}, {8, 2}]                         # 6.61
DAGDHA = {8: 2, 11: 2, 1: 4, 10: 4, 3: 6, 0: 6, 5: 8, 2: 8, 4: 10, 7: 10, 9: 12, 6: 12}   # 6.66: Sun's sign -> Tithi
SUN_SIGNS = {2, 10, 9, 7, 1, 0}                                                    # 6.13
GOOD_WD = {1, 3, 4, 5}                                                             # p.191, the translator's brackets
# 6.12, the translator's table p.152: house from the birth Moon sign.
SHUDDHI = {"sun": ({3, 6, 10, 11}, {1, 2, 5, 7, 9}), "moon": ({3, 6, 7, 10, 11}, {1, 2, 5, 9}),
           "jupiter": ({2, 5, 7, 9, 11}, {1, 3, 6, 10})}
# 6.81: (sign) -> (class, "day" | "night").
LAGNA_CLASS = {6: ("deaf", "day"), 7: ("deaf", "day"), 9: ("deaf", "night"), 8: ("deaf", "night"),
               4: ("blind", "day"), 0: ("blind", "day"), 1: ("blind", "day"),
               5: ("blind", "night"), 2: ("blind", "night"), 3: ("blind", "night"),
               10: ("lame", "day"), 11: ("lame", "night")}
CLASS_WORD = {"deaf": ("deaf", "बधिर"), "blind": ("blind", "अंध"), "lame": ("lame", "पंगु")}
# 6.87: the good houses of each planet from the rising sign.
_NOT = lambda bad: set(range(1, 13)) - set(bad)   # noqa: E731
GOOD_HOUSE = {"sun": {3, 11, 8, 6}, "ketu": {3, 11, 8, 6}, "rahu": {3, 11, 8, 6}, "saturn": {3, 11, 8, 6},
              "mars": {3, 11, 6}, "moon": {2, 3, 11}, "mercury": _NOT((7, 12, 8)), "jupiter": _NOT((7, 12, 8)),
              "venus": _NOT((8, 3, 7, 6, 12))}
EIGHTH_FREE = {11, 1, 3, 7, 9, 5}                                                  # 6.47

NOT_CHECKED = [
    ("1.46-47, 5.27-28", "The days of childhood and old age around a setting of Guru or Shukr. The text records four opinions on their length.",
     "गुरु या शुक्र के अस्त के आसपास बाल और वृद्ध अवस्था के दिन। इनकी अवधि पर ग्रंथ में चार मत हैं।"),
    ("5.26", "The Sun's southern course. One verse names it, and the marriage verse 6.13 still allows Scorpio.",
     "सूर्य का दक्षिणायन। एक श्लोक इसे गिनता है, फिर भी विवाह का श्लोक 6.13 वृश्चिक को मानता है।"),
    ("6.14-18", "The rules for a first-born child, the birth month, and recent rites or a bereavement in the family.",
     "पहली संतान, जन्म मास, और परिवार में हाल के संस्कार या शोक के नियम।"),
    ("6.60, 6.62", "Pata and Kharjura. The text itself records two ways of counting them.",
     "पात और खर्जूर। ग्रंथ स्वयं इनकी दो गिनतियाँ देता है।"),
    ("6.49-51, 6.64-65, 6.71-74", "The Visha Ghatis, Ardha-yama, Kulika and Bana.",
     "विष घटी, अर्धयाम, कुलिक और बाण।"),
    ("6.76-78, 6.92", "The aspects of the Navamsha lords and the Vimshopaka count of the rising sign.",
     "नवांश स्वामियों की दृष्टि और लग्न की विंशोपक गिनती।"),
    ("6.68, 6.106-109", "Faults and removals that need an observed portent, an eclipse, a planetary war or a planet's strength.",
     "वे दोष और उनके निवारण जिनके लिए उत्पात, ग्रहण, ग्रह युद्ध या ग्रह का बल देखना पड़ता है।"),
]

READINGS = [
    ("Natural malefics are the Sun, Mangal, Shani, Rahu and Ketu. Houses are counted by whole signs from the rising sign.",
     "नैसर्गिक पाप ग्रह सूर्य, मंगल, शनि, राहु और केतु हैं। भाव लग्न राशि से पूरी राशि के हिसाब से गिने गए हैं।"),
    ("Two planets are read as together when they share a sign. Two lords are friends when each names the other a friend in 6.27-28.",
     "दो ग्रह एक राशि में हों तो साथ माने गए हैं। दो स्वामी तब मित्र हैं जब 6.27-28 में दोनों एक दूसरे को मित्र कहें।"),
    ("A Ghati is taken as 24 minutes. The Tithi junctions of 6.43 are taken in both fortnights.",
     "एक घटी 24 मिनट ली गई है। 6.43 की तिथि संधियाँ दोनों पक्षों में ली गई हैं।"),
    ("A removal verse never changes what a check reports. A rising sign with a fault and a met removal verse is listed apart, as lifted.",
     "दोष हटाने वाला श्लोक किसी जाँच का परिणाम नहीं बदलता। जिस लग्न में दोष हो और हटाने वाला श्लोक पूरा हो, वह अलग से लिखा गया है।"),
    ("A fault verse met on a stretch is named beside it. The stretch stays listed when the season and 6.55 accept it.",
     "किसी समय पर दोष का श्लोक लगे तो उसका नाम साथ लिखा गया है। ऋतु और 6.55 उसे मानें तो वह समय सूची में रहता है।"),
]


# ── astronomy ──
def _lon(jd, key):
    if key == "ketu":
        return _norm360(_lon(jd, "rahu") + 180.0)
    v, rf = swe.calc_ut(jd, IPL[key], CALC_FLAGS)
    if rf < 0:
        raise RuntimeError(f"swisseph failed for {key}")
    return _norm360(v[0])


def _state(jd):
    """Sidereal longitude and speed of the nine at an instant."""
    out = {}
    for k, ipl in IPL.items():
        v, _ = swe.calc_ut(jd, ipl, CALC_FLAGS)
        out[k] = (_norm360(v[0]), v[3])
    out["ketu"] = (_norm360(out["rahu"][0] + 180.0), out["rahu"][1])
    return out


def _cross(key, jd, target):
    """The instant near `jd` when the planet's longitude equals `target`."""
    for _ in range(50):
        v, _ = swe.calc_ut(jd, IPL[key], CALC_FLAGS)
        d = ((v[0] - target + 180.0) % 360.0) - 180.0
        if abs(d) < 1e-7 or v[3] == 0:
            break
        jd -= d / v[3]
    return jd


def _asc(jd, lat, lon):
    return _norm360(swe.houses_ex(jd, lat, lon, b"W", swe.FLG_SIDEREAL)[1][0])


def _nak(lon):
    return int(lon // NAK) % 27


def _in_abhijit(lon):
    return 276.0 + 40.0 / 60 <= lon < 280.0 + NAK / 15.0


def _sep(a, b):
    return abs(((a - b + 180.0) % 360.0) - 180.0)


def _house(sign, lagna_sign):
    return (sign - lagna_sign) % 12 + 1


def _friends(a, b):
    return ashtakoota.friends(a, b)


def _enemy_sign(planet, sign):
    lord = R.SIGN_LORD[sign]
    return planet in R.FRIENDSHIP and lord in R.FRIENDSHIP[planet]["E"]


class _Clock:
    def __init__(self, tz_name):
        self.tz = ZoneInfo(tz_name)

    def dt(self, jd):
        y, m, d, h = swe.revjul(jd, swe.GREG_CAL)
        return (_dt.datetime(y, m, d, tzinfo=_dt.timezone.utc) + _dt.timedelta(hours=h)).astimezone(self.tz)

    def iso(self, jd):
        return self.dt(jd + 0.5 / 1440).strftime("%Y-%m-%dT%H:%M")


def _c(key, status, cite, en, hi, **extra):
    return {"key": key, "status": status, "cite": cite, "en": en, "hi": hi, **extra}


def _tithi_name(k):
    """k = 0..29."""
    n = k % 15
    if n == 14:
        return ("Purnima", "पूर्णिमा") if k < 15 else ("Amavasya", "अमावस्या")
    pk = ("Shukla", "शुक्ल") if k < 15 else ("Krishna", "कृष्ण")
    return f"{pk[0]} {TITHI_EN[n]}", f"{pk[1]} {TITHI_HI[n]}"


# ── the season: checks that hold for the whole day ──
_LUNATION = {}


def _masa(jd):
    """(amanta month index 0 = Chaitra, adhika, dropped) of the lunation holding jd."""
    hit = _LUNATION.get("span")
    if not hit or not (hit[0] <= jd < hit[1]):
        a, b = panchang_masa._new_moons_around(jd)
        s0, s1 = int(_lon(a + 1e-3, "sun") // 30), int(_lon(b - 1e-3, "sun") // 30)
        hit = (a, b, s1 % 12, s0 == s1, (s1 - s0) % 12 == 2)
        _LUNATION["span"] = hit
    return hit[2], hit[3], hit[4]


def _season(jd, st, tithi_k, rise, nxt):
    out = []
    sun, jup, ven = st["sun"][0], st["jupiter"][0], st["venus"][0]
    ss = int(sun // 30)
    masa, adhika, dropped = _masa(jd)
    if ss not in SUN_SIGNS:
        out.append(_c("sun_sign", "avoid", ["6.13"], f"The Sun is in {{s:{ss}}}. The verse does not name this sign.",
                      f"सूर्य {{s:{ss}}} में है। श्लोक इस राशि को नहीं कहता।"))
    elif ss == 2 and masa == 3 and not (tithi_k < 10):
        out.append(_c("sun_sign", "avoid", ["6.13"],
                      f"The Sun is in {{s:{ss}}} and the lunar month is Ashadha. The verse takes only its first ten bright days.",
                      f"सूर्य {{s:{ss}}} में है और चंद्र मास आषाढ़ है। श्लोक केवल शुक्ल पक्ष के पहले दस दिन लेता है।"))
    elif ss == 2 and masa == 2 and tithi_k >= 15:
        out.append(_c("sun_sign", "depends", ["6.13"],
                      f"The Sun is in {{s:{ss}}}. By the northern month count this dark fortnight belongs to Ashadha, which the verse leaves out.",
                      f"सूर्य {{s:{ss}}} में है। उत्तर भारत की गिनती में यह कृष्ण पक्ष आषाढ़ का है, जिसे श्लोक छोड़ता है।"))
    else:
        out.append(_c("sun_sign", "ok", ["6.13"], f"The Sun is in {{s:{ss}}}. The verse names this sign for marriage.",
                      f"सूर्य {{s:{ss}}} में है। श्लोक इस राशि को विवाह के लिए कहता है।"))

    for key, lon, arc, g in (("guru_combust", jup, 11.0, "jupiter"), ("shukr_combust", ven, 9.0, "venus")):
        d = _sep(lon, sun)
        if d < arc:
            out.append(_c(key, "avoid", ["1.46-47", "5.27n"],
                          f"{{g:{g}}} is {d:.1f}° from the Sun, inside the {arc:.0f}° of the translator's note. The text sets marriage aside while it is combust.",
                          f"{{g:{g}}} सूर्य से {d:.1f}° दूर है, अनुवादक की टिप्पणी के {arc:.0f}° के भीतर। यह अस्त हो तो ग्रंथ विवाह टालता है।"))
        else:
            out.append(_c(key, "ok", ["1.46-47", "5.27n"],
                          f"{{g:{g}}} is {d:.1f}° from the Sun, outside the {arc:.0f}° of the translator's note.",
                          f"{{g:{g}}} सूर्य से {d:.1f}° दूर है, अनुवादक की टिप्पणी के {arc:.0f}° से बाहर।"))

    if adhika:
        out.append(_c("month", "avoid", ["1.46-47"], "This is an added lunar month. The text sets marriage aside in it.",
                      "यह अधिक मास है। ग्रंथ इसमें विवाह टालता है।"))
    elif dropped:
        out.append(_c("month", "avoid", ["1.46-47"], "This lunar month holds two ingresses of the Sun, so a month is dropped. The text sets marriage aside in it.",
                      "इस चंद्र मास में सूर्य की दो संक्रांतियाँ हैं, इसलिए एक मास क्षय है। ग्रंथ इसमें विवाह टालता है।"))
    else:
        out.append(_c("month", "ok", ["1.46-47"], "The lunar month is a regular one.", "चंद्र मास सामान्य है।"))

    js = int(jup // 30)
    if js == 9:
        out.append(_c("guru_sign", "avoid", ["1.48"], "Guru is in {s:9}. The text sets marriage aside while Guru is there.",
                      "गुरु {s:9} में है। गुरु वहाँ हो तो ग्रंथ विवाह टालता है।"))
    elif js == 4 and jup < 120.0 + 5 * PADA and ss != 0:
        out.append(_c("guru_sign", "avoid", ["1.48", "1.49-50"],
                      "Guru is in the first five quarters of {s:4}. The text rejects this stretch in every region.",
                      "गुरु {s:4} के पहले पाँच चरणों में है। ग्रंथ इस भाग को हर प्रदेश में वर्जित करता है।"))
    elif js == 4:
        out.append(_c("guru_sign", "depends", ["1.48", "1.49-50"],
                      "Guru is in {s:4}. The text's rule for this sign changes with the region and with the Sun's sign.",
                      "गुरु {s:4} में है। इस राशि का नियम प्रदेश और सूर्य की राशि के अनुसार बदलता है।"))
    else:
        out.append(_c("guru_sign", "ok", ["1.48"], f"Guru is in {{s:{js}}}, not in {{s:4}} or {{s:9}}.",
                      f"गुरु {{s:{js}}} में है, {{s:4}} या {{s:9}} में नहीं।"))
    if js == ss:
        out.append(_c("guru_sun", "avoid", ["1.48"], f"Guru and the Sun share {{s:{ss}}}. The text sets marriage aside for that time.",
                      f"गुरु और सूर्य दोनों {{s:{ss}}} में हैं। ग्रंथ उस समय विवाह टालता है।"))
    else:
        out.append(_c("guru_sun", "ok", ["1.48"], "Guru and the Sun are in different signs.", "गुरु और सूर्य अलग राशियों में हैं।"))

    # 6.79: an ingress of the Sun on this day, the day before or the day after.
    blocks = []
    signs = [int(_lon(t, "sun") // 30) for t in (rise - 1.0, rise, nxt, nxt + 1.0)]
    hit = next(((signs[i + 1], i) for i in range(3) if signs[i] != signs[i + 1]), None)
    if hit and hit[0] in (0, 3, 6, 9):
        out.append(_c("sankranti", "avoid", ["6.79"],
                      f"The Sun enters {{s:{hit[0]}}} on this day or the day next to it. The verse rejects three days around this entry.",
                      f"सूर्य इस दिन या इससे लगे दिन {{s:{hit[0]}}} में प्रवेश करता है। श्लोक इस प्रवेश के आसपास तीन दिन वर्जित करता है।"))
    elif hit:
        t = _cross("sun", (rise, nxt, nxt + 1.0)[hit[1]] - 0.5, hit[0] * 30.0)
        blocks.append((t - 16 * GHATI, t + 16 * GHATI, "sankranti", ["6.79"], hit[0]))
        if rise <= t < nxt and hit[0] not in SUN_SIGNS:      # 6.13: after the entry the Sun is in a sign the verse does not name
            blocks.append((t, nxt, "sun_sign", ["6.13"], hit[0]))
        out.append(_c("sankranti", "ok", ["6.79"],
                      f"The Sun enters {{s:{hit[0]}}} near this day. The verse rejects 16 Ghatis on each side of the entry.",
                      f"सूर्य इस दिन के पास {{s:{hit[0]}}} में प्रवेश करता है। श्लोक प्रवेश के दोनों ओर 16 घटी वर्जित करता है।"))
    else:
        out.append(_c("sankranti", "ok", ["6.79"], "No entry of the Sun into a sign falls on or next to this day.",
                      "इस दिन या इससे लगे दिन सूर्य की कोई संक्रांति नहीं है।"))
    return out, blocks


# ── the day: checks on a stretch with one Tithi and one quarter of a Nakshatr ──
def _segment_checks(st, tithi_k, wd, ti_start, ti_end, rise, nxt):
    out = []
    moon, sun = st["moon"][0], st["sun"][0]
    n, pada = _nak(moon), int((moon % NAK) // PADA) + 1
    ms, ss = int(moon // 30), int(sun // 30)
    sn = _nak(sun)
    if n in MARRIAGE_NAK:
        out.append(_c("nakshatra", "ok", ["6.55"], f"The Moon is in {{n:{n}}}. The verse names this Nakshatr for marriage.",
                      f"चंद्र {{n:{n}}} में है। श्लोक इस नक्षत्र को विवाह के लिए कहता है।"))
    else:
        out.append(_c("nakshatra", "avoid", ["6.55"], f"The Moon is in {{n:{n}}}. The verse does not name this Nakshatr.",
                      f"चंद्र {{n:{n}}} में है। श्लोक इस नक्षत्र को नहीं कहता।"))

    te, th = _tithi_name(tithi_k)
    num = tithi_k % 15 + 1
    if tithi_k == 29:
        out.append(_c("tithi", "avoid", ["6.55"], "The Tithi is Amavasya. The verse leaves it out.", "तिथि अमावस्या है। श्लोक इसे छोड़ता है।"))
    elif num in (4, 9, 14):
        out.append(_c("tithi", "avoid", ["6.55"], f"The Tithi is {te}, a Rikta Tithi. The verse leaves these out.",
                      f"तिथि {th} है, जो रिक्ता तिथि है। श्लोक इन्हें छोड़ता है।"))
    else:
        out.append(_c("tithi", "ok", ["6.55"], f"The Tithi is {te}. It is not a Rikta Tithi or Amavasya.",
                      f"तिथि {th} है। यह रिक्ता या अमावस्या नहीं है।"))
    if ti_start > rise and ti_end < nxt:
        out.append(_c("tithi_span", "avoid", ["6.106-109"], "This Tithi touches no sunrise. The text lists a dropped Tithi among the faults.",
                      "यह तिथि किसी सूर्योदय को नहीं छूती। ग्रंथ क्षय तिथि को दोषों में गिनता है।"))
    elif ti_start <= rise and ti_end > nxt:
        out.append(_c("tithi_span", "avoid", ["6.106-109"], "This Tithi runs across two sunrises. The text lists a lengthened Tithi among the faults.",
                      "यह तिथि दो सूर्योदयों तक चलती है। ग्रंथ वृद्धि तिथि को दोषों में गिनता है।"))

    if wd in GOOD_WD:
        out.append(_c("weekday", "ok", ["6.55", "6.55n"], f"The day is {WD_EN[wd]}. The translator lists it among the auspicious days.",
                      f"वार {WD_HI[wd]} है। अनुवादक इसे शुभ वारों में गिनता है।", kind="note"))
    else:
        out.append(_c("weekday", "avoid", ["6.55", "6.55n"],
                      f"The day is {WD_EN[wd]}. The translator lists Monday, Wednesday, Thursday and Friday as the auspicious days.",
                      f"वार {WD_HI[wd]} है। अनुवादक सोमवार, बुधवार, गुरुवार और शुक्रवार को शुभ वार कहता है।", kind="note"))

    # 6.56 Vedha
    pair = VEDHA_PAIR.get(n)
    if pair is not None:
        hits = []
        for g in ("sun", "mars", "mercury", "jupiter", "venus", "saturn", "rahu", "ketu"):
            lon = st[g][0]
            inside = _in_abhijit(lon) if pair == ABHIJIT else _nak(lon) == pair
            if inside:
                gp = int((lon % NAK) // PADA) + 1
                hits.append((g, pair != ABHIJIT and gp + pada == 5))
        pn = "Abhijit" if pair == ABHIJIT else f"{{n:{pair}}}"
        pnh = "अभिजित" if pair == ABHIJIT else f"{{n:{pair}}}"
        if not hits:
            out.append(_c("vedha", "ok", ["6.56"], f"No planet is in {pn}, the Nakshatr paired with {{n:{n}}}.",
                          f"{{n:{n}}} की जोड़ी के नक्षत्र {pnh} में कोई ग्रह नहीं है।"))
        for g, quarter in hits:
            if quarter:
                out.append(_c("vedha", "avoid", ["6.56", "6.69"],
                              f"{{g:{g}}} is in {pn}, the Nakshatr paired with {{n:{n}}}, in the quarter that pierces the Moon's quarter.",
                              f"{{g:{g}}} {{n:{n}}} की जोड़ी के नक्षत्र {pnh} में उस चरण में है जो चंद्र के चरण को वेधता है।"))
            elif g in MALEFIC:
                out.append(_c("vedha", "avoid", ["6.56", "6.56n"],
                              f"{{g:{g}}} is in {pn}, the Nakshatr paired with {{n:{n}}}. The translator's note rejects the whole Nakshatr for a malefic.",
                              f"{{g:{g}}} {{n:{n}}} की जोड़ी के नक्षत्र {pnh} में है। अनुवादक की टिप्पणी पाप ग्रह के लिए पूरा नक्षत्र छोड़ती है।", kind="note"))
            else:
                out.append(_c("vedha", "ok", ["6.56", "6.56n"],
                              f"{{g:{g}}} is in {pn}, the Nakshatr paired with {{n:{n}}}, but not in the quarter that pierces the Moon's.",
                              f"{{g:{g}}} {{n:{n}}} की जोड़ी के नक्षत्र {pnh} में है, पर चंद्र के चरण को वेधने वाले चरण में नहीं।"))

    # 6.59 Latta (regional, 6.69)
    kick = [g for g, step in LATTA.items() if (_nak(st[g][0]) + step) % 27 == n]
    if kick:
        for g in kick:
            out.append(_c("latta", "regional", ["6.59", "6.69"], f"{{g:{g}}} kicks {{n:{n}}}. The text counts this fault in Saurashtra and Shalva.",
                          f"{{g:{g}}} {{n:{n}}} पर लत्ता मारता है। ग्रंथ यह दोष सौराष्ट्र और शाल्व में गिनता है।"))
    else:
        out.append(_c("latta", "ok", ["6.59"], f"No planet kicks {{n:{n}}}.", f"कोई ग्रह {{n:{n}}} पर लत्ता नहीं मारता।"))

    # 6.63 Upagraha (regional, 6.69)
    cnt = (n - sn) % 27 + 1
    if cnt in UPAGRAHA:
        out.append(_c("upagraha", "regional", ["6.63", "6.69"],
                      f"The Moon's Nakshatr is number {cnt} from the Sun's, a count the verse lists. The text counts this fault in Kuru and Bahlika.",
                      f"चंद्र का नक्षत्र सूर्य के नक्षत्र से {cnt}वाँ है, जो श्लोक की सूची में है। ग्रंथ यह दोष कुरु और बाह्लीक में गिनता है।"))
    else:
        out.append(_c("upagraha", "ok", ["6.63"], f"The Moon's Nakshatr is number {cnt} from the Sun's. The verse does not list that count.",
                      f"चंद्र का नक्षत्र सूर्य के नक्षत्र से {cnt}वाँ है। श्लोक की सूची में यह गिनती नहीं है।"))

    # 6.66 burnt Tithi (regional by the translator's note)
    if DAGDHA[ss] == num:
        out.append(_c("dagdha", "regional", ["6.66", "6.66n"],
                      f"This is the burnt Tithi for the Sun in {{s:{ss}}}. The translator's note limits the fault to the middle country.",
                      f"सूर्य {{s:{ss}}} में हो तो यह दग्ध तिथि है। अनुवादक की टिप्पणी इस दोष को मध्य देश तक सीमित करती है।"))
    else:
        out.append(_c("dagdha", "ok", ["6.66"], "This is not the burnt Tithi for the Sun's sign.", "यह सूर्य की राशि की दग्ध तिथि नहीं है।"))

    # 6.61 the listed sign pairs
    if ss != ms and {ss, ms} in KRANTI:
        out.append(_c("kranti", "fault", ["6.61"], f"The Sun is in {{s:{ss}}} and the Moon in {{s:{ms}}}. The verse lists this pair as a fault.",
                      f"सूर्य {{s:{ss}}} में और चंद्र {{s:{ms}}} में है। श्लोक इस जोड़ी को दोष कहता है।"))
    else:
        out.append(_c("kranti", "ok", ["6.61"], "The Sun and the Moon are not in a pair of signs the verse lists.",
                      "सूर्य और चंद्र श्लोक की किसी जोड़ी की राशियों में नहीं हैं।"))

    # 6.70 Dasha-yog
    total = (sn + 1) + (n + 1)
    rem = total % 27
    if rem in DASHA_YOGA:
        out.append(_c("dasha_yoga", "fault", ["6.70"],
                      f"The Sun's and the Moon's Nakshatr numbers add to {total}. The remainder {rem} is in the verse's list.",
                      f"सूर्य और चंद्र के नक्षत्रों की संख्या का जोड़ {total} है। शेष {rem} श्लोक की सूची में है।"))
    else:
        out.append(_c("dasha_yoga", "ok", ["6.70"],
                      f"The Sun's and the Moon's Nakshatr numbers add to {total}. The remainder {rem} is not in the verse's list.",
                      f"सूर्य और चंद्र के नक्षत्रों की संख्या का जोड़ {total} है। शेष {rem} श्लोक की सूची में नहीं है।"))

    # 6.67 Jamitra from the Moon, by sign
    opp = [g for g in st if g != "moon" and int(st[g][0] // 30) == (ms + 6) % 12]
    nav55 = (int(moon // NAV) + 54) % 108
    if opp:
        for g in opp:
            if int(st[g][0] // NAV) == nav55:
                out.append(_c("jamitra", "fault", ["6.67"], f"{{g:{g}}} is in the 55th Navamsha from the Moon. The verse counts this as Jamitra.",
                              f"{{g:{g}}} चंद्र से 55वें नवांश में है। श्लोक इसे जामित्र गिनता है।"))
            else:
                out.append(_c("jamitra", "note", ["6.67"],
                              f"{{g:{g}}} is in the seventh sign from the Moon, but not in the 55th Navamsha. The translator's note rejects only that Navamsha.",
                              f"{{g:{g}}} चंद्र से सातवीं राशि में है, पर 55वें नवांश में नहीं। अनुवादक की टिप्पणी केवल उस नवांश को छोड़ती है।", kind="note"))
    else:
        out.append(_c("jamitra", "ok", ["6.67"], "No planet is in the seventh sign from the Moon.", "चंद्र से सातवीं राशि में कोई ग्रह नहीं है।"))

    # 6.45 the Moon's company
    with_moon = [g for g in ("sun", "mars", "mercury", "jupiter", "venus", "saturn") if int(st[g][0] // 30) == ms]
    bad = [g for g in with_moon if g in ("sun", "mars", "venus", "saturn")]
    if bad:
        for g in bad:
            out.append(_c("moon_company", "fault", ["6.45"], f"The Moon shares its sign with {{g:{g}}}. The verse counts this against the hour.",
                          f"चंद्र {{g:{g}}} के साथ एक राशि में है। श्लोक इसे अशुभ गिनता है।"))
    elif with_moon:
        for g in with_moon:
            out.append(_c("moon_company", "ok", ["6.45"], f"The Moon shares its sign with {{g:{g}}}. The verse counts this as good.",
                          f"चंद्र {{g:{g}}} के साथ एक राशि में है। श्लोक इसे शुभ गिनता है।"))
    else:
        out.append(_c("moon_company", "ok", ["6.45"], "The Moon shares its sign with no planet.", "चंद्र के साथ उसकी राशि में कोई ग्रह नहीं है।"))
    return out


def _personal(st, bride, groom):
    """6.12 with the translator's table: Guru for the bride, the Sun for the groom, the Moon for both."""
    out = []
    rows = (("guru", "jupiter", "bride", bride), ("sun", "sun", "groom", groom), ("moon_bride", "moon", "bride", bride),
            ("moon_groom", "moon", "groom", groom))
    who_hi = {"bride": "वधू", "groom": "वर"}
    for key, g, who, person in rows:
        if not person or person.get("moon_sign") is None:
            continue
        h = _house(int(st[g][0] // 30), person["moon_sign"])
        good, mid = SHUDDHI[g]
        row = "ok" if h in good else "middle" if h in mid else "avoid"
        word = {"ok": ("favourable", "शुभ"), "middle": ("neither", "बीच की पंक्ति में"), "avoid": ("unfavourable", "अशुभ")}[row]
        out.append(_c(key, row, ["6.12", "6.12t"],
                      f"{{g:{g}}} is in house {h} from the {who}'s Moon sign. {'The translator’s table puts this house in its middle row.' if row == 'middle' else f'The translator’s table lists this house as {word[0]}.'}",
                      f"{{g:{g}}} {who_hi[who]} की जन्म राशि से भाव {h} में है। अनुवादक की सारणी इस भाव को {word[1]} रखती है।",
                      who=who, house=h, kind="speculum"))
    return out


def _roll(checks):
    """avoid: a verse rejects it. fault: a named fault verse is met (reported, the window stays). depends: a regional rule."""
    s = {c["status"] for c in checks}
    return "avoid" if "avoid" in s else "fault" if "fault" in s else "depends" if "depends" in s else "ok"


def _faults(checks):
    out = []
    for c in checks:
        if c["status"] == "fault" and c["key"] not in out:
            out.append(c["key"])
    return out


def _minus(spans, holes):
    out = list(spans)
    for h0, h1 in holes:
        nxt = []
        for a, b in out:
            if h1 <= a or h0 >= b:
                nxt.append((a, b))
            else:
                if h0 > a:
                    nxt.append((a, h0))
                if h1 < b:
                    nxt.append((h1, b))
        out = nxt
    return out


def _merge(spans, min_len=10.0 / 1440):
    out = []
    for a, b in sorted(spans):
        if out and a - out[-1][1] < 1e-6:
            out[-1] = (out[-1][0], b)
        else:
            out.append((a, b))
    return [(a, b) for a, b in out if b - a >= min_len]


def _core(date, lat, lon, tz_name):
    """One almanac day (sunrise to the next sunrise): its season checks, its stretches and its blocked windows."""
    _configure_thread()
    tz = ZoneInfo(tz_name)
    jd_noon, _off = panchang._jd_local_noon(date, tz)
    rise, sett, nxt = _sun_events(jd_noon, (lon, lat, 0.0))
    wd = (date.isoweekday()) % 7
    st0 = _state(rise)
    ti_s, ti_e, ti_k = panchang.tithi_start_end(rise)
    season, blocks = _season(rise, st0, ti_k, rise, nxt)

    # the cuts: each quarter of the Moon's Nakshatr and each Tithi
    cuts = {rise, nxt}
    moon_cross = []
    t, lonm = rise, st0["moon"][0]
    for _ in range(12):
        target = (int(lonm // PADA) + 1) * PADA
        t = _cross("moon", t + (target - lonm) / 13.2, target % 360.0)
        if t >= nxt:
            break
        cuts.add(t)
        moon_cross.append((t, target % 360.0))
        lonm = _lon(t + 1e-4, "moon")
    tithis = [(ti_s, ti_e, ti_k)]
    while tithis[-1][1] < nxt:
        s2, e2, k2 = panchang.tithi_start_end(tithis[-1][1] + 1e-3)
        tithis.append((s2, e2, k2))
        cuts.add(s2)

    # blocked windows
    for t, target in moon_cross:                           # 6.43 the Nakshatr junctions
        if target in (0.0, 120.0, 240.0):
            blocks.append((t - 2 * GHATI, t + 2 * GHATI, "gandanta_nak", ["6.43"], None))
    probe = rise - 0.2
    for _ in range(4):                                     # 6.43 the Tithi junctions, 6.106-109 Bhadra
        s, e, k = panchang.tithi_start_end(probe)
        if (k + 1) % 5 == 0:                               # the end of a Purna Tithi
            blocks.append((e - GHATI, e + GHATI, "gandanta_tithi", ["6.43"], None))
        for half in (0, 1):
            if (k * 2 + half + 1 - 2) % 7 == 6 and (k * 2 + half + 1) not in (1, 58, 59, 60):
                mid = panchang._cross_time((s + e) / 2.0, (k * 12.0 + 6.0) % 360.0)
                blocks.append(((s, mid) if half == 0 else (mid, e)) + ("bhadra", ["6.106-109"], None))
        probe = e + 1e-3
        if s > nxt:
            break
    blocks = [b for b in blocks if b[1] > rise and b[0] < nxt]

    order = sorted(cuts)
    segs = []
    for a, b in zip(order, order[1:]):
        if b - a < 1e-5:
            continue
        mid = (a + b) / 2.0
        stm = _state(mid)
        s, e, k = next(x for x in tithis if x[0] <= mid < x[1])
        checks = _segment_checks(stm, k, wd, s, e, rise, nxt)
        segs.append({"a": a, "b": b, "state": stm, "tithi": k, "checks": checks, "status": _roll(checks)})   # "fault" keeps the stretch
    return {"rise": rise, "set": sett, "next": nxt, "wd": wd, "season": season, "segments": segs, "blocks": blocks, "state": st0}


def _clear(core):
    """The stretches the season and 6.55 accept, with the blocked windows cut out: (start, end, fault keys).
    Neighbouring stretches with the same faults are joined."""
    if _roll(core["season"]) == "avoid":
        return []
    holes = [(b[0], b[1]) for b in core["blocks"]]
    out = []
    for s in core["segments"]:
        if s["status"] == "avoid":
            continue
        f = _faults(s["checks"])
        for a, b in _minus([(s["a"], s["b"])], holes):
            if out and abs(out[-1][1] - a) < 1e-6 and out[-1][2] == f:
                out[-1] = (out[-1][0], b, f)
            else:
                out.append((a, b, f))
    return [w for w in out if w[1] - w[0] >= 10.0 / 1440]


def _people(bride, groom):
    def one(p):
        if not isinstance(p, dict):
            return None
        out = {"moon_sign": None, "lagna_sign": None}
        if p.get("moon") is not None:
            out["moon_sign"] = int(float(p["moon"]) % 360.0 // 30)
        if p.get("lagna_sign") is not None:
            out["lagna_sign"] = int(p["lagna_sign"]) % 12
        return out
    return one(bride), one(groom)


LEGEND = {
    "sun_sign": ("The Sun's sign", "सूर्य की राशि", "6.13"), "guru_combust": ("Guru combust", "गुरु अस्त", "1.46-47"),
    "shukr_combust": ("Shukr combust", "शुक्र अस्त", "1.46-47"), "month": ("Added or dropped month", "अधिक या क्षय मास", "1.46-47"),
    "guru_sign": ("Guru in Leo or Capricorn", "गुरु सिंह या मकर में", "1.48"), "guru_sun": ("Guru with the Sun", "गुरु सूर्य के साथ", "1.48"),
    "sankranti": ("The Sun's entry into a sign", "संक्रांति", "6.79"), "nakshatra": ("Nakshatr", "नक्षत्र", "6.55"),
    "tithi": ("Tithi", "तिथि", "6.55"), "tithi_span": ("Dropped or lengthened Tithi", "क्षय या वृद्धि तिथि", "6.106-109"),
    "weekday": ("Weekday", "वार", "6.55"), "vedha": ("Vedha", "वेध", "6.56"), "latta": ("Latta", "लत्ता", "6.59"),
    "upagraha": ("Upagraha", "उपग्रह", "6.63"), "dagdha": ("Burnt Tithi", "दग्ध तिथि", "6.66"),
    "kranti": ("Sun and Moon sign pair", "सूर्य चंद्र की राशि जोड़ी", "6.61"), "dasha_yoga": ("Dasha-yog", "दशयोग", "6.70"),
    "jamitra": ("Jamitra", "जामित्र", "6.67"), "moon_company": ("The Moon's company", "चंद्र का साथी ग्रह", "6.45"),
    "gandanta_nak": ("Nakshatr junction", "नक्षत्र गंडांत", "6.43"), "gandanta_tithi": ("Tithi junction", "तिथि गंडांत", "6.43"),
    "bhadra": ("Bhadra (Vishti Karan)", "भद्रा (विष्टि करण)", "6.106-109"),
    "guru": ("Guru for the bride", "वधू के लिए गुरु", "6.12"), "sun": ("The Sun for the groom", "वर के लिए सूर्य", "6.12"),
    "moon_bride": ("The Moon for the bride", "वधू के लिए चंद्र", "6.12"), "moon_groom": ("The Moon for the groom", "वर के लिए चंद्र", "6.12"),
}


def _source():
    return {"text": MC, "author": "Daivajña Rāma", "translator": "Girish Chand Sharma", "chapter": 6, "tier": "classical"}


def screen(start, days, lat, lon, tz_name, bride=None, groom=None):
    """Every day of a range against the day-level verses. Compact: codes only, the sentences come with `day()`."""
    days = max(1, min(int(days), MAX_DAYS))
    bride, groom = _people(bride, groom)
    clock = _Clock(tz_name)
    rows = []
    for i in range(days):
        d = start + _dt.timedelta(days=i)
        core = _core(d, lat, lon, tz_name)
        clear = _clear(core)
        season_bad = [c["key"] for c in core["season"] if c["status"] == "avoid"]
        depends = [c["key"] for c in core["season"] if c["status"] == "depends"]
        seg_bad, regional = [], []
        for s in core["segments"]:
            for c in s["checks"]:
                tgt = seg_bad if c["status"] in ("avoid", "fault") else regional if c["status"] == "regional" else None
                if tgt is not None and c["key"] not in tgt:
                    tgt.append(c["key"])
        free = [w for w in clear if not w[2]]
        status = "avoid" if not clear else "faults" if not free else "depends" if depends else "clear"
        w0 = (free or clear)[0] if clear else None
        st = _state((w0[0] + w0[1]) / 2) if w0 else core["state"]      # the row describes its first listed stretch
        pers = _personal(st, bride, groom)
        m0 = st["moon"][0]
        rows.append({
            "date": d.isoformat(), "weekday": core["wd"], "status": status,
            "sunrise": clock.iso(core["rise"]), "sunset": clock.iso(core["set"]),
            "nakshatra": _nak(m0), "tithi": core["segments"][0]["tithi"] if core["segments"] else None,
            "windows": [{"start": clock.iso(a), "end": clock.iso(b), "faults": f} for a, b, f in clear],
            "rejects": season_bad + seg_bad, "depends": depends,
            "regional": regional if clear else [],
            "blocked": sorted({b[2] for b in core["blocks"]}),
            "personal": {c["key"]: c["status"] for c in pers},
        })
    return {
        "source": _source(), "nakshatras": list(R.NAKSHATRA) + ["Abhijit"], "from": start.isoformat(), "days": days, "timezone": tz_name, "rows": rows,
        "legend": {k: {"en": v[0], "hi": v[1], "cite": f"{MC} {v[2]}"} for k, v in LEGEND.items()},
        "counts": {s: sum(1 for r in rows if r["status"] == s) for s in ("clear", "depends", "faults", "avoid")},
        "not_checked": [{"cite": c, "en": e, "hi": h} for c, e, h in NOT_CHECKED],
        "readings": [{"en": e, "hi": h} for e, h in READINGS],
        "verses": VERSES,
    }


# ── the rising sign ──
def _lagna_spans(a, b, sett, lat, lon):
    """(start, end, sign, 'day' | 'night') for every rising sign between a and b, cut at sunset."""
    step = 4.0 / 1440
    out, t, sign = [], a, int(_asc(a, lat, lon) // 30)
    start = a
    while t < b:
        t2 = min(t + step, b)
        s2 = int(_asc(t2, lat, lon) // 30)
        if s2 != sign:
            lo, hi = t, t2
            for _ in range(22):
                mid = (lo + hi) / 2
                if int(_asc(mid, lat, lon) // 30) == sign:
                    lo = mid
                else:
                    hi = mid
            out.append((start, hi, sign))
            start, sign = hi, s2
        t = t2
    out.append((start, b, sign))
    cut = []                                    # the last two flags: the sign begins / ends at this edge
    for i, (s, e, sg) in enumerate(out):
        first, last = i > 0, i < len(out) - 1
        if s < sett < e:
            cut += [(s, sett, sg, "day", first, False), (sett, e, sg, "night", False, last)]
        else:
            cut.append((s, e, sg, "day" if (s + e) / 2 < sett else "night", first, last))
    return [c for c in cut if c[1] - c[0] > 1e-5]


def _aspects(frm_sign, to_sign, planet):
    d = (to_sign - frm_sign) % 12 + 1
    return d == 7 or (planet == "mars" and d in (4, 8)) or (planet == "jupiter" and d in (5, 9)) or (planet == "saturn" and d in (3, 10))


def _navamshas(a, b, sign, moon_sign, lat, lon, clock):
    """The Navamshas 6.84 praises inside one rising sign, with what 6.85 says of each."""
    out = []
    movable = sign % 3 == 0
    for i in range(9):
        nav = (sign * 9 + i) % 12
        if nav not in (8, 6, 5, 2, 11):
            continue
        edges = []
        for deg in (sign * 30 + i * NAV, sign * 30 + (i + 1) * NAV):
            before = lambda t: ((_asc(t, lat, lon) - deg + 180.0) % 360.0) - 180.0 < 0   # noqa: E731
            if not before(a + 1e-6):
                edges.append(a)
            elif before(b - 1e-6):
                edges.append(b)
            else:
                lo, hi = a, b
                for _ in range(24):
                    mid = (lo + hi) / 2
                    if before(mid):
                        lo = mid
                    else:
                        hi = mid
                edges.append(hi)
        s, e = edges
        if e - s < 0.5 / 1440:
            continue
        varg = nav == sign
        held = (i == 8 and not varg) or (movable and nav % 3 == 0 and moon_sign in (6, 9))
        out.append({"sign": nav, "start": clock.iso(s), "end": clock.iso(e), "last": i == 8, "vargottam": varg, "taken": not held})
    return out


def _lagna_checks(sign, part, st, bride, groom, sun_lon):
    out, exc = [], []
    house = {g: _house(int(v[0] // 30), sign) for g, v in st.items()}
    lord = R.SIGN_LORD[sign]
    jsign = int(st["jupiter"][0] // 30)

    # 6.81 / 6.83
    cls = LAGNA_CLASS.get(sign)
    if cls and cls[1] == part:
        w = CLASS_WORD[cls[0]]
        pw = ("by day", "दिन में") if part == "day" else ("by night", "रात में")
        out.append(_c("lagna_class", "avoid", ["6.81", "6.83"], f"{{s:{sign}}} rising is called {w[0]} {pw[0]}. The text rejects it.",
                      f"{{s:{sign}}} लग्न {pw[1]} {w[1]} कहा गया है। ग्रंथ इसे वर्जित करता है।"))
        met = _aspects(jsign, sign, "jupiter") or _aspects(jsign, int(st[lord][0] // 30), "jupiter")
        exc.append(_c("x_guru_aspect", "met" if met else "not_met", ["6.83"],
                      "Guru aspects the rising sign or its lord." if met else "Guru does not aspect the rising sign or its lord.",
                      "गुरु की दृष्टि लग्न या लग्नेश पर है।" if met else "गुरु की दृष्टि लग्न या लग्नेश पर नहीं है।"))
    else:
        out.append(_c("lagna_class", "ok", ["6.81"], f"{{s:{sign}}} rising is not deaf, blind or lame in this part of the day.",
                      f"{{s:{sign}}} लग्न दिन के इस भाग में बधिर, अंध या पंगु नहीं है।"))

    # 6.86
    hits = []
    if house["saturn"] == 12: hits.append("saturn")
    if house["mars"] == 10: hits.append("mars")
    if house["venus"] == 3: hits.append("venus")
    hits += [g for g in ("moon", "sun", "mars", "saturn", "rahu", "ketu") if house[g] == 1]
    hits += [g for g in (lord, "venus", "moon") if house[g] == 6]
    hits += [g for g in (lord, "moon", "mars", "mercury", "jupiter", "venus") if house[g] == 8]
    hits += [g for g in house if house[g] == 7]
    seen = []
    for g in hits:
        if g in seen:
            continue
        seen.append(g)
        out.append(_c("placements", "avoid", ["6.86"], f"{{g:{g}}} is in house {house[g]} from the rising sign. The verse rejects this place.",
                      f"{{g:{g}}} लग्न से भाव {house[g]} में है। श्लोक इस स्थान को वर्जित करता है।", planet=g, house=house[g]))
    if not seen:
        out.append(_c("placements", "ok", ["6.86"], "No planet is in a place the verse rejects.", "कोई ग्रह श्लोक के वर्जित स्थान में नहीं है।"))

    # 6.88, the exceptions to 6.86
    def low(g):
        s = int(st[g][0] // 30)
        return FALL.get(g) == s or _enemy_sign(g, s)
    if house["venus"] == 6:
        exc.append(_c("x_shukr_6", "met" if low("venus") else "not_met", ["6.88"],
                      "Shukr in house 6 is in an enemy's sign or its fall." if low("venus") else "Shukr in house 6 is not in an enemy's sign or its fall.",
                      "भाव 6 का शुक्र शत्रु राशि या नीच में है।" if low("venus") else "भाव 6 का शुक्र शत्रु राशि या नीच में नहीं है।"))
    if house["mars"] == 8:
        exc.append(_c("x_mangal_8", "met" if low("mars") else "not_determined", ["6.88"],
                      "Mangal in house 8 is in an enemy's sign or its fall." if low("mars") else "Mangal in house 8 is not in an enemy's sign or its fall. Its combustion is not assessed.",
                      "भाव 8 का मंगल शत्रु राशि या नीच में है।" if low("mars") else "भाव 8 का मंगल शत्रु राशि या नीच में नहीं है। उसका अस्त होना नहीं जाँचा गया।"))
    if house["moon"] in (6, 8, 12):
        mfall = int(st["moon"][0] // 30) == 7 or int(st["moon"][0] // NAV) % 12 == 7
        exc.append(_c("x_moon_fall", "met" if mfall else "not_met", ["6.88"],
                      "The Moon is in its sign or Navamsha of fall." if mfall else "The Moon is not in its sign or Navamsha of fall.",
                      "चंद्र नीच राशि या नीच नवांश में है।" if mfall else "चंद्र नीच राशि या नीच नवांश में नहीं है।"))

    # 6.44 Kartari
    k12 = [g for g in ("sun", "mars", "saturn") if house[g] == 12 and st[g][1] >= 0]
    k2 = [g for g in ("mars", "saturn") if house[g] == 2 and st[g][1] < 0]
    if k12 and k2:
        out.append(_c("kartari", "avoid", ["6.44"],
                      f"{{g:{k12[0]}}} is direct in house 12 and {{g:{k2[0]}}} is retrograde in house 2. This is Kartari.",
                      f"{{g:{k12[0]}}} भाव 12 में मार्गी और {{g:{k2[0]}}} भाव 2 में वक्री है। यह कर्तरी है।"))
        met = all(low(g) for g in (k12[0], k2[0]))
        exc.append(_c("x_kartari", "met" if met else "not_determined", ["6.88"],
                      "Both malefics are in an enemy's sign or their fall." if met else "The two malefics are not both in an enemy's sign or their fall. Combustion is not assessed.",
                      "दोनों पाप ग्रह शत्रु राशि या नीच में हैं।" if met else "दोनों पाप ग्रह शत्रु राशि या नीच में नहीं हैं। अस्त होना नहीं जाँचा गया।"))
    else:
        out.append(_c("kartari", "ok", ["6.44"], "No direct malefic in house 12 faces a retrograde malefic in house 2.",
                      "भाव 12 में मार्गी और भाव 2 में वक्री पाप ग्रह की जोड़ी नहीं है।"))

    # 6.46-48 the eighth and twelfth signs from each person's Lagn and Moon sign
    for who, p, who_hi in (("bride", bride, "वधू"), ("groom", groom, "वर")):
        if not p:
            continue
        for src, base, se, sh in (("lagna", p.get("lagna_sign"), "Lagn", "जन्म लग्न"), ("moon", p.get("moon_sign"), "Moon sign", "जन्म राशि")):
            if base is None:
                continue
            if (base + 7) % 12 == sign:
                l0 = R.SIGN_LORD[base]
                if l0 == lord or _friends(l0, lord):
                    out.append(_c("eighth", "ok", ["6.46"],
                                  f"{{s:{sign}}} rising is the eighth sign from the {who}'s {se}. The verse lifts the fault because the two lords are the same or friends.",
                                  f"{{s:{sign}}} लग्न {who_hi} की {sh} से आठवीं राशि है। दोनों स्वामी एक या मित्र हैं, इसलिए श्लोक दोष हटाता है।", who=who))
                elif sign in EIGHTH_FREE:
                    out.append(_c("eighth", "ok", ["6.46", "6.47"],
                                  f"{{s:{sign}}} rising is the eighth sign from the {who}'s {se}. The next verse frees this sign from the fault.",
                                  f"{{s:{sign}}} लग्न {who_hi} की {sh} से आठवीं राशि है। अगला श्लोक इस राशि को दोष से मुक्त करता है।", who=who))
                else:
                    out.append(_c("eighth", "avoid", ["6.46"], f"{{s:{sign}}} rising is the eighth sign from the {who}'s {se}.",
                                  f"{{s:{sign}}} लग्न {who_hi} की {sh} से आठवीं राशि है।", who=who))
            if src == "lagna" and (base + 11) % 12 == sign:
                out.append(_c("twelfth", "avoid", ["6.48"],
                              f"{{s:{sign}}} rising is the twelfth sign from the {who}'s Lagn. The verse says this brings quarrels.",
                              f"{{s:{sign}}} लग्न {who_hi} के जन्म लग्न से बारहवीं राशि है। श्लोक इसे कलह देने वाला कहता है।", who=who))

    # 6.87 the places the verse praises (a fact list, never counted)
    good = [g for g in GOOD_HOUSE if house[g] in GOOD_HOUSE[g]]

    # 6.89-91, 6.68: the general removals, listed only
    tri = {1, 4, 10, 5, 9}
    b3 = [g for g in ("mercury", "jupiter", "venus") if house[g] in tri]
    exc.append(_c("x_three_benefics", "met" if len(b3) == 3 else "not_met", ["6.89"],
                  "Budh, Guru and Shukr are all in houses 1, 4, 10, 5 or 9." if len(b3) == 3 else "Budh, Guru and Shukr are not all in houses 1, 4, 10, 5 or 9.",
                  "बुध, गुरु और शुक्र तीनों भाव 1, 4, 10, 5 या 9 में हैं।" if len(b3) == 3 else "बुध, गुरु और शुक्र तीनों भाव 1, 4, 10, 5 या 9 में नहीं हैं।"))
    g90 = house["jupiter"] in tri or house["sun"] == 11
    exc.append(_c("x_guru_or_sun", "met" if g90 else "not_met", ["6.90"],
                  "Guru is in an angle or a trine, or the Sun is in house 11." if g90 else "Guru is not in an angle or a trine, and the Sun is not in house 11.",
                  "गुरु केंद्र या त्रिकोण में है, या सूर्य भाव 11 में है।" if g90 else "गुरु केंद्र या त्रिकोण में नहीं है, और सूर्य भाव 11 में नहीं है।"))
    l91 = house[lord] in (11, 1, 4, 10)
    exc.append(_c("x_lagna_lord", "met" if l91 else "not_met", ["6.91"],
                  f"The Lagn lord {{g:{lord}}} is in house {house[lord]}, one of 11, 1, 4 and 10." if l91 else f"The Lagn lord {{g:{lord}}} is in house {house[lord]}, not in 11, 1, 4 or 10.",
                  f"लग्नेश {{g:{lord}}} भाव {house[lord]} में है, जो 11, 1, 4, 10 में से है।" if l91 else f"लग्नेश {{g:{lord}}} भाव {house[lord]} में है, 11, 1, 4 या 10 में नहीं।"))
    return out, exc, good, house


_SPECIFIC = {("placements", "venus", 6): "x_shukr_6", ("placements", "mars", 8): "x_mangal_8",
             ("placements", "moon", 6): "x_moon_fall", ("placements", "moon", 8): "x_moon_fall"}


def _lagna_status(checks, exc):
    """ok: no verse rejects the rising sign. lifted: a verse rejects it and a removal verse of the text is met.
    avoid: rejected, and no removal verse is met. The check itself always keeps what it found."""
    bad = [c for c in checks if c["status"] == "avoid"]
    if not bad:
        return "ok", []
    met = {e["key"]: e for e in exc if e["status"] == "met"}
    general = [k for k in ("x_guru_or_sun", "x_lagna_lord") if k in met]
    if general:
        return "lifted", sorted({c for k in general for c in met[k]["cite"]})
    by = []
    for c in bad:
        if c["key"] == "lagna_class":
            k = next((k for k in ("x_guru_aspect", "x_three_benefics") if k in met), None)
        elif c["key"] == "kartari":
            k = "x_kartari" if "x_kartari" in met else None
        else:
            k = _SPECIFIC.get((c["key"], c.get("planet"), c.get("house")))
            k = k if k in met else None
        if not k:
            return "avoid", []
        by += met[k]["cite"]
    return "lifted", sorted(set(by))


def day(date, lat, lon, tz_name, bride=None, groom=None):
    """One day in full: the season, each stretch, each rising sign, and the windows nothing tested rejects."""
    bride, groom = _people(bride, groom)
    clock = _Clock(tz_name)
    core = _core(date, lat, lon, tz_name)
    clear = _clear(core)
    rise, sett, nxt = core["rise"], core["set"], core["next"]
    moon_sign = int(core["state"]["moon"][0] // 30)

    segs = []
    for s in core["segments"]:
        m = s["state"]["moon"][0]
        te, th = _tithi_name(s["tithi"])
        segs.append({"start": clock.iso(s["a"]), "end": clock.iso(s["b"]), "status": s["status"],
                     "nakshatra": _nak(m), "pada": int((m % NAK) // PADA) + 1, "moon_sign": int(m // 30),
                     "tithi": {"en": te, "hi": th}, "checks": s["checks"],
                     "personal": _personal(s["state"], bride, groom)})

    lagnas, windows = [], []
    for a, b, sign, part, begins, ends in _lagna_spans(rise, nxt, sett, lat, lon):
        st = _state((a + b) / 2)
        checks, exc, good, house = _lagna_checks(sign, part, st, bride, groom, st["sun"][0])
        status, lifted_by = _lagna_status(checks, exc)
        gand = []
        if sign in (3, 7, 11) and ends:                    # 6.43: the junction of the rising signs
            gand.append((b - 0.5 * GHATI, b))
        if sign in (4, 8, 0) and begins:
            gand.append((a, a + 0.5 * GHATI))
        free = []
        if status != "avoid":
            for c0, c1, f in clear:
                for f0, f1 in _minus([(max(a, c0), min(b, c1))] if min(b, c1) - max(a, c0) > 0 else [], gand):
                    if f1 - f0 >= 5.0 / 1440:
                        free.append((f0, f1, f + _faults(checks)))
        for f0, f1, f in free:
            windows.append({"start": clock.iso(f0), "end": clock.iso(f1), "lagna": sign, "part": part,
                            "minutes": int(round((f1 - f0) * 1440)), "faults": f, "lifted": status == "lifted"})
        lagnas.append({
            "sign": sign, "part": part, "start": clock.iso(a), "end": clock.iso(b), "status": status, "lifted_by": lifted_by,
            "checks": checks, "exceptions": exc, "good_places": good,
            "houses": house, "navamshas": _navamshas(a, b, sign, int(st["moon"][0] // 30), lat, lon, clock),
            "clear": [{"start": clock.iso(f0), "end": clock.iso(f1), "faults": f} for f0, f1, f in free],
        })

    # 6.99-101: the dusk hour
    sst = _state(sett)
    asc_sign = int(_asc(sett, lat, lon) // 30)
    hm, hmars = _house(int(sst["moon"][0] // 30), asc_sign), _house(int(sst["mars"][0] // 30), asc_sign)
    g = []
    if hm in (1, 6, 8):
        g.append(_c("godhuli_moon", "avoid", ["6.101"], f"At sunset the Moon is in house {hm}. The verse rejects even the dusk hour then.",
                    f"सूर्यास्त पर चंद्र भाव {hm} में है। श्लोक तब गोधूलि को भी वर्जित करता है।"))
    elif hm in (11, 2, 3):
        g.append(_c("godhuli_moon", "ok", ["6.101"], f"At sunset the Moon is in house {hm}. The verse counts this as good.",
                    f"सूर्यास्त पर चंद्र भाव {hm} में है। श्लोक इसे शुभ गिनता है।"))
    if hmars in (1, 7, 8):
        g.append(_c("godhuli_mangal", "avoid", ["6.101"], f"At sunset Mangal is in house {hmars}. The verse rejects even the dusk hour then.",
                    f"सूर्यास्त पर मंगल भाव {hmars} में है। श्लोक तब गोधूलि को भी वर्जित करता है।"))
    if core["wd"] == 4:
        g.append(_c("godhuli_day", "note", ["6.101"], "On Thursday the dusk hour is taken only after sunset.", "गुरुवार को गोधूलि केवल सूर्यास्त के बाद ली जाती है।"))
    if core["wd"] == 6:
        g.append(_c("godhuli_day", "note", ["6.101"], "On Saturday the dusk hour is taken only before sunset.", "शनिवार को गोधूलि केवल सूर्यास्त से पहले ली जाती है।"))

    return {
        "source": _source(), "nakshatras": list(R.NAKSHATRA) + ["Abhijit"], "date": date.isoformat(), "weekday": core["wd"], "timezone": tz_name,
        "sunrise": clock.iso(rise), "sunset": clock.iso(sett), "next_sunrise": clock.iso(nxt),
        "season": core["season"], "season_status": _roll(core["season"]),
        "segments": segs,
        "blocked": [{"key": b[2], "cite": b[3], "start": clock.iso(max(b[0], rise)), "end": clock.iso(min(b[1], nxt))}
                    for b in sorted(core["blocks"], key=lambda x: x[0])],
        "day_clear": [{"start": clock.iso(a), "end": clock.iso(b), "faults": f} for a, b, f in clear],
        "lagnas": lagnas, "windows": windows,
        "godhuli": {"sunset": clock.iso(sett), "moon_sign": moon_sign, "checks": g,
                    "status": "avoid" if any(c["status"] == "avoid" for c in g) else "ok"},
        "legend": {k: {"en": v[0], "hi": v[1], "cite": f"{MC} {v[2]}"} for k, v in LEGEND.items()},
        "not_checked": [{"cite": c, "en": e, "hi": h} for c, e, h in NOT_CHECKED],
        "readings": [{"en": e, "hi": h} for e, h in READINGS],
        "verses": VERSES,
    }

