"""
Muhūrta Cintāmaṇi of Daivajña Rāma, ch.6 (Vivāha, marriage), the melāpaka verses — CLASSICAL tier.

Read from the PAGE IMAGES, 2026-12-14, of two editions the owner supplied:

  * TRANSLATION: Girish Chand Sharma, "Muhurta Chinta Mani", translation, commentary and annotation
    (the owner's PDF 512429522-Muhurtha-Chinthamani.pdf). Printed page = PDF page − 4. Verse numbers
    and the English sense come from here. Its NOTES and SPECULA (tables) are the translator's, not the
    verse, and every number taken from them is labelled so (`kind: "note"` / `"speculum"`).
  * SANSKRIT: the edition with the Pīyūṣadhārā commentary (the owner's PDF 595907466-Muhurta-
    Chintamani.pdf, a scan). Printed page = PDF page + 3. Used to check the verse numbers. They agree
    for vv.21-34. Sharma's v.36 (Varga) is its v.35 and Sharma's v.37 is its v.36. Sharma's v.35 is not
    numbered there.

Each `gist` is a short rendering IN OUR WORDS of what the translation prints. It is never our own
translation of the Sanskrit and never the translator's prose.

What the verses give and what the translator adds (the reason every Koota carries two sources):
  the VERSES name the eight Kootas, the classes (Varna, Vashya, Yoni, Gana, Nadi), the friendships and
  the bad sign distances. The POINTS of each Koota (1 to 8, 36 in all) and the point tables are in
  the translator's notes and specula.

Faults in the printed book, declared and handled (never silently fixed):
  * Yoni speculum p.165: the Mahisha and Vyaghra rows are printed one cell to the right (13 values,
    the last cell empty). Read one cell to the left, each row's own pair scores 4 and every value
    matches its mirror cell in the other rows, bar one (Vyaghra with Mriga: 2, the mirror 1, an
    asymmetry like those below). Their Ashwa cell is lost: the mirror cell is used.
  * Yoni speculum p.165: Ashwa with Mahisha prints 1, but vv.25-26 make the pair Mahāvaira and the
    note on p.164 scores Mahāvaira 0. The note is followed.
  * Yoni speculum p.165: some cells differ from their mirror (bride and groom swapped). The printed
    cell is used and the result says so.
  * Vashya speculum p.160: "the first half of Capricorn" is printed under BOTH Chatushpada and
    Jalachara. The second half is taken as Jalachara, and the result says so.
  * Sagittarius: the translation of v.23 calls its LATTER half human (Nara). The five-class speculum
    on p.160 calls its FIRST half Nara. Both are shown whenever a Moon is in Sagittarius.
  * Graha-maitri: the note on p.168 scores friend with enemy 2 and neutral with enemy 0. The
    speculum on p.167 scores them 1 and ½. The speculum is used and the note's value is shown beside it.

The text is SILENT on: Kuja (Maṅgal) dosha, Rajju, Mahendra, Strī-dīrgha and the South Indian
Poruthams. Nothing here stands in for them.

`sensitive: True` marks a gist that names a death, the loss of children or a spouse's death. The page
shows it only when the reader asks, whole.
"""
SOURCE = {
    "id": "muhurta_cintamani", "text": "Muhūrta Cintāmaṇi", "author": "Daivajña Rāma",
    "date": "1600 CE", "translator": "Girish Chand Sharma",
    "sanskrit_edition": "with the Pīyūṣadhārā commentary",
    "tier": "classical",
}

MC = "Muhūrta Cintāmaṇi"


def _v(verse, page, sk_page, en, hi, sensitive=False, sk_verse=None):
    return {
        "citation": f"{MC} 6.{verse}", "verse": verse, "page": page,
        "sanskrit": {"verse": sk_verse if sk_verse is not None else verse, "page": sk_page},
        "gist": {"en": en, "hi": hi}, "sensitive": sensitive, "confidence": "page_image",
    }


