"""
The ten Poruthams (South Indian marriage agreement) of Kālaprakāśikā ch.13, from two Moon longitudes.

SOURCE. Kalaprakasika, English translation by N.P. Subramania Iyer, 1917 (archive.org item
in.ernet.dli.2015.45999; the scan is in C:\\books\\astro\\kalaprakasika-1917). Chapter XIII, "To determine
the suitability of a match", printed pp.68-77, and ch.XXXIII pp.166-167 for the word Pariyaya. Read from
the PAGE IMAGES (PDF page = printed + 37). The translation is running prose with no verse numbers, so
every rule is cited by chapter and printed page. All wording here is OURS, after that translation.

WHAT THE TEXT GIVES. Ten "considerations": Dhinam, Ganam, Mahendhram, Sthree-Dheergham, Yoni, Rasi,
Rasyadhipathi, Vasyam, Rajju, Vedhai. It gives NO points. Its only count is p.76: the two horoscopes
"must agree in respect of at least five". So each Porutham gets a status and the page shows how many
agree. Nothing here is a score, and nothing is blended with the Kootas of Muhurta Chintamani.

STATUS: `agrees` · `middling` (the text's own "middling", "neutral" or "no evil") · `not` (the condition
is not met, or the text calls the pair bad) · `undetermined` (the text states no result, or the printed
list lacks the star). An exception the text states is listed with met / not met and NEVER changes a status.

FAULTS OF THE PRINTED BOOK, declared and flagged in each result:
  * Ganam (p.72) lists 9 Deva, 5 Manushya and 9 Rakshasa stars: 23 of 27. Uttara Phalguni, Purva Ashadha,
    Uttara Ashadha and Purva Bhadra are in no list. A pair with one of them is `undetermined`: the class
    is not taken from another text.
  * Yoni (p.73) names Serpent and Mongoose as hostile, but gives no star to the Mongoose.
  * Common Janma-Nakshathra (pp.71-72) has two statements on a shared star that spans two signs, and they
    do not agree. Both are reported with the facts. Neither is resolved.
  * The exception on p.76 joins its three conditions with "and". The same lord and opposite signs cannot
    hold together, so the three are read as alternatives (OURS).

OURS, declared in `readings`: the order "bridegroom and bride be X and Y" on p.70 is read as groom X,
bride Y. Rasyadhipathi states the friendships but no rule sentence: "agrees" = one lord, or each names
the other a friend. Saturn's line says only "Jupiter is his enemy": the rest are read as friends. For one
shared star, Rajju and Vedhai are `undetermined`: the text treats a shared star under its own rule (p.71).
In the Rasi exception "such Jenma-Rasi" is read as the groom's sign.

NOT REGISTERED (p.77, outside the ten): female, male and "hermaphrodite" stars, the Nakshathra Gothram,
and the castes of the signs. The caste sentence on p.76 (which Porutham matters to which caste) is dropped.

SENSITIVE: the results the text ties to a bad Ganam, Rasi or Rajju, and some named pairs, speak of a
death, widowhood or the loss of children. They travel in `held` and are shown whole, only on request.
"""
import ashtakoota
import ashtakoota_rules as AR

SOURCE = {
    "text": "Kālaprakāśikā", "chapter": 13,
    "translator": "N.P. Subramania Iyer", "edition": "English translation, 1917",
    "scan": "archive.org, in.ernet.dli.2015.45999", "pdf_offset": 37, "confidence": "page_image",
}
CITE = "Kālaprakāśikā ch.13"

# star indexes, 0 = Ashwini … 26 = Revati
DEVA = {0, 4, 6, 7, 12, 14, 16, 21, 26}
MANUSHYA = {1, 3, 5, 10, 25}
RAKSHASA = {2, 8, 9, 13, 15, 17, 18, 22, 23}
GANA_MISSING = {11, 19, 20, 24}
GANA_NAME = {"deva": ("Deva", "देव"), "manushya": ("Manushya", "मनुष्य"), "rakshasa": ("Rakshasa", "राक्षस")}

YONI = {"horse": [0, 23], "elephant": [1, 26], "sheep": [7, 2], "serpent": [3, 4], "cat": [8, 6], "rat": [9, 10],
        "cow": [11, 20, 25], "buffalo": [14, 12], "tiger": [15, 13], "deer": [17, 16], "dog": [18, 5],
        "monkey": [19, 21], "lion": [22, 24]}
YONI_OF = {n: k for k, v in YONI.items() for n in v}
YONI_NAME = {"horse": ("Horse", "घोड़ा"), "elephant": ("Elephant", "हाथी"), "sheep": ("Sheep", "भेड़"), "serpent": ("Serpent", "सर्प"),
             "cat": ("Cat", "बिल्ली"), "rat": ("Rat", "चूहा"), "cow": ("Cow", "गाय"), "buffalo": ("Buffalo", "भैंस"),
             "tiger": ("Tiger", "बाघ"), "deer": ("Deer", "हिरन"), "dog": ("Dog", "कुत्ता"), "monkey": ("Monkey", "बंदर"), "lion": ("Lion", "सिंह")}
YONI_HOSTILE = [{"monkey", "sheep"}, {"deer", "elephant"}, {"horse", "buffalo"}, {"cow", "tiger"}, {"rat", "cat"},
                {"serpent", "rat"}, {"dog", "deer"}]          # + Serpent and Mongoose: no star is a Mongoose in this list

FRIENDS = {"mars": {"mercury", "venus"}, "venus": {"mars", "mercury", "jupiter", "saturn"},
           "mercury": {"moon", "mars", "jupiter", "venus", "saturn"}, "moon": {"mercury", "jupiter"}, "sun": {"jupiter"},
           "jupiter": {"sun", "moon", "mercury", "venus", "saturn"}, "saturn": {"sun", "moon", "mars", "mercury", "venus"}}

VASYA = {0: [4, 7], 1: [3, 4], 2: [5], 3: [7, 8], 4: [6], 5: [2, 11], 6: [9], 7: [5, 3], 8: [11], 9: [10, 0], 10: [0], 11: [9]}

RAJJU = {"padha": [0, 8, 9, 17, 18, 26], "ooroo": [1, 7, 10, 16, 19, 25], "nabhi": [2, 6, 11, 15, 20, 24],
         "kanta": [3, 5, 12, 14, 21, 23], "siro": [4, 13, 22]}
RAJJU_OF = {n: k for k, v in RAJJU.items() for n in v}
RAJJU_NAME = {"padha": ("Padha", "पाद"), "ooroo": ("Ooroo", "ऊरु"), "nabhi": ("Nabhi", "नाभि"), "kanta": ("Kanta", "कंठ"), "siro": ("Siro", "शिरो")}

VEDHA = [{0, 17}, {1, 16}, {2, 15}, {3, 14}, {5, 21}, {6, 20}, {7, 19}, {8, 18}, {9, 26}, {10, 25}, {11, 24}, {12, 23}, {4, 13, 22}]

COMMON = {"excellent": {3, 5, 9, 12, 15, 21, 25, 26}, "neutral": {0, 2, 4, 6, 7, 10, 11, 13, 16, 19, 20},
          "unsuitable": {1, 8, 14, 17, 18, 22, 23, 24}}
SAME_SIGN_LEFT_OUT = [{1, 2}, {22, 23}, {7, 8}]
NEXT_ALLOWED = {0, 2, 4, 9, 12, 14, 19, 23}          # the bride's star, when the groom's is the next one
RASI_6_PAIRS = {(0, 5), (8, 1), (6, 11), (10, 3), (4, 9), (2, 7)}          # (bride, groom), p.74

TARA = ["", ("Jenma", "जन्म"), ("Sampath", "संपत्"), ("Vipath", "विपत्"), ("Kshema", "क्षेम"), ("Prathyara", "प्रत्यर"),
        ("Sadhaka", "साधक"), ("Vadham", "वध"), ("Maithra", "मैत्र"), ("Parama-Maithra", "परम मैत्र")]

ORD_HI = ["", "पहला", "दूसरा", "तीसरा", "चौथा", "पाँचवाँ", "छठा", "सातवाँ", "आठवाँ", "नौवाँ", "दसवाँ", "ग्यारहवाँ", "बारहवाँ"]
ORD_HI_F = ["", "पहली", "दूसरी", "तीसरी", "चौथी", "पाँचवीं", "छठी", "सातवीं", "आठवीं", "नौवीं", "दसवीं", "ग्यारहवीं", "बारहवीं"]


def oh(n):
    """Hindi ordinal, masculine: a word up to twelve, then the number."""
    return ORD_HI[n] if n <= 12 else f"{n}वाँ"


def T(en, hi):
    return {"en": en, "hi": hi}


def _ord(n):
    return f"{n}{'th' if 10 <= n % 100 <= 20 else {1: 'st', 2: 'nd', 3: 'rd'}.get(n % 10, 'th')}"


def n_(i):
    return "{n:%d}" % (i % 27)


def s_(i):
    return "{s:%d}" % (i % 12)


def g_(k):
    return "{g:%s}" % k


# The pairs of stars named on p.70. `kind`: pair = either way round · ordered = (groom, bride), our reading.
PAIRS = (
    [("pair", a, b, "bad", False, T("The text calls this pair an unsuitable match and the union unhappy.", "ग्रंथ इस जोड़ी को अनुचित मेल और विवाह को दुखी कहता है।"))
     for a, b in ((2, 8), (8, 14), (13, 19), (16, 22), (22, 1), (23, 2))]
    + [("pair", a, b, "good", False, T("The text says this pair makes a happy match.", "ग्रंथ कहता है कि यह जोड़ी सुखी मेल बनाती है।")) for a, b in ((5, 11), (10, 16), (13, 7))]
    + [("pair", 6, 12, "good", False, T("The text says this pair makes a happy match and favours the growth of the family.", "ग्रंथ कहता है कि यह जोड़ी सुखी मेल बनाती है और परिवार की बढ़त में सहायक है।")),
       ("pair", 17, 23, "bad", True, T("The text says this pair inclines to ruin the family.", "ग्रंथ कहता है कि यह जोड़ी परिवार के नाश की ओर ले जाती है।")),
       ("pair", 11, 4, "bad", True, T("The text says this pair tends to cause death.", "ग्रंथ कहता है कि यह जोड़ी मृत्यु का कारण बन सकती है।")),
       ("pair", 12, 18, "bad", False, T("The text says this pair tends to cause loss of money.", "ग्रंथ कहता है कि यह जोड़ी धन की हानि करा सकती है।")),
       ("ordered", 3, 9, "good", False, T("The text says the couple will have many children.", "ग्रंथ कहता है कि जोड़े की बहुत संतान होगी।")),
       ("ordered", 24, 3, "good", False, T("The text says the couple will have many children.", "ग्रंथ कहता है कि जोड़े की बहुत संतान होगी।")),
       ("ordered", 0, 6, "plain", False, T("The text says the couple will have daughters.", "ग्रंथ कहता है कि जोड़े की पुत्रियाँ होंगी।")),
       ("ordered", 14, 20, "plain", False, T("The text says the couple will have daughters.", "ग्रंथ कहता है कि जोड़े की पुत्रियाँ होंगी।")),
       ("ordered", 26, 5, "bad", False, T("The text says there will be rancour between the two.", "ग्रंथ कहता है कि दोनों के बीच कटुता रहेगी।")),
       ("ordered", 17, 11, "bad", False, T("The text says there will be rancour between the two.", "ग्रंथ कहता है कि दोनों के बीच कटुता रहेगी।")),
       ("ordered", 15, 9, "bad", True, T("The text says wicked children will be born.", "ग्रंथ कहता है कि दुष्ट संतान होगी।")),
       ("ordered", 15, 21, "bad", False, T("The text says the two will become enemies.", "ग्रंथ कहता है कि दोनों शत्रु बन जाएँगे।")),
       ("ordered", 0, 21, "bad", False, T("The text says the two will live apart.", "ग्रंथ कहता है कि दोनों अलग रहेंगे।")),
       ("ordered", 25, 4, "bad", True, T("The text says widowhood must be predicted.", "ग्रंथ कहता है कि वैधव्य का फल कहना चाहिए।")),
       ("ordered", 20, 26, "good", False, T("The text says there will be enjoyment.", "ग्रंथ कहता है कि सुख-भोग रहेगा।")),
       ("ordered", 18, 24, "good", False, T("The text says there will be prosperity.", "ग्रंथ कहता है कि समृद्धि रहेगी।")),
       ("ordered", 19, 25, "good", False, T("The text says there will be mutual affection.", "ग्रंथ कहता है कि आपसी स्नेह रहेगा।")),
       ("ordered", 1, 7, "good", False, T("The text says the two will live in affluence.", "ग्रंथ कहता है कि दोनों संपन्नता में रहेंगे।"))]
)
HAPPY_7TH = {(5, 11), (10, 16), (13, 7), (6, 12)}          # (bride, groom): the footnote's exception to Dhinam's 7th star