# ── the verses (Sharma's numbers; printed pages of his edition and of the Sanskrit edition) ──
VERSES = {
    21: _v(21, 156, 245,
           "The eight Kootas are Varna, Vashya, Tara, Yoni, Graha-maitri, Gana, Bhakoot and Nadi. Each counts more than the one before it.",
           "आठ कूट हैं वर्ण, वश्य, तारा, योनि, ग्रह मैत्री, गण, भकूट और नाड़ी। हर कूट पिछले से अधिक गिना जाता है।"),
    22: _v(22, 157, 245,
           "The signs are grouped into four Varnas. A bride whose Varna is higher than the groom's is not praised.",
           "राशियाँ चार वर्णों में बँटी हैं। वधू का वर्ण वर से ऊँचा हो तो इसे अच्छा नहीं माना गया।"),
    23: _v(23, 159, 245,
           "Every sign but Leo is Vashya to the human signs, and the watery signs are their food. Every sign but Scorpio is Vashya to Leo.",
           "सिंह को छोड़ सभी राशियाँ मनुष्य राशियों की वश्य हैं, और जलचर राशियाँ उनका भक्ष्य हैं। वृश्चिक को छोड़ सभी राशियाँ सिंह की वश्य हैं।"),
    24: _v(24, 162, 246,
           "Count from the girl's Nakshatr to the boy's, and back, and divide each count by 9. A remainder of 3, 5 or 7 is inauspicious.",
           "कन्या के नक्षत्र से वर के नक्षत्र तक गिनें, और उलटे भी, फिर हर गिनती को 9 से भाग दें। शेष 3, 5 या 7 अशुभ है।"),
    25: _v(25, 163, 247,
           "Each Nakshatr has a Yoni, an animal. Two Nakshatrs share each animal.",
           "हर नक्षत्र की एक योनि है, एक पशु। हर पशु दो नक्षत्रों का है।"),
    26: _v(26, 163, 247,
           "The two animals named in each quarter of the verse are great enemies. Such a pair should be left out.",
           "श्लोक के हर चरण में आए दो पशु आपस में महावैरी हैं। ऐसी जोड़ी छोड़ देनी चाहिए।"),
    27: _v(27, 165, 248,
           "The friends, neutrals and enemies of the Sun, the Moon, Mars and Mercury.",
           "सूर्य, चंद्र, मंगल और बुध के मित्र, सम और शत्रु।"),
    28: _v(28, 166, 248,
           "The friends, neutrals and enemies of Jupiter, Venus and Saturn.",
           "गुरु, शुक्र और शनि के मित्र, सम और शत्रु।"),
    29: _v(29, 168, 249,
           "The Nakshatrs are grouped into three Ganas: Rakshasa, Manushya and Deva.",
           "नक्षत्र तीन गणों में बँटे हैं: राक्षस, मनुष्य और देव।"),
    30: _v(30, 168, 249,
           "The same Gana brings great love. Deva with Manushya brings middling love. Rakshasa with Manushya brings death. Deva with Rakshasa brings quarrels.",
           "एक ही गण से बहुत प्रेम होता है। देव और मनुष्य से मध्यम प्रेम। राक्षस और मनुष्य से मृत्यु। देव और राक्षस से कलह।",
           sensitive=True),
    31: _v(31, 169, 251,
           "Moon signs sixth and eighth from each other bring death. Fifth and ninth bring loss of children. Second and twelfth bring poverty. Other places bring happiness.",
           "जन्म राशियाँ आपस में छठी आठवीं हों तो मृत्यु। पाँचवीं नौवीं हों तो संतान की हानि। दूसरी बारहवीं हों तो निर्धनता। अन्य स्थानों में सुख।",
           sensitive=True),
    32: _v(32, 171, 251,
           "A bad Bhakoot is removed in five ways. The sign lords are one planet, or friends. The Navamsha lords are strong friends. The Tara is good. The bride's sign is Vashya to the groom's. In each case the Nadi must be clean.",
           "दुष्ट भकूट पाँच तरह से दूर होता है। राशि स्वामी एक ग्रह हों, या मित्र हों। नवांश स्वामी बली मित्र हों। तारा शुभ हो। वधू की राशि वर की राशि की वश्य हो। हर स्थिति में नाड़ी शुद्ध होनी चाहिए।"),
    33: _v(33, 173, 257,
           "Friendship of the sign lords, or of the Navamsha lords, removes the Gana defect. A good Bhakoot removes the defect of enmity between the lords. Friendship of the lords removes a bad Bhakoot.",
           "राशि स्वामियों की, या नवांश स्वामियों की मैत्री गण दोष दूर करती है। शुभ भकूट ग्रह शत्रुता का दोष दूर करता है। ग्रह मैत्री दुष्ट भकूट दूर करती है।"),
    34: _v(34, 173, 257,
           "The Nakshatrs are grouped into three Nadis. The same Nadi for both is inauspicious. Both in the middle Nadi brings death.",
           "नक्षत्र तीन नाड़ियों में बँटे हैं। दोनों की एक नाड़ी अशुभ है। दोनों मध्य नाड़ी में हों तो मृत्यु।",
           sensitive=True),
    37: _v(37, 176, 261,
           "With one Moon sign and two Nakshatrs, or one Nakshatr and two signs, there is no Nadi or Gana defect. With one Nakshatr in two different Padas, it is also auspicious.",
           "राशि एक हो और नक्षत्र दो, या नक्षत्र एक हो और राशियाँ दो, तो नाड़ी और गण दोष नहीं। नक्षत्र एक हो पर चरण अलग हों, तो भी शुभ।",
           sk_verse=36),
}