WHEN_AGREES = {           # p.76, "Agreement in respect of Dhinam, Ganam etc."
    "dinam": T("good luck", "सौभाग्य"), "ganam": T("wealth", "धन"), "mahendram": T("attachment", "लगाव"),
    "stree_deergham": T("welfare", "कल्याण"), "yoni": T("many children", "बहुत संतान"), "rasi": T("growth of the family", "परिवार की बढ़त"),
    "rasi_lord": T("prosperity in grain", "अन्न की समृद्धि"), "vasyam": T("growth of the line", "वंश की बढ़त"),
    "rajju": T("a happy married life, free of widowhood", "सुखी वैवाहिक जीवन, वैधव्य से मुक्त"), "vedhai": T("many children", "बहुत संतान"),
}
NAMES = {"dinam": T("Dinam", "दिन"), "ganam": T("Ganam", "गण"), "mahendram": T("Mahendram", "महेंद्र"),
         "stree_deergham": T("Stree-Deergham", "स्त्री-दीर्घ"), "yoni": T("Yoni", "योनि"), "rasi": T("Raashi", "राशि"),
         "rasi_lord": T("Raashi lord", "राशि स्वामी"), "vasyam": T("Vashyam", "वश्य"), "rajju": T("Rajju", "रज्जु"), "vedhai": T("Vedhai", "वेध")}
ORDER = ["dinam", "ganam", "mahendram", "stree_deergham", "yoni", "rasi", "rasi_lord", "vasyam", "rajju", "vedhai"]
CHIEF = ["dinam", "ganam", "yoni", "rasi", "rajju"]          # p.76; Dhinam and Rajju "first in importance"

GIST = {
    "dinam": T("Count the stars from the bride's star to the groom's, both included. Each count in a round of nine has a name. "
               "The groom's star should be the 2nd, 4th, 6th or 8th. The 3rd, 5th and 7th show disagreement. "
               "In the second round only one quarter of each of those three stars is to be avoided. The third round has no evil. "
               "The 27th star is to be avoided, and so is the 22nd counted from either star.",
               "वधू के नक्षत्र से वर के नक्षत्र तक गिनें, दोनों को मिलाकर। नौ के हर चक्र में हर गिनती का एक नाम है। "
               "वर का नक्षत्र दूसरा, चौथा, छठा या आठवाँ होना चाहिए। तीसरा, पाँचवाँ और सातवाँ असहमति दिखाते हैं। "
               "दूसरे चक्र में इन तीन नक्षत्रों का केवल एक-एक चरण टालना है। तीसरे चक्र में कोई दोष नहीं। "
               "सत्ताईसवाँ नक्षत्र टालना है, और किसी भी नक्षत्र से गिना बाईसवाँ भी।"),
    "ganam": T("Each star belongs to the Deva, Manushya or Rakshasa class. The same class is excellent. Deva with Manushya is middling.",
               "हर नक्षत्र देव, मनुष्य या राक्षस गण का है। एक ही गण उत्तम है। देव के साथ मनुष्य मध्यम है।"),
    "mahendram": T("The groom's star should be the 4th, 7th, 10th, 13th, 16th, 19th, 22nd or 25th from the bride's. The text says this promotes well-being and long life.",
                   "वर का नक्षत्र वधू के नक्षत्र से चौथा, सातवाँ, दसवाँ, तेरहवाँ, सोलहवाँ, उन्नीसवाँ, बाईसवाँ या पच्चीसवाँ होना चाहिए। ग्रंथ कहता है कि इससे कल्याण और लंबी आयु बढ़ती है।"),
    "stree_deergham": T("The groom's star should be beyond the 13th from the bride's. The text adds that some writers hold beyond the 7th to be enough.",
                        "वर का नक्षत्र वधू के नक्षत्र से तेरहवें के आगे होना चाहिए। ग्रंथ यह भी कहता है कि कुछ लेखक सातवें के आगे को काफ़ी मानते हैं।"),
    "yoni": T("Each star is given an animal. The same animal shows suitability. Different animals are neutral. Hostile animals should be avoided.",
              "हर नक्षत्र को एक पशु दिया गया है। एक ही पशु मेल दिखाता है। अलग पशु सामान्य हैं। शत्रु पशु टालने चाहिए।"),
    "rasi": T("The groom's Moon sign is counted from the bride's. The text gives a result for each distance. "
              "It counts the 2nd to the 6th as bad and the 7th to the 12th as good.",
              "वर की चंद्र राशि वधू की चंद्र राशि से गिनी जाती है। ग्रंथ हर दूरी का एक फल देता है। "
              "वह दूसरी से छठी तक को अशुभ और सातवीं से बारहवीं तक को शुभ गिनता है।"),
    "rasi_lord": T("The text lists the friends of the lord of each Moon sign. It states no rule sentence under this head.",
                   "ग्रंथ हर चंद्र राशि के स्वामी के मित्र गिनाता है। इस शीर्षक के नीचे वह कोई नियम-वाक्य नहीं देता।"),
    "vasyam": T("Each sign has one or two signs that are concordant to it. The groom's Moon sign should be concordant to the bride's, or the bride's to the groom's.",
                "हर राशि की एक या दो वश्य राशियाँ हैं। वर की चंद्र राशि वधू की राशि की वश्य हो, या वधू की राशि वर की राशि की।"),
    "rajju": T("The 27 stars fall in five groups: Padha, Ooroo, Nabhi, Kanta and Siro. The two stars should not be in the same group.",
               "27 नक्षत्र पाँच समूहों में हैं: पाद, ऊरु, नाभि, कंठ और शिरो। दोनों नक्षत्र एक ही समूह में नहीं होने चाहिए।"),
    "vedhai": T("The text pairs the stars into sets that repel each other. There should be no marriage when the two stars are in the same set.",
                "ग्रंथ नक्षत्रों को ऐसे जोड़ों में रखता है जो एक दूसरे को काटते हैं। दोनों नक्षत्र एक ही जोड़े में हों तो विवाह नहीं होना चाहिए।"),
}
HELD = {          # the results the text states, shown whole and only on request
    "ganam": T("The text says Deva with Rakshasa is very bad and Manushya with Rakshasa is fatal. A Manushya groom with a Rakshasa bride is harmful to both.",
               "ग्रंथ कहता है कि देव के साथ राक्षस बहुत बुरा है और मनुष्य के साथ राक्षस घातक है। मनुष्य वर और राक्षस वधू दोनों के लिए हानिकर है।"),
    "rasi": T("The text says this of the groom's sign counted from the bride's. The 2nd is fatal, and the 12th tends to prolong life. "
              "The 3rd brings misery, and the 11th a happy life. The 4th brings poverty, and the 10th riches. "
              "The 5th brings widowhood, and the 9th freedom from it. The 6th brings loss of children, and the 8th the birth of children. "
              "The 7th gives a long and happy life.",
              "ग्रंथ वधू की राशि से गिनी वर की राशि के बारे में यह कहता है। दूसरी घातक है, और बारहवीं आयु बढ़ाती है। "
              "तीसरी दुख लाती है, और ग्यारहवीं सुखी जीवन। चौथी गरीबी लाती है, और दसवीं धन। "
              "पाँचवीं वैधव्य लाती है, और नौवीं उससे मुक्ति। छठी संतान की हानि लाती है, और आठवीं संतान का जन्म। "
              "सातवीं लंबा और सुखी जीवन देती है।"),
    "rajju": T("The text says this of two stars in one group. Padha brings travel in foreign lands, and Ooroo loss of property. "
               "Nabhi shows loss of children. Kanta signifies the death of the woman, and Siro the death of the man.",
               "ग्रंथ एक ही समूह के दो नक्षत्रों के बारे में यह कहता है। पाद विदेश की यात्रा लाता है, और ऊरु संपत्ति की हानि। "
               "नाभि संतान की हानि दिखाता है। कंठ स्त्री की मृत्यु बताता है, और शिरो पुरुष की मृत्यु।"),
}
PAGES = {"dinam": "69", "ganam": "72", "mahendram": "72", "stree_deergham": "72", "yoni": "73", "rasi": "73-74",
         "rasi_lord": "74-75", "vasyam": "75", "rajju": "75", "vedhai": "76"}


def _gana(n):
    return "deva" if n in DEVA else "manushya" if n in MANUSHYA else "rakshasa" if n in RAKSHASA else None


def _item(key, status, why, flags=(), extra=None):
    out = {"key": key, "name": NAMES[key], "status": status, "page": PAGES[key], "citation": f"{CITE}, p.{PAGES[key]}",
           "gist": GIST[key], "held": HELD.get(key), "why": why, "flags": list(flags),
           "when_agrees": WHEN_AGREES[key], "chief": key in CHIEF}
    out.update(extra or {})
    return out


def dinam(b, g):
    bn, gn = b["nakshatra"], g["nakshatra"]
    c = (gn - bn) % 27 + 1
    r, p = (c - 1) % 9 + 1, (c - 1) // 9 + 1
    tn = TARA[r]
    base = T(f"The groom's star, {n_(gn)}, is the {_ord(c)} from the bride's star, {n_(bn)}.", f"वर का नक्षत्र {n_(gn)} वधू के नक्षत्र {n_(bn)} से {oh(c)} है।")
    named = T(f"In its round of nine it is the {_ord(r)}, named {tn[0]}.", f"नौ के अपने चक्र में यह {oh(r)} है, नाम {tn[1]}।")

    def why(en, hi, with_name=True):
        parts = [base] + ([named] if with_name else []) + [T(en, hi)]
        return T(" ".join(x["en"] for x in parts), " ".join(x["hi"] for x in parts))

    extra = {"count": c, "round": p, "place": r, "tara": T(*tn)}
    if c == 1:
        kind = next(k for k, v in COMMON.items() if bn in v)
        st = {"excellent": "agrees", "neutral": "middling", "unsuitable": "not"}[kind]
        word = {"excellent": T("excellent", "उत्तम"), "neutral": T("neutral", "सामान्य"), "unsuitable": T("unsuitable", "अनुचित")}[kind]
        return _item("dinam", st, T(f"Both have one star, {n_(bn)}. The text has its own rule for a shared star and calls this one {word['en']}.",
                                    f"दोनों का एक ही नक्षत्र {n_(bn)} है। साझा नक्षत्र के लिए ग्रंथ का अपना नियम है और वह इसे {word['hi']} कहता है।"),
                     extra={**extra, "common": kind, "page": "71", "citation": f"{CITE}, p.71"})
    if c == 22:
        return _item("dinam", "not", why("The text says the 22nd star from either one is to be avoided.", "ग्रंथ कहता है कि किसी एक से बाईसवाँ नक्षत्र टालना है।", False), extra=extra)
    if c == 27:
        same = b["sign"] == g["sign"]
        return _item("dinam", "not", why("The text says the groom's star should not be the 27th. "
                                         + ("Both Moons are in one sign, and the text says the bad effect is then less." if same else "The two Moons are in different signs, and the text calls the effect bad."),
                                         "ग्रंथ कहता है कि वर का नक्षत्र सत्ताईसवाँ नहीं होना चाहिए। "
                                         + ("दोनों चंद्र एक ही राशि में हैं, और ग्रंथ कहता है कि तब बुरा प्रभाव कम होता है।" if same else "दोनों चंद्र अलग राशियों में हैं, और ग्रंथ इस प्रभाव को बुरा कहता है।"), False), extra=extra)
    if r in (2, 4, 6, 8):
        return _item("dinam", "agrees", why("The text counts this place as good.", "ग्रंथ इस स्थान को शुभ गिनता है।"), extra=extra)
    if r in (3, 5, 7):
        if p == 1:
            return _item("dinam", "not", why("The text says this place shows disagreement.", "ग्रंथ कहता है कि यह स्थान असहमति दिखाता है।"), extra=extra)
        if p == 2:
            bad = {3: 1, 5: 4, 7: 3}[r]
            if g["pada"] == bad:
                return _item("dinam", "not", why(f"In the second round the text avoids quarter {bad} of this star, and the groom's Moon is in it.",
                                                 f"दूसरे चक्र में ग्रंथ इस नक्षत्र का चरण {bad} टालता है, और वर का चंद्र उसी में है।"), extra=extra)
            return _item("dinam", "agrees", why(f"In the second round the text avoids only quarter {bad} of this star. The groom's Moon is in quarter {g['pada']}, which it calls good.",
                                                f"दूसरे चक्र में ग्रंथ इस नक्षत्र का केवल चरण {bad} टालता है। वर का चंद्र चरण {g['pada']} में है, जिसे वह शुभ कहता है।"), extra=extra)
        return _item("dinam", "middling", why("It is in the third round, and the text says the stars of that round produce no evil.", "यह तीसरे चक्र में है, और ग्रंथ कहता है कि उस चक्र के नक्षत्र कोई दोष नहीं देते।"), extra=extra)
    return _item("dinam", "undetermined", why("The sentence that lists the good places has the 2nd, 4th, 6th and 8th only. The text states no result for this place.",
                                              "शुभ स्थान गिनाने वाले वाक्य में केवल दूसरा, चौथा, छठा और आठवाँ है। इस स्थान का कोई फल ग्रंथ नहीं कहता।"), extra=extra)