# The translator's notes that give the numbers. Each is cited to its page.
NOTES = {
    "points": {"page": 156, "en": "The translator gives each Koota its points: Varna 1, Vashya 2, Tara 3, Yoni 4, Graha-maitri 5, Gana 6, Bhakoot 7, Nadi 8. That is 36 in all.",
               "hi": "अनुवादक हर कूट के गुण देते हैं: वर्ण 1, वश्य 2, तारा 3, योनि 4, ग्रह मैत्री 5, गण 6, भकूट 7, नाड़ी 8। कुल 36।"},
    "bands": {"page": 157, "en": "The translator quotes Jyotirnibandha: 16 or fewer is not suitable, 17 to 20 middling, 21 to 31 excellent, 31 to 36 most excellent.",
              "hi": "अनुवादक ज्योतिर्निबंध से बताते हैं: 16 या कम उचित नहीं, 17 से 20 मध्यम, 21 से 31 उत्तम, 31 से 36 अति उत्तम।"},
    "bands_bad_bhakoot": {"page": 157, "en": "With a bad Bhakoot the same quotation sets higher bars: up to 20 inauspicious, 21 to 25 middling, 26 to 30 excellent, 30 to 36 most excellent.",
                          "hi": "दुष्ट भकूट हो तो वही उद्धरण ऊँची सीमा रखता है: 20 तक अशुभ, 21 से 25 मध्यम, 26 से 30 उत्तम, 30 से 36 अति उत्तम।"},
    "varna": {"page": 157, "en": "The translator scores 1 when the groom's Varna is the same as the bride's or higher, and 0 otherwise.",
              "hi": "अनुवादक के अनुसार वर का वर्ण वधू के बराबर या ऊँचा हो तो 1 गुण, नहीं तो 0।"},
    "varna_lords": {"page": 158, "en": "The translator adds that the Varna defect is removed when the groom's sign lord has a higher Varna than the bride's sign lord.",
                    "hi": "अनुवादक जोड़ते हैं कि वर की राशि के स्वामी का वर्ण वधू की राशि के स्वामी से ऊँचा हो तो वर्ण दोष दूर होता है।"},
    "vashya": {"page": 160, "en": "The translator's point table uses five Vashya classes, taken, he says, from another book.",
               "hi": "अनुवादक की गुण सारणी पाँच वश्य वर्गों पर है, जो उनके अनुसार किसी अन्य ग्रंथ से है।"},
    "tara": {"page": 162, "en": "The translator scores 3 when both counts are auspicious, 1½ when one is, and 0 when neither is.",
             "hi": "अनुवादक के अनुसार दोनों गिनतियाँ शुभ हों तो 3, एक शुभ हो तो 1½, कोई नहीं तो 0।"},
    "yoni": {"page": 164, "en": "The translator scores great enemies 0, enemies 1, neutrals 2, friends 3 and the same Yoni 4.",
             "hi": "अनुवादक के अनुसार महावैर 0, वैर 1, उदासीन 2, मित्र 3 और एक ही योनि 4।"},
    "maitri": {"page": 168, "en": "The translator's note gives 5 for one lord or two friends, and 4 for friend and neutral. It gives 3 for two neutrals, 2 for friend and enemy, and 0 for neutral and enemy.",
               "hi": "अनुवादक की टिप्पणी: स्वामी एक हो या दोनों मित्र तो 5, मित्र और सम 4, दोनों सम 3, मित्र और शत्रु 2, सम और शत्रु 0।"},
    "maitri_navamsa": {"page": 167, "en": "The translator adds that the Maitri defect is cancelled when the lords of the two Moons' Navamshas are friends.",
                       "hi": "अनुवादक जोड़ते हैं कि दोनों चंद्र के नवांश स्वामी मित्र हों तो मैत्री दोष मिट जाता है।"},
    "gana": {"page": 169, "en": "The translator's Gana table gives 6, 5, 1 or 0 by the two Ganas.",
             "hi": "अनुवादक की गण सारणी दोनों गणों के अनुसार 6, 5, 1 या 0 देती है।"},
    "bhakoot": {"page": 170, "en": "The translator gives Bhakoot 7 points, and 0 when the distance is a bad one.",
                "hi": "अनुवादक भकूट को 7 गुण देते हैं, और दुष्ट दूरी पर 0।"},
    "nadi": {"page": 174, "en": "The translator gives Nadi 8 points, and 0 when both are in the same Nadi.",
             "hi": "अनुवादक नाड़ी को 8 गुण देते हैं, और एक ही नाड़ी पर 0।"},
}