def ganam(b, g):
    gb, gg = _gana(b["nakshatra"]), _gana(g["nakshatra"])
    extra = {"bride": T(*GANA_NAME[gb]) if gb else None, "groom": T(*GANA_NAME[gg]) if gg else None}
    if not gb or not gg:
        miss = [x["nakshatra"] for x, k in ((b, gb), (g, gg)) if not k]
        ms = " and ".join(n_(i) for i in miss)
        mh = " और ".join(n_(i) for i in miss)
        return _item("ganam", "undetermined", T(f"The printed lists give no class to {ms}.", f"छपी सूचियाँ {mh} को कोई गण नहीं देतीं।"),
                     flags=[T("The printed lists hold 23 of the 27 stars. Four stars are in no list, and their class is not taken from another text.",
                              "छपी सूचियों में 27 में से 23 नक्षत्र हैं। चार नक्षत्र किसी सूची में नहीं हैं, और उनका गण किसी दूसरे ग्रंथ से नहीं लिया गया।")], extra=extra)
    fact = T(f"The bride's star is {GANA_NAME[gb][0]} and the groom's is {GANA_NAME[gg][0]}.", f"वधू का नक्षत्र {GANA_NAME[gb][1]} गण का है और वर का {GANA_NAME[gg][1]} गण का।")
    if gb == gg:
        fact = T(f"Both stars are {GANA_NAME[gb][0]}.", f"दोनों नक्षत्र {GANA_NAME[gb][1]} गण के हैं।")
        st, tail = "agrees", T("The text calls the same class excellent.", "ग्रंथ एक ही गण को उत्तम कहता है।")
    elif {gb, gg} == {"deva", "manushya"}:
        st, tail = "middling", T("The text calls this pair of classes middling.", "ग्रंथ गणों की इस जोड़ी को मध्यम कहता है।")
    else:
        st, tail = "not", T("The text counts this pair of classes as bad.", "ग्रंथ गणों की इस जोड़ी को अशुभ गिनता है।")
    return _item("ganam", st, T(f"{fact['en']} {tail['en']}", f"{fact['hi']} {tail['hi']}"), extra=extra)


def mahendram(b, g):
    c = (g["nakshatra"] - b["nakshatra"]) % 27 + 1
    ok = c in (4, 7, 10, 13, 16, 19, 22, 25)
    return _item("mahendram", "agrees" if ok else "not",
                 T(f"The groom's star is the {_ord(c)} from the bride's. " + ("That count is in the text's list." if ok else "That count is not in the text's list."),
                   f"वर का नक्षत्र वधू के नक्षत्र से {oh(c)} है। " + ("यह गिनती ग्रंथ की सूची में है।" if ok else "यह गिनती ग्रंथ की सूची में नहीं है।")), extra={"count": c})


def stree_deergham(b, g):
    c = (g["nakshatra"] - b["nakshatra"]) % 27 + 1
    en = f"The groom's star is the {_ord(c)} from the bride's. "
    hi = f"वर का नक्षत्र वधू के नक्षत्र से {oh(c)} है। "
    if c > 13:
        return _item("stree_deergham", "agrees", T(en + "It is beyond the 13th.", hi + "यह तेरहवें के आगे है।"), extra={"count": c})
    if c > 7:
        return _item("stree_deergham", "not", T(en + "It is not beyond the 13th. It is beyond the 7th, which the text says some writers accept.",
                                                hi + "यह तेरहवें के आगे नहीं है। यह सातवें के आगे है, जिसे ग्रंथ के अनुसार कुछ लेखक मानते हैं।"), extra={"count": c, "some_writers": True})
    return _item("stree_deergham", "not", T(en + "It is not beyond the 13th, nor beyond the 7th.", hi + "यह न तेरहवें के आगे है, न सातवें के।"), extra={"count": c})


def yoni(b, g):
    yb, yg = YONI_OF[b["nakshatra"]], YONI_OF[g["nakshatra"]]
    fact = T(f"The bride's star has the {YONI_NAME[yb][0]} and the groom's the {YONI_NAME[yg][0]}.", f"वधू के नक्षत्र का पशु {YONI_NAME[yb][1]} है और वर के नक्षत्र का {YONI_NAME[yg][1]}।")
    if yb == yg:
        st, tail = "agrees", T("The same animal shows suitability.", "एक ही पशु मेल दिखाता है।")
    elif {yb, yg} in YONI_HOSTILE:
        st, tail = "not", T("The text names these two as hostile.", "ग्रंथ इन दोनों को शत्रु कहता है।")
    else:
        st, tail = "middling", T("The text calls different animals neutral.", "ग्रंथ अलग पशुओं को सामान्य कहता है।")
    return _item("yoni", st, T(f"{fact['en']} {tail['en']}", f"{fact['hi']} {tail['hi']}"),
                 flags=[T("The text names Serpent and Mongoose as hostile, but its list gives no star to the Mongoose.", "ग्रंथ सर्प और नेवले को शत्रु कहता है, पर उसकी सूची नेवले को कोई नक्षत्र नहीं देती।")]
                 if "serpent" in (yb, yg) else [],
                 extra={"bride": T(*YONI_NAME[yb]), "groom": T(*YONI_NAME[yg])})


def rasi(b, g):
    n = (g["sign"] - b["sign"]) % 12 + 1
    fact = T(f"The groom's Moon sign, {s_(g['sign'])}, is the {_ord(n)} from the bride's, {s_(b['sign'])}.", f"वर की चंद्र राशि {s_(g['sign'])} वधू की राशि {s_(b['sign'])} से {ORD_HI_F[n]} है।")
    if n == 1:
        st, tail = "undetermined", T("Under this head the text states no result for one shared sign.", "इस शीर्षक के नीचे ग्रंथ एक ही साझा राशि का कोई फल नहीं कहता।")
    elif n >= 7:
        st, tail = "agrees", T("The text counts this distance as good.", "ग्रंथ इस दूरी को शुभ गिनता है।")
    else:
        st, tail = "not", T("The text counts this distance as bad.", "ग्रंथ इस दूरी को अशुभ गिनता है।")
    return _item("rasi", st, T(f"{fact['en']} {tail['en']}", f"{fact['hi']} {tail['hi']}"), extra={"distance": n})


def lords_friendly(a, b):
    """OURS: one lord, or each names the other a friend in the lists of pp.74-75."""
    return a == b or (b in FRIENDS[a] and a in FRIENDS[b])


def rasi_lord(b, g):
    lb, lg = b["sign_lord"], g["sign_lord"]
    extra = {"bride_lord": lb, "groom_lord": lg}
    if lb == lg:
        return _item("rasi_lord", "agrees", T(f"{g_(lb)} rules both Moon signs.", f"{g_(lb)} दोनों चंद्र राशियों का स्वामी है।"), extra=extra)
    f1, f2 = lg in FRIENDS[lb], lb in FRIENDS[lg]
    fact = T(f"The bride's sign lord is {g_(lb)} and the groom's is {g_(lg)}.", f"वधू की राशि का स्वामी {g_(lb)} है और वर की राशि का {g_(lg)}।")
    if f1 and f2:
        st, tail = "agrees", T("Each is in the other's list of friends.", "दोनों एक दूसरे की मित्र सूची में हैं।")
    elif f1 or f2:
        a, z = (lb, lg) if f1 else (lg, lb)
        st, tail = "undetermined", T(f"{g_(z)} is in the list of {g_(a)}, but {g_(a)} is not in the list of {g_(z)}. The text states no rule for this.",
                                     f"{g_(z)}, {g_(a)} की सूची में है, पर {g_(a)}, {g_(z)} की सूची में नहीं। इसके लिए ग्रंथ कोई नियम नहीं कहता।")
    else:
        st, tail = "not", T("Neither is in the other's list of friends.", "कोई भी दूसरे की मित्र सूची में नहीं है।")
    return _item("rasi_lord", st, T(f"{fact['en']} {tail['en']}", f"{fact['hi']} {tail['hi']}"), extra=extra)


def vasyam(b, g):
    bs, gs = b["sign"], g["sign"]
    g_to_b, b_to_g = gs in VASYA[bs], bs in VASYA[gs]
    if g_to_b:
        return _item("vasyam", "agrees", T(f"The groom's sign, {s_(gs)}, is concordant to the bride's, {s_(bs)}.", f"वर की राशि {s_(gs)} वधू की राशि {s_(bs)} की वश्य है।"))
    if b_to_g:
        return _item("vasyam", "agrees", T(f"The bride's sign, {s_(bs)}, is concordant to the groom's, {s_(gs)}.", f"वधू की राशि {s_(bs)} वर की राशि {s_(gs)} की वश्य है।"))
    return _item("vasyam", "not", T(f"Neither {s_(bs)} nor {s_(gs)} is in the other's list of concordant signs.", f"{s_(bs)} और {s_(gs)} में से कोई दूसरे की वश्य सूची में नहीं है।"))


SHARED = T("Both have one star. The text treats a shared star under its own rule, so nothing is stated here.", "दोनों का एक ही नक्षत्र है। साझा नक्षत्र को ग्रंथ अपने अलग नियम में लेता है, इसलिए यहाँ कुछ नहीं कहा गया।")


def rajju(b, g):
    rb, rg = RAJJU_OF[b["nakshatra"]], RAJJU_OF[g["nakshatra"]]
    extra = {"bride": T(*RAJJU_NAME[rb]), "groom": T(*RAJJU_NAME[rg])}
    if b["nakshatra"] == g["nakshatra"]:
        return _item("rajju", "undetermined", SHARED, extra=extra)
    if rb == rg:
        return _item("rajju", "not", T(f"Both stars are in the {RAJJU_NAME[rb][0]} group.", f"दोनों नक्षत्र {RAJJU_NAME[rb][1]} समूह में हैं।"), extra={**extra, "same_group": rb})
    return _item("rajju", "agrees", T(f"The bride's star is in the {RAJJU_NAME[rb][0]} group and the groom's in the {RAJJU_NAME[rg][0]} group.",
                                      f"वधू का नक्षत्र {RAJJU_NAME[rb][1]} समूह में है और वर का {RAJJU_NAME[rg][1]} समूह में।"), extra=extra)


def vedhai(b, g):
    bn, gn = b["nakshatra"], g["nakshatra"]
    if bn == gn:
        return _item("vedhai", "undetermined", SHARED)
    if any(bn in v and gn in v for v in VEDHA):
        return _item("vedhai", "not", T(f"{n_(bn)} and {n_(gn)} are in one set.", f"{n_(bn)} और {n_(gn)} एक ही जोड़े में हैं।"))
    return _item("vedhai", "agrees", T(f"{n_(bn)} and {n_(gn)} are not in one set.", f"{n_(bn)} और {n_(gn)} एक ही जोड़े में नहीं हैं।"))


FNS = {"dinam": dinam, "ganam": ganam, "mahendram": mahendram, "stree_deergham": stree_deergham, "yoni": yoni,
       "rasi": rasi, "rasi_lord": rasi_lord, "vasyam": vasyam, "rajju": rajju, "vedhai": vedhai}


def _x(applies_to, page, condition, status, why):
    return {"applies_to": applies_to, "page": page, "citation": f"{CITE}, p.{page}", "condition": condition, "status": status, "why": why}