SILENT = {
    "en": "This text does not discuss Mangal dosh, Rajju, Mahendra, Stree-Deergha or the South Indian Poruthams.",
    "hi": "यह ग्रंथ मंगल दोष, रज्जु, माहेंद्र, स्त्री दीर्घ या दक्षिण भारत के पोरुत्तम की चर्चा नहीं करता।",
}

# ── the classes (from the verses), 0-based: Nakshatr 0 = Ashwini … 26 = Revati; sign 0 = Aries ──
NAKSHATRA = ["Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu", "Pushya",
             "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati",
             "Vishakha", "Anuradha", "Jyeshtha", "Moola", "Purva Ashadha", "Uttara Ashadha", "Shravana",
             "Dhanishtha", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"]

# v.22 (p.157): the sign's Varna. Rank: Brahmin 4, Kshatriya 3, Vaishya 2, Shudra 1.
VARNA_OF_SIGN = ["kshatriya", "vaishya", "shudra", "brahmin", "kshatriya", "vaishya",
                 "shudra", "brahmin", "kshatriya", "vaishya", "shudra", "brahmin"]
VARNA_RANK = {"brahmin": 4, "kshatriya": 3, "vaishya": 2, "shudra": 1}
# p.159 (translator): the planets' Varnas, for the exception on p.158.
VARNA_OF_PLANET = {"sun": "kshatriya", "moon": "vaishya", "mars": "kshatriya", "mercury": "shudra",
                   "jupiter": "brahmin", "venus": "brahmin", "saturn": "shudra"}

# p.160-161 (translator, "another book"): five Vashya classes. Sagittarius and Capricorn split at 15°.
# ⚠ p.160 prints "the first half of Capricorn" under Jalachara too: the second half is taken (see the docstring).
VASHYA_OF_SIGN = {0: "chatushpada", 1: "chatushpada", 2: "nara", 3: "jalachara", 4: "banachara",
                  5: "nara", 6: "nara", 7: "keeta", 10: "jalachara", 11: "jalachara"}
VASHYA_HALVES = {8: ("nara", "chatushpada"), 9: ("chatushpada", "jalachara")}
VASHYA_ORDER = ["chatushpada", "nara", "jalachara", "banachara", "keeta"]
# p.161, bride's class (row) by groom's class (column).
VASHYA_POINTS = [
    [2, 1, 1, 0, 1],
    [1, 2, 0.5, 0, 1],
    [1, 0.5, 2, 1, 1],
    [0, 0, 1, 2, 0],
    [1, 0, 1, 0, 2],
]
# v.23 as translated (p.159): the human signs are Gemini, Virgo, Libra and the LATTER half of Sagittarius.
V23_NARA = {2, 5, 6}           # plus Sagittarius 15°-30°
V23_WATERY = {3, 9, 10, 11}

# vv.25-26 (p.163): the Yoni of each Nakshatr. Abhijit (Nakula) is not one of the 27 Moon Nakshatrs here.
YONI_OF_NAK = ["ashwa", "gaja", "mesha", "sarpa", "sarpa", "swana", "marjara", "mesha", "marjara",
               "mushaka", "mushaka", "gau", "mahisha", "vyaghra", "mahisha", "vyaghra", "mriga", "mriga",
               "swana", "vanara", "nakula", "vanara", "singha", "ashwa", "singha", "gau", "gaja"]
MAHAVAIRA = [("ashwa", "mahisha"), ("singha", "gaja"), ("mesha", "vanara"), ("nakula", "sarpa"),
             ("mriga", "swana"), ("marjara", "mushaka"), ("vyaghra", "gau")]
YONI_ORDER = ["ashwa", "gaja", "mesha", "sarpa", "swana", "marjara", "mushaka", "gau", "mahisha",
              "vyaghra", "mriga", "vanara", "nakula", "singha"]
N = None
# p.165 AS PRINTED, bride (row) by groom (column), in YONI_ORDER. The Mahisha and Vyaghra rows are
# read one cell to the left (see the docstring); their Ashwa cell is lost (None).
YONI_PRINTED = [
    [4, 2, 3, 2, 2, 3, 3, 3, 1, 1, 3, 2, 2, 1],
    [2, 4, 3, 2, 2, 3, 3, 3, 3, 2, 2, 2, 2, 0],
    [3, 3, 4, 3, 2, 3, 1, 3, 3, 1, 3, 0, 3, 1],
    [2, 2, 3, 4, 2, 2, 1, 1, 2, 2, 2, 2, 0, 2],
    [2, 2, 2, 2, 4, 1, 1, 2, 2, 1, 0, 2, 2, 1],
    [2, 2, 3, 2, 1, 4, 0, 2, 2, 1, 2, 2, 2, 2],
    [2, 2, 2, 1, 1, 0, 4, 2, 2, 2, 2, 2, 2, 1],
    [3, 2, 3, 1, 2, 2, 2, 4, 3, 0, 3, 2, 3, 1],
    [N, 3, 3, 2, 2, 2, 2, 3, 4, 1, 2, 2, 2, 3],
    [N, 2, 1, 2, 1, 1, 2, 0, 1, 4, 2, 1, 2, 2],
    [3, 2, 3, 2, 0, 2, 2, 3, 2, 1, 4, 2, 2, 2],
    [2, 3, 0, 2, 2, 2, 2, 2, 2, 1, 2, 4, 2, 3],
    [2, 2, 3, 0, 2, 2, 2, 3, 2, 2, 2, 4, 4, 2],
    [1, 0, 1, 2, 1, 2, 1, 1, 3, 2, 2, 2, 2, 4],
]

# vv.27-28 (pp.165-166; table p.167): natural friends (F), neutrals (N), enemies (E).
SEVEN = ["sun", "moon", "mars", "mercury", "jupiter", "venus", "saturn"]
FRIENDSHIP = {
    "sun": {"F": {"moon", "mars", "jupiter"}, "N": {"mercury"}, "E": {"venus", "saturn"}},
    "moon": {"F": {"sun", "mercury"}, "N": {"mars", "jupiter", "venus", "saturn"}, "E": set()},
    "mars": {"F": {"sun", "moon", "jupiter"}, "N": {"venus", "saturn"}, "E": {"mercury"}},
    "mercury": {"F": {"sun", "venus"}, "N": {"mars", "jupiter", "saturn"}, "E": {"moon"}},
    "jupiter": {"F": {"sun", "mars", "moon"}, "N": {"saturn"}, "E": {"mercury", "venus"}},
    "venus": {"F": {"mercury", "saturn"}, "N": {"mars", "jupiter"}, "E": {"sun", "moon"}},
    "saturn": {"F": {"mercury", "venus"}, "N": {"jupiter"}, "E": {"sun", "moon", "mars"}},
}
# p.167 AS PRINTED, bride's lord (row) by groom's lord (column), in SEVEN order.
MAITRI_PRINTED = [
    [5, 5, 5, 4, 5, 0, 0],
    [5, 5, 4, 1, 4, 0.5, 0.5],
    [5, 4, 5, 0.5, 5, 3, 0.5],
    [4, 1, 0.5, 5, 0.5, 5, 4],
    [5, 4, 5, 0.5, 5, 0.5, 3],
    [0, 0.5, 3, 5, 0.5, 5, 5],
    [0, 0.5, 0.5, 4, 3, 5, 5],
]
# The two scales, by the pair of relations (each lord's view of the other), sorted.
MAITRI_SPECULUM_SCALE = {("F", "F"): 5, ("F", "N"): 4, ("N", "N"): 3, ("E", "F"): 1, ("E", "N"): 0.5, ("E", "E"): 0}
MAITRI_NOTE_SCALE = {("F", "F"): 5, ("F", "N"): 4, ("N", "N"): 3, ("E", "F"): 2, ("E", "N"): 0, ("E", "E"): 0}

SIGN_LORD = ["mars", "venus", "mercury", "moon", "sun", "mercury", "venus", "mars", "jupiter",
             "saturn", "saturn", "jupiter"]

# v.29 (p.168): the Ganas.
GANA_OF_NAK = {}
for _i in (0, 4, 6, 7, 12, 14, 16, 21, 26):
    GANA_OF_NAK[_i] = "deva"
for _i in (1, 3, 5, 10, 11, 19, 20, 24, 25):
    GANA_OF_NAK[_i] = "manushya"
for _i in (2, 8, 9, 13, 15, 17, 18, 22, 23):
    GANA_OF_NAK[_i] = "rakshasa"
GANA_ORDER = ["deva", "manushya", "rakshasa"]
# p.169, bride (row) by groom (column).
GANA_POINTS = [[6, 6, 1], [5, 6, 0], [1, 0, 6]]

# v.34 (p.173): the Nadis.
NADI_OF_NAK = {}
for _i in (17, 18, 5, 6, 11, 12, 23, 24, 0):
    NADI_OF_NAK[_i] = "adi"
for _i in (7, 4, 13, 16, 1, 22, 19, 10, 25):
    NADI_OF_NAK[_i] = "madhya"
for _i in (14, 15, 2, 3, 8, 9, 20, 21, 26):
    NADI_OF_NAK[_i] = "antya"

# The eight Kootas: verse, page, points.
KOOTAS = [
    ("varna", 1, (22,)), ("vashya", 2, (23,)), ("tara", 3, (24,)), ("yoni", 4, (25, 26)),
    ("maitri", 5, (27, 28)), ("gana", 6, (29, 30)), ("bhakoot", 7, (31,)), ("nadi", 8, (34,)),
]

NAMES = {
    "varna": {"en": "Varna", "hi": "वर्ण"}, "vashya": {"en": "Vashya", "hi": "वश्य"},
    "tara": {"en": "Tara", "hi": "तारा"}, "yoni": {"en": "Yoni", "hi": "योनि"},
    "maitri": {"en": "Graha-maitri", "hi": "ग्रह मैत्री"}, "gana": {"en": "Gana", "hi": "गण"},
    "bhakoot": {"en": "Bhakoot", "hi": "भकूट"}, "nadi": {"en": "Nadi", "hi": "नाड़ी"},
}
CLASS_NAMES = {
    "brahmin": ("Brahmin", "ब्राह्मण"), "kshatriya": ("Kshatriya", "क्षत्रिय"), "vaishya": ("Vaishya", "वैश्य"),
    "shudra": ("Shudra", "शूद्र"), "chatushpada": ("Chatushpada", "चतुष्पद"), "nara": ("Nara", "नर"),
    "jalachara": ("Jalachara", "जलचर"), "banachara": ("Banachara", "वनचर"), "keeta": ("Keeta", "कीट"),
    "ashwa": ("Ashwa", "अश्व"), "gaja": ("Gaja", "गज"), "mesha": ("Mesha", "मेष"), "sarpa": ("Sarpa", "सर्प"),
    "swana": ("Swana", "श्वान"), "marjara": ("Marjara", "मार्जार"), "mushaka": ("Mushaka", "मूषक"),
    "gau": ("Gau", "गौ"), "mahisha": ("Mahisha", "महिष"), "vyaghra": ("Vyaghra", "व्याघ्र"),
    "mriga": ("Mriga", "मृग"), "vanara": ("Vanara", "वानर"), "nakula": ("Nakula", "नकुल"),
    "singha": ("Singha", "सिंह"), "deva": ("Deva", "देव"), "manushya": ("Manushya", "मनुष्य"),
    "rakshasa": ("Rakshasa", "राक्षस"), "adi": ("Adi", "आदि"), "madhya": ("Madhya", "मध्य"),
    "antya": ("Antya", "अंत्य"),
}