def exceptions(b, g, P):
    """Each exception the text states for a Porutham that is `not`. Listed with met / not_met: it never changes a status."""
    out = []
    bn, gn, bs, gs = b["nakshatra"], g["nakshatra"], b["sign"], g["sign"]
    c = (gn - bn) % 27 + 1
    if P["dinam"]["status"] == "not" and c == 7:
        met = (bn, gn) in HAPPY_7TH
        out.append(_x(["dinam"], "70", T("The footnote excepts four named pairs of stars in which the groom's star is the 7th.",
                                         "पाद-टिप्पणी नक्षत्रों की चार नामित जोड़ियों को छूट देती है जिनमें वर का नक्षत्र सातवाँ है।"),
                      "met" if met else "not_met", T(f"The pair here is {n_(bn)} and {n_(gn)}.", f"यहाँ जोड़ी {n_(bn)} और {n_(gn)} की है।")))
    if P["ganam"]["status"] == "not":
        back = (bn - gn) % 27 + 1
        out.append(_x(["ganam"], "72", T("The bad effect of a Rakshasa star is less when the bride's star is beyond the 14th from the groom's.",
                                         "राक्षस गण का बुरा प्रभाव तब कम होता है जब वधू का नक्षत्र वर के नक्षत्र से चौदहवें के आगे हो।"),
                      "met" if back > 14 else "not_met", T(f"The bride's star is the {_ord(back)} from the groom's.", f"वधू का नक्षत्र वर के नक्षत्र से {oh(back)} है।")))
    n = (gs - bs) % 12 + 1
    if n == 2:
        even = gs % 2 == 1
        out.append(_x(["rasi"], "74", T("When the groom's sign is the 2nd from the bride's, the effect is good if that sign is even, and harmful if it is odd.",
                                        "जब वर की राशि वधू की राशि से दूसरी हो, तब वह राशि सम हो तो फल शुभ है, और विषम हो तो हानिकर।"),
                      "met" if even else "not_met", T(f"The groom's sign, {s_(gs)}, is an {'even' if even else 'odd'} sign.", f"वर की राशि {s_(gs)} {'सम' if even else 'विषम'} राशि है।")))
    if n == 6:
        met = (bs, gs) in RASI_6_PAIRS
        out.append(_x(["rasi"], "74", T("When the groom's sign is the 6th from the bride's, six named pairs of signs are still called fortunate.",
                                        "जब वर की राशि वधू की राशि से छठी हो, तब भी राशियों की छह नामित जोड़ियाँ शुभ कही गई हैं।"),
                      "met" if met else "not_met", T(f"The pair here is {s_(bs)} and {s_(gs)}.", f"यहाँ जोड़ी {s_(bs)} और {s_(gs)} की है।")))
    bad4 = [k for k in ("rajju", "vedhai", "ganam", "rasi") if P[k]["status"] == "not"]
    if bad4:
        lb, lg = b["sign_lord"], g["sign_lord"]
        cond = T("For Rajju, Vedhai, Ganam and Raashi the text says the bad effects need not be considered in three cases.", "रज्जु, वेध, गण और राशि के लिए ग्रंथ कहता है कि तीन स्थितियों में बुरे प्रभाव गिनने की ज़रूरत नहीं।")
        out.append(_x(bad4, "76", T(cond["en"] + " Case 1: one planet rules both Moon signs.", cond["hi"] + " स्थिति 1: एक ही ग्रह दोनों चंद्र राशियों का स्वामी हो।"),
                      "met" if lb == lg else "not_met", T(f"The lords are {g_(lb)} and {g_(lg)}.", f"स्वामी {g_(lb)} और {g_(lg)} हैं।")))
        out.append(_x(bad4, "76", T("Case 2: the two lords are friendly planets.", "स्थिति 2: दोनों स्वामी मित्र ग्रह हों।"),
                      "met" if lb != lg and lords_friendly(lb, lg) else "not_met",
                      T(f"The lords are {g_(lb)} and {g_(lg)}.", f"स्वामी {g_(lb)} और {g_(lg)} हैं।")))
        out.append(_x(bad4, "76", T("Case 3: the two Moon signs are opposite each other.", "स्थिति 3: दोनों चंद्र राशियाँ एक दूसरे के सामने हों।"),
                      "met" if n == 7 else "not_met", T(f"The signs are {s_(bs)} and {s_(gs)}.", f"राशियाँ {s_(bs)} और {s_(gs)} हैं।")))
    return out


def star_rules(b, g):
    """The chapter's other rules on the two stars (pp.70-72): named pairs, one shared star, two stars in one sign."""
    out = []
    bn, gn, bs, gs = b["nakshatra"], g["nakshatra"], b["sign"], g["sign"]
    for kind, a, z, tone, sensitive, says in PAIRS:
        hit = ({a, z} == {bn, gn} and bn != gn) if kind == "pair" else (a == gn and z == bn)
        if hit:
            out.append({"key": "named_pair", "page": "70", "citation": f"{CITE}, p.70", "tone": tone, "sensitive": sensitive, "says": says,
                        "why": T(f"The text names {n_(a)} with {n_(z)}" + ("." if kind == "pair" else ", in the order groom and bride."),
                                 f"ग्रंथ {n_(a)} और {n_(z)} का नाम लेता है" + ("।" if kind == "pair" else ", वर और वधू के क्रम में।"))})
    if bn == gn:
        if (bn * 4) // 9 != (bn * 4 + 3) // 9:            # its four quarters cross a sign boundary
            first = 9 - (bn * 4) % 9            # quarters of this star in its first sign
            fact = T(f"{n_(bn)} lies in two signs. The bride's Moon is in quarter {b['pada']} and the groom's in quarter {g['pada']}.",
                     f"{n_(bn)} दो राशियों में पड़ता है। वधू का चंद्र चरण {b['pada']} में है और वर का चरण {g['pada']} में।")
            s1 = "met" if g["pada"] < b["pada"] else "not_met"
            out.append({"key": "shared_two_signs_a", "page": "71", "citation": f"{CITE}, p.71", "tone": "plain", "sensitive": False, "status": s1,
                        "says": T("The text says the groom's quarter should be the earlier one, or the couple comes to harm.", "ग्रंथ कहता है कि वर का चरण पहले वाला होना चाहिए, नहीं तो जोड़े को हानि होती है।"),
                        "why": fact})
            if first == 2:
                s2 = "met" if g["pada"] <= 2 else "not_met"
            elif first == 1:
                s2 = "met" if b["pada"] == 1 and g["pada"] > 1 else "not_met"
            else:
                s2 = "undetermined"
            out.append({"key": "shared_two_signs_b", "page": "71-72", "citation": f"{CITE}, pp.71-72", "tone": "plain", "sensitive": False, "status": s2,
                        "says": T("The text also says this. With one quarter in the first sign, that quarter should be the bride's. With two quarters in each sign, the first sign should be the groom's.",
                                  "ग्रंथ यह भी कहता है। पहली राशि में एक चरण हो, तो वह चरण वधू का होना चाहिए। हर राशि में दो चरण हों, तो पहली राशि वर की होनी चाहिए।"),
                        "why": T(f"{n_(bn)} has {first} of its quarters in its first sign.", f"{n_(bn)} के {first} चरण उसकी पहली राशि में हैं।"),
                        "flag": T("These two statements of the book do not agree for every star. Both are shown and neither is resolved.", "पुस्तक के ये दो कथन हर नक्षत्र के लिए आपस में नहीं मिलते। दोनों दिखाए गए हैं और किसी एक को नहीं चुना गया।")})
    elif bs == gs:
        if {bn, gn} in SAME_SIGN_LEFT_OUT:
            st, tail = "left_out", T("The text leaves this pair of stars out of the rule.", "ग्रंथ नक्षत्रों की इस जोड़ी को नियम से बाहर रखता है।")
        elif gn == (bn + 1) % 27 and bn in NEXT_ALLOWED:
            st, tail = "met", T("The groom's star is the next after the bride's, and the text allows that for her star.", "वर का नक्षत्र वधू के नक्षत्र के ठीक बाद है, और उसके नक्षत्र के लिए ग्रंथ इसकी छूट देता है।")
        elif gn < bn:
            st, tail = "met", T("The groom's star comes before the bride's.", "वर का नक्षत्र वधू के नक्षत्र से पहले आता है।")
        else:
            st, tail = "not_met", T("The groom's star comes after the bride's.", "वर का नक्षत्र वधू के नक्षत्र के बाद आता है।")
        out.append({"key": "same_sign", "page": "71", "citation": f"{CITE}, p.71", "tone": "plain", "sensitive": False, "status": st,
                    "says": T("When the two stars are in one sign, the text says the groom's star must come before the bride's, or it is inauspicious.",
                              "जब दोनों नक्षत्र एक ही राशि में हों, तब ग्रंथ कहता है कि वर का नक्षत्र वधू के नक्षत्र से पहले होना चाहिए, नहीं तो अशुभ है।"),
                    "why": T(f"Both Moons are in {s_(bs)}. The stars are {n_(bn)} and {n_(gn)}. {tail['en']}", f"दोनों चंद्र {s_(bs)} में हैं। नक्षत्र {n_(bn)} और {n_(gn)} हैं। {tail['hi']}")})
    return out


READINGS = T(
    "Ours: the statuses and the count. Two lords agree when one planet rules both signs or each is in the other's list of friends. "
    "The line on Shani names only Guru as its enemy, and the rest are read as friends. "
    "Where page 70 names two stars for the groom and the bride, the first is read as the groom's. "
    "The three cases of the exception on page 76 are read as alternatives.",
    "हमारा: स्थितियाँ और गिनती। दो स्वामी तब सहमत माने गए जब एक ही ग्रह दोनों राशियों का स्वामी हो या दोनों एक दूसरे की मित्र सूची में हों। "
    "शनि की पंक्ति केवल गुरु को उसका शत्रु कहती है, और बाकी मित्र पढ़े गए हैं। "
    "जहाँ पृष्ठ 70 वर और वधू के लिए दो नक्षत्र कहता है, वहाँ पहला वर का पढ़ा गया है। "
    "पृष्ठ 76 के अपवाद की तीन स्थितियाँ विकल्प के रूप में पढ़ी गई हैं।")
NOT_REGISTERED = T(
    "Not carried from this chapter: the male and female stars, the Gotra of the stars and the castes of the signs. "
    "The sentence that ties each Porutham to a caste is dropped.",
    "इस अध्याय से नहीं लिया गया: पुरुष और स्त्री नक्षत्र, नक्षत्रों का गोत्र और राशियों के वर्ण। "
    "हर पोरुत्तम को एक वर्ण से जोड़ने वाला वाक्य छोड़ दिया गया है।")
FIVE_RULE = T("The text says the two horoscopes must agree in at least five of the ten. If they do not, it says one must be guided by omens.",
              "ग्रंथ कहता है कि दोनों कुंडलियाँ दस में से कम से कम पाँच में सहमत होनी चाहिए। ऐसा न हो, तो वह शकुन से निर्णय लेने को कहता है।")
CHIEF_RULE = T("The text calls Dinam, Ganam, Yoni, Raashi and Rajju the five chief ones. It puts Dinam and Rajju first.",
               "ग्रंथ दिन, गण, योनि, राशि और रज्जु को पाँच मुख्य कहता है। वह दिन और रज्जु को सबसे पहले रखता है।")
NO_POINTS = T("This text gives no points. It counts how many of the ten agree.", "यह ग्रंथ कोई अंक नहीं देता। वह गिनता है कि दस में से कितने सहमत हैं।")


def match(bride_moon, groom_moon):
    """The ten Poruthams for two sidereal Moon longitudes. No points and no percentage: a status for each."""
    b, g = ashtakoota.moon_facts(bride_moon), ashtakoota.moon_facts(groom_moon)
    P = {k: FNS[k](b, g) for k in ORDER}
    tally = {s: [k for k in ORDER if P[k]["status"] == s] for s in ("agrees", "middling", "not", "undetermined")}
    return {
        "method": "porutham", "source": SOURCE, "nakshatras": AR.NAKSHATRA,
        "bride": b, "groom": g,
        "poruthams": [P[k] for k in ORDER],
        "agree_count": len(tally["agrees"]), "of": 10, "tally": tally,
        "five_rule": {**FIVE_RULE, "page": "76", "met": len(tally["agrees"]) >= 5},
        "chief_rule": {**CHIEF_RULE, "page": "76"},
        "no_points": NO_POINTS,
        "exceptions": exceptions(b, g, P),
        "star_rules": star_rules(b, g),
        "readings": READINGS, "not_registered": NOT_REGISTERED,
    }
