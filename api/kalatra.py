"""
The 7th-house chapters of Phaladīpikā (Adh.10) and Jātaka Pārijāta (Adh.14) run against a chart.
The verses, their pages and what is left out are in kalatra_rules.py: read its docstring first.

evaluate() returns four lists, never a score and never a net verdict:
  * `verses`  : each registered verse this chart meets, with the clause(s) that fired and why;
  * `timing`  : the verses that say when a marriage may come (Dasha lords, signs a planet must cross);
  * `partner` : the verses that name the partner's Moon sign, as the signs this chart points to.
                The page compares them with the OTHER person's Moon. Nothing here sees a second chart;
  * `mangal`  : Jātaka Pārijāta 14.34-36, the text's own Mars rule for joining two charts.

A clause's `who` is "man" or "woman" when the verse itself separates the two charts, else None.
Graha names travel as {g:key} and signs as {s:index}: the page fills them in the reader's name style.
"""
from __future__ import annotations

import ashtakavarga
import kalatra_rules as R
from bhava_effects import Chart, _ord
from dhana_bhava import DUSTHANA, KENDRA, RASI_LORD, TRIKONA

EXALT = {"sun": 0, "moon": 1, "mars": 9, "mercury": 5, "jupiter": 3, "venus": 11, "saturn": 6}
BEN_LORDS = {"mercury", "jupiter", "venus", "moon"}
NAK_LORDS = ["ketu", "venus", "sun", "moon", "mars", "rahu", "jupiter", "saturn", "mercury"]
SEVEN = ("sun", "moon", "mars", "mercury", "jupiter", "venus", "saturn")
MARS_SATURN_SIGNS = (0, 7, 9, 10)
VENUS_SIGNS = (1, 6)


def g(k):
    return "{g:%s}" % k


def gs(ks):
    ks = [g(k) for k in sorted(ks)]
    return ks[0] if len(ks) == 1 else ", ".join(ks[:-1]) + " and " + ks[-1]


def s(i):
    return "{s:%d}" % (i % 12)


def be(ks):
    return "is" if len(list(ks)) == 1 else "are"


def navamsa_of(lon):
    return int((lon % 360.0) / (10.0 / 3.0)) % 12


class K(Chart):
    def __init__(self, positions, lagna, moon_waxing=None, upagrahas=None):
        super().__init__(positions, lagna, moon_waxing)
        self.waxing = moon_waxing
        self.d9 = {}
        for k, p in positions.items():
            v = (p.get("vargas") or {}).get("D9")
            self.d9[k] = v if v is not None else (navamsa_of(p["longitude"]) if p.get("longitude") is not None else None)
        self.up = dict(upagrahas or {})

    def in_sign(self, sign):
        return [x for x, r in self.rasi.items() if r == sign % 12]

    def asp_sign(self, sign):
        return self._asp.get(sign % 12, set())

    def sign_ben(self, sign):
        return RASI_LORD[sign % 12] in BEN_LORDS

    def sign_mal(self, sign):
        return not self.sign_ben(sign)

    def hemmed(self, sign):
        a, b = self.mal(self.in_sign(sign + 1)), self.mal(self.in_sign(sign - 1))
        return sorted(set(a + b)) if a and b else []

    def inimical(self, k):
        return self.dig(k) == "enemy"

    def has(self, *ks):
        return all(k in self.rasi for k in ks)


def cl(says, why, grahas=(), who=None):
    """`says` and `why` are (English, Hindi) pairs: the Hindi is ours, sentence for sentence."""
    return {"says": says[0], "says_hi": says[1], "why": why[0], "why_hi": why[1], "grahas": sorted(set(grahas)), "who": who}


def trines(sign):
    return sorted({sign % 12, (sign + 4) % 12, (sign + 8) % 12})


# ── Hindi helpers. Graha and sign names stay {g:key} / {s:index}: the page fills them. ──
HO = ["", "पहले", "दूसरे", "तीसरे", "चौथे", "पाँचवें", "छठे", "सातवें", "आठवें", "नौवें", "दसवें", "ग्यारहवें", "बारहवें"]
HN = {1: "पहला", 7: "सातवाँ"}


def gsh(ks):
    ks = [g(k) for k in sorted(ks)]
    return ks[0] if len(ks) == 1 else ", ".join(ks[:-1]) + " और " + ks[-1]


def beh(ks):
    return "है" if len(list(ks)) == 1 else "हैं"


def join2(parts):
    return (" ".join(x[0] for x in parts), " ".join(x[1] for x in parts))


def l7n(l7):
    return f"सातवें भाव का स्वामी {g(l7)}"


def l7o(l7):
    return f"सातवें भाव के स्वामी {g(l7)}"


LOST = ("The text says the spouse is lost.", "ग्रंथ कहता है कि जीवनसाथी की हानि होती है।")
DEAD = ("The text says the spouse dies.", "ग्रंथ कहता है कि जीवनसाथी की मृत्यु होती है।")
VIRTUOUS = ("The text says the spouse is virtuous.", "ग्रंथ कहता है कि जीवनसाथी गुणवान होता है।")
NO_SPOUSE = ("The text says there is no spouse.", "ग्रंथ कहता है कि जीवनसाथी नहीं होता।")
NO_CHILD_BY = ("The text says the spouse bears no children.", "ग्रंथ कहता है कि जीवनसाथी से संतान नहीं होती।")
GOOD_FAMILY = ("The text says the spouse comes from a good family.", "ग्रंथ कहता है कि जीवनसाथी अच्छे कुल का होता है।")
UNFAITHFUL = ("The text says the spouse is unfaithful.", "ग्रंथ कहता है कि जीवनसाथी निष्ठाहीन होता है।")


def in7(k):
    return (f"{g(k)} is in the 7th house.", f"{g(k)} सातवें भाव में है।")


# ── Phaladīpikā 10 ────────────────────────────────────────────────────────────
def pd1(c):
    out = []
    refs = [("the Lagn", "लग्न", c.sign_of_house(7), c.lord(9), c.lord(7))]
    if c.has("moon"):
        m = c.rasi["moon"]
        refs.append(("the Moon", "चंद्र", (m + 6) % 12, RASI_LORD[(m + 8) % 12], RASI_LORD[(m + 6) % 12]))
    for ref, rh, sign7, l9, own in refs:
        there = set(c.in_sign(sign7)) | set(c.asp_sign(sign7))
        if ref == "the Moon":
            there.discard("moon")          # the Moon always aspects her own 7th: that is no condition
        good = sorted(set(c.ben(there)) | ({l9} & there) | ({own} & there))
        if good:
            out.append(cl((f"The text says the 7th house from {ref} does well.", f"ग्रंथ कहता है कि {rh} से सातवाँ भाव अच्छा फल देता है।"),
                          (f"{gs(good)} {be(good)} in or aspecting {s(sign7)}, the 7th from {ref}.",
                           f"{rh} से सातवीं राशि {s(sign7)} पर {gsh(good)} की स्थिति या दृष्टि है।"), good))
        else:
            out.append(cl((f"The text says the 7th house from {ref} bears no fruit.", f"ग्रंथ कहता है कि {rh} से सातवाँ भाव फल नहीं देता।"),
                          (f"No benefic, 9th lord or own lord is in or aspecting {s(sign7)}, the 7th from {ref}.",
                           f"{rh} से सातवीं राशि {s(sign7)} पर किसी शुभ ग्रह, नौवें भाव के स्वामी या उसके अपने स्वामी की स्थिति या दृष्टि नहीं है।")))
    if c.has("venus"):
        v = c.rasi["venus"]
        m = [c.mal(c.in_sign(v + n)) for n in (11, 3, 7)]
        if all(m):
            ms = sorted({x for part in m for x in part})
            out.append(cl(LOST, (f"Malefics hold the 12th, 4th and 8th from {g('venus')}: {gs(ms)}.",
                                 f"{g('venus')} से बारहवें, चौथे और आठवें भाव में पाप ग्रह हैं: {gsh(ms)}।"), ms))
        h = c.hemmed(v)
        if h:
            out.append(cl(LOST, (f"{g('venus')} is hemmed in by {gs(h)}.", f"{g('venus')} दोनों ओर से {gsh(h)} के बीच घिरा है।"), h))
        j = sorted(set(c.mal(c.with_("venus"))) | set(c.mal(c.asp_graha("venus"))))
        if j:
            out.append(cl(LOST, (f"{g('venus')} is joined or aspected by {gs(j)}.", f"{g('venus')} पर {gsh(j)} की युति या दृष्टि है।"), j))
    return out


def pd2(c):
    out, l7 = [], c.lord(7)
    if c.house[l7] == 5:
        out.append(cl(("The text says the spouse is lost, or there are no children.", "ग्रंथ कहता है कि जीवनसाथी की हानि होती है, या संतान नहीं होती।"),
                      (f"The 7th lord, {g(l7)}, is in the 5th house.", f"{l7n(l7)} पाँचवें भाव में है।"), [l7]))
    for h in (5, 8):
        if c.house[c.lord(h)] == 7:
            out.append(cl(("The text says the loss of the spouse is certain.", "ग्रंथ कहता है कि जीवनसाथी की हानि निश्चित है।"),
                          (f"The {_ord(h)} lord, {g(c.lord(h))}, is in the 7th house.", f"{HO[h]} भाव का स्वामी {g(c.lord(h))} सातवें भाव में है।"), [c.lord(h)]))
    if c.has("sun", "rahu") and c.house["sun"] == 7 and c.house["rahu"] == 7:
        out.append(cl(("The text says wealth is lost through women.", "ग्रंथ कहता है कि स्त्रियों के कारण धन जाता है।"),
                      (f"{g('sun')} and {g('rahu')} are in the 7th house.", f"{g('sun')} और {g('rahu')} सातवें भाव में हैं।"), ["sun", "rahu"]))
    return out


def pd3(c):
    out, s7, o = [], c.sign_of_house(7), c.occ(7)

    def in_s7(k, sg):
        return (f"{g(k)} is in {s(sg)}, the 7th house.", f"{g(k)} सातवें भाव की राशि {s(sg)} में है।")
    if "venus" in o and s7 == 7:
        out.append(cl(DEAD, in_s7("venus", 7), ["venus"]))
    if "mercury" in o and s7 == 1:
        out.append(cl(DEAD, in_s7("mercury", 1), ["mercury"]))
    if "jupiter" in o and c.fallen("jupiter"):
        out.append(cl(DEAD, (f"{g('jupiter')} is in the 7th house in its fall.", f"{g('jupiter')} सातवें भाव में अपनी नीच राशि में है।"), ["jupiter"]))
    if s7 == 11:
        for k in ("saturn", "mars"):
            if k in o:
                out.append(cl(DEAD, in_s7(k, 11), [k]))
    if s7 == 3 and "saturn" in o and "mars" in o:
        out.append(cl(("The text says the spouse is chaste, fortunate and beautiful.", "ग्रंथ कहता है कि जीवनसाथी निष्ठावान, भाग्यशाली और सुंदर होता है।"),
                      (f"{g('saturn')} and {g('mars')} are in {s(3)}, the 7th house.", f"{g('saturn')} और {g('mars')} सातवें भाव की राशि {s(3)} में हैं।"), ["saturn", "mars"]))
    return out


def h7_afflicted(m):
    return (f"The 7th house is joined or aspected by {gs(m)}.", f"सातवें भाव पर {gsh(m)} की स्थिति या दृष्टि है।")


def pd4(c):
    out, l7, s7 = [], c.lord(7), c.sign_of_house(7)
    m = sorted(set(c.mal(c.occ(7))) | set(c.mal(c.asp_house(7))))
    if m:
        out.append(cl(LOST, h7_afflicted(m), m))
    h = c.hemmed(s7)
    if h:
        out.append(cl(LOST, (f"The 7th house is hemmed in by {gs(h)}.", f"सातवाँ भाव दोनों ओर से {gsh(h)} के बीच घिरा है।"), h))
    m = sorted(set(c.mal(c.with_(l7))) | set(c.mal(c.asp_graha(l7))))
    if m:
        out.append(cl(LOST, (f"The 7th lord, {g(l7)}, is joined or aspected by {gs(m)}.", f"{l7o(l7)} पर {gsh(m)} की युति या दृष्टि है।"), m + [l7]))
    h = c.hemmed(c.rasi[l7])
    if h:
        out.append(cl(LOST, (f"The 7th lord, {g(l7)}, is hemmed in by {gs(h)}.", f"{l7n(l7)} दोनों ओर से {gsh(h)} के बीच घिरा है।"), h + [l7]))
    if c.fallen(l7):
        out.append(cl(LOST, (f"The 7th lord, {g(l7)}, is in its fall.", f"{l7n(l7)} अपनी नीच राशि में है।"), [l7]))
    elif c.inimical(l7):
        out.append(cl(LOST, (f"The 7th lord, {g(l7)}, is in an enemy's sign.", f"{l7n(l7)} शत्रु की राशि में है।"), [l7]))
    if c.has("venus"):
        m = c.mal(c.with_("venus"))
        if m and c.house["venus"] in (7, 5, 9):
            out.append(cl(("The text says there is no spouse, or the spouse has a disabled limb.", "ग्रंथ कहता है कि जीवनसाथी नहीं होता, या जीवनसाथी का कोई अंग अशक्त होता है।"),
                          (f"{g('venus')} is with {gs(m)} in the {_ord(c.house['venus'])} house.", f"{g('venus')} {HO[c.house['venus']]} भाव में {gsh(m)} के साथ है।"), m + ["venus"]))
        liaison = ("The text says there is a liaison with another person's spouse.", "ग्रंथ कहता है कि किसी और के जीवनसाथी से संबंध होता है।")
        if c.rasi["venus"] in MARS_SATURN_SIGNS:
            r = c.rasi["venus"]
            out.append(cl(liaison, (f"{g('venus')} is in {s(r)}, a Raashi of {g(RASI_LORD[r])}.", f"{g('venus')} {s(r)} में है, जो {g(RASI_LORD[r])} की राशि है।"), ["venus"]))
        if c.d9.get("venus") in MARS_SATURN_SIGNS:
            n = c.d9["venus"]
            out.append(cl(liaison, (f"{g('venus')} is in the Navamsha of {s(n)}, a sign of {g(RASI_LORD[n])}.", f"{g('venus')} {s(n)} के नवांश में है, जो {g(RASI_LORD[n])} की राशि है।"), ["venus"]))
        a = sorted(set(c.asp_graha("venus")) & {"mars", "saturn"})
        if a:
            out.append(cl(liaison, (f"{g('venus')} is aspected by {gs(a)}.", f"{g('venus')} पर {gsh(a)} की दृष्टि है।"), a + ["venus"]))
    return out


def pd5(c):
    if not c.has("venus", "moon", "mars", "saturn"):
        return []
    if c.rasi["venus"] == c.rasi["moon"] and c.rasi["mars"] == c.rasi["saturn"] and (c.rasi["venus"] - c.rasi["mars"]) % 12 == 6:
        return [cl(("The text says there is no spouse, or there are no children.", "ग्रंथ कहता है कि जीवनसाथी नहीं होता, या संतान नहीं होती।"),
                   (f"{g('venus')} and {g('moon')} are opposite {g('mars')} and {g('saturn')}.", f"{g('venus')} और {g('moon')}, {g('mars')} और {g('saturn')} के सामने हैं।"),
                   ["venus", "moon", "mars", "saturn"])]
    return []


def pd6(c):
    out, l7, o = [], c.lord(7), c.occ(7)
    if l7 in o and c.nature.get(l7) == "malefic":
        out.append(cl(("The text says even a malefic does good to the spouse here.", "ग्रंथ कहता है कि यहाँ पाप ग्रह भी जीवनसाथी का भला करता है।"),
                      (f"{g(l7)}, a malefic, is in the 7th house as its own lord.", f"पाप ग्रह {g(l7)} सातवें भाव में है और उसी भाव का स्वामी है।"), [l7]))
    bad_lords = {c.lord(h) for h in DUSTHANA}
    b = [k for k in c.ben(o) if k in SEVEN]
    ok, ex = [k for k in b if k not in bad_lords], [k for k in b if k in bad_lords]
    if ok:
        out.append(cl(("The text says benefics in the 7th do good.", "ग्रंथ कहता है कि सातवें भाव में शुभ ग्रह भला करते हैं।"),
                      (f"{gs(ok)} {be(ok)} in the 7th house.", f"{gsh(ok)} सातवें भाव में {beh(ok)}।"), ok))
    if ex:
        out.append(cl(("The verse excepts a benefic that rules the 6th, 8th or 12th.", "श्लोक छठे, आठवें या बारहवें भाव के स्वामी शुभ ग्रह को इससे बाहर रखता है।"),
                      (f"{gs(ex)} {be(ex)} in the 7th house and {'rules' if len(ex) == 1 else 'rule'} one of those houses.",
                       f"{gsh(ex)} सातवें भाव में {beh(ex)} और उन भावों में से एक {'का स्वामी है' if len(ex) == 1 else 'के स्वामी हैं'}।"), ex))
    return out


def pd7(c):
    out = []
    for who, hs, lost in (("man", (2, 7), ("The text says the wife is lost.", "ग्रंथ कहता है कि पत्नी की हानि होती है।")),
                          ("woman", (7, 8), ("The text says the husband is lost.", "ग्रंथ कहता है कि पति की हानि होती है।"))):
        m = [sorted(set(c.mal(c.occ(h))) | set(c.mal(c.asp_house(h)))) for h in hs]
        b = [sorted(set(c.ben(c.occ(h))) | set(c.ben(c.asp_house(h)))) for h in hs]
        a, z = _ord(hs[0]), _ord(hs[1])
        ah, zh = HO[hs[0]], HO[hs[1]]
        if all(m):
            ms = sorted(set(m[0] + m[1]))
            out.append(cl(lost, (f"Malefics are in or aspecting the {a} and the {z} house: {gs(ms)}.",
                                 f"{ah} और {zh} भाव पर पाप ग्रहों की स्थिति या दृष्टि है: {gsh(ms)}।"), ms, who))
        if all(b):
            bs = sorted(set(b[0] + b[1]))
            out.append(cl(("The text says the couple is lucky and comfortable.", "ग्रंथ कहता है कि जोड़ा भाग्यशाली और सुखी रहता है।"),
                          (f"Benefics are in or aspecting the {a} and the {z} house: {gs(bs)}.",
                           f"{ah} और {zh} भाव पर शुभ ग्रहों की स्थिति या दृष्टि है: {gsh(bs)}।"), bs, who))
    return out


def pd8(c):
    out = []
    if c.has("moon", "saturn") and c.house["moon"] == 7 and c.house["saturn"] == 7:
        why = (f"{g('moon')} is with {g('saturn')} in the 7th house.", f"{g('moon')} सातवें भाव में {g('saturn')} के साथ है।")
        out.append(cl(("The text says she marries again.", "ग्रंथ कहता है कि वह दोबारा विवाह करती है।"), why, ["moon", "saturn"], "woman"))
        out.append(cl(("The text says there is no wife, or there are no children.", "ग्रंथ कहता है कि पत्नी नहीं होती, या संतान नहीं होती।"), why, ["moon", "saturn"], "man"))
    for h in (7, 8, 2):
        for k in c.mal(c.occ(h)):
            if k in SEVEN and (c.fallen(k) or c.inimical(k)):
                out.append(cl(DEAD, (f"{g(k)}, a malefic, is in the {_ord(h)} house in {'its fall' if c.fallen(k) else 'an enemy sign'}.",
                                     f"पाप ग्रह {g(k)} {HO[h]} भाव में {'अपनी नीच राशि' if c.fallen(k) else 'शत्रु राशि'} में है।"), [k]))
    return out


def pd10(c):
    out, l7 = [], c.lord(7)
    happy = ("The text says the spouse has every happiness and has children.", "ग्रंथ कहता है कि जीवनसाथी को हर सुख मिलता है और संतान होती है।")
    ls = sorted({c.lord(2), l7, c.lord(12)})
    if c.has("jupiter") and all(("jupiter" in c.asp_graha(k) or k == "jupiter") and c.kt(k) for k in ls) and ls != ["jupiter"]:
        out.append(cl(happy, (f"{g('jupiter')} aspects the lords of the 2nd, 7th and 12th, and each sits in an angle or a trine.",
                              f"{g('jupiter')} की दृष्टि दूसरे, सातवें और बारहवें भाव के स्वामियों पर है, और हर एक केंद्र या त्रिकोण में है।"), ls + ["jupiter"]))
    b = [c.ben(c.in_sign(c.rasi[l7] + n)) for n in (1, 6, 10)]
    if all(b):
        bs = sorted({x for part in b for x in part})
        out.append(cl(happy, (f"Benefics hold the 2nd, 7th and 11th from the 7th lord, {g(l7)}: {gs(bs)}.",
                              f"{l7o(l7)} से दूसरे, सातवें और ग्यारहवें भाव में शुभ ग्रह हैं: {gsh(bs)}।"), bs + [l7]))
    return out


def pd15(c):
    l7 = c.lord(7)
    a = []
    if c.inimical(l7):
        a.append((f"The 7th lord, {g(l7)}, is in an enemy's sign.", f"{l7n(l7)} शत्रु की राशि में है।"))
    if c.fallen(l7):
        a.append((f"The 7th lord, {g(l7)}, is in its fall.", f"{l7n(l7)} अपनी नीच राशि में है।"))
    m1 = sorted(c.mal(c.asp_graha(l7)))
    if m1:
        a.append((f"The 7th lord, {g(l7)}, is aspected by {gs(m1)}.", f"{l7o(l7)} पर {gsh(m1)} की दृष्टि है।"))
    m2 = sorted(set(c.mal(c.occ(7))) | set(c.mal(c.asp_house(7))))
    if a and m2:
        return [cl(LOST, join2(a + [h7_afflicted(m2)]), m1 + m2 + [l7])]
    return []


# ── Jātaka Pārijāta 14 ────────────────────────────────────────────────────────
def jp1(c):
    l7, s7 = c.lord(7), c.sign_of_house(7)
    why = []
    if c.has("venus") and c.house["venus"] == 7:
        why.append(in7("venus"))
    nodes = [n for n in ("rahu", "ketu") if n in c.with_(l7)]
    if nodes:
        why.append((f"The 7th lord, {g(l7)}, is with {gs(nodes)}.", f"{l7n(l7)} {gsh(nodes)} के साथ है।"))
    if not why:
        return []
    if c.has("jupiter") and c.sign_ben(s7) and (c.house["jupiter"] == 7 or "jupiter" in c.asp_house(7)):
        but = (f"But the 7th is {s(s7)}, a benefic sign, and {g('jupiter')} occupies or aspects it.",
               f"पर सातवाँ भाव शुभ राशि {s(s7)} है, और उस पर {g('jupiter')} की स्थिति या दृष्टि है।")
        return [cl(("The verse says its result does not follow here.", "श्लोक कहता है कि यहाँ उसका फल नहीं होता।"), join2(why + [but]), ["jupiter", l7])]
    return [cl(("The text says the native is unfaithful.", "ग्रंथ कहता है कि व्यक्ति व्यभिचारी होता है।"), join2(why),
               nodes + [l7] + (["venus"] if "venus" in c.occ(7) else []))]


def jp2(c):
    out, l7 = [], c.lord(7)
    r = c.rasi[l7]
    m = sorted(set(c.mal(c.with_(l7))) | set(c.mal(c.asp_graha(l7))))
    b = sorted(set(c.ben(c.with_(l7))) | set(c.ben(c.asp_graha(l7))))
    if c.house[l7] in DUSTHANA and c.sign_mal(r) and m:
        out.append(cl(("The text says the 7th house gives only middling results.", "ग्रंथ कहता है कि सातवाँ भाव केवल मध्यम फल देता है।"),
                      (f"The 7th lord, {g(l7)}, is in the {_ord(c.house[l7])} house, in {s(r)}, a malefic sign, with or aspected by {gs(m)}.",
                       f"{l7n(l7)} {HO[c.house[l7]]} भाव में पाप राशि {s(r)} में है, और उस पर {gsh(m)} की युति या दृष्टि है।"), m + [l7]))
    if c.sign_ben(r) and b:
        if c.house[l7] not in DUSTHANA:
            out.append(cl(("The text says the 7th house's results are wholly good.", "ग्रंथ कहता है कि सातवें भाव के फल पूरी तरह शुभ होते हैं।"),
                          (f"The 7th lord, {g(l7)}, is outside the 6th, 8th and 12th, in {s(r)}, a benefic sign, with or aspected by {gs(b)}.",
                           f"{l7n(l7)} छठे, आठवें और बारहवें भाव से बाहर शुभ राशि {s(r)} में है, और उस पर {gsh(b)} की युति या दृष्टि है।"), b + [l7]))
        out.append(cl(("The text says the native gains the white umbrella of high authority.", "ग्रंथ कहता है कि व्यक्ति को ऊँचे अधिकार का श्वेत छत्र मिलता है।"),
                      (f"The 7th lord, {g(l7)}, is in {s(r)}, a benefic sign, with or aspected by {gs(b)}.",
                       f"{l7n(l7)} शुभ राशि {s(r)} में है, और उस पर {gsh(b)} की युति या दृष्टि है।"), b + [l7]))
    return out


def jp4(c):
    out = []
    a = sorted({c.lord(10), c.lord(2), c.lord(7)})
    if all(c.house[k] == 10 for k in a):
        out.append(cl(("The text says there are affairs outside the marriage.", "ग्रंथ कहता है कि विवाह के बाहर संबंध होते हैं।"),
                      (f"The lords of the 10th, 2nd and 7th are all in the 10th house: {gs(a)}.", f"दसवें, दूसरे और सातवें भाव के स्वामी सब दसवें भाव में हैं: {gsh(a)}।"), a))
    b = sorted({c.lord(5), c.lord(9), c.lord(7)})
    m = sorted(c.mal(c.asp_house(5)))
    if all(c.house[k] in DUSTHANA for k in b) and m:
        out.append(cl(("The text says there are no children.", "ग्रंथ कहता है कि संतान नहीं होती।"),
                      (f"The lords of the 5th, 9th and 7th are in the 6th, 8th or 12th, and {gs(m)} {'aspects' if len(m) == 1 else 'aspect'} the 5th house.",
                       f"पाँचवें, नौवें और सातवें भाव के स्वामी छठे, आठवें या बारहवें भाव में हैं, और पाँचवें भाव पर {gsh(m)} की दृष्टि है।"), b + m))
    return out


def jp5(c):
    if not c.has("venus", "mars"):
        return []
    hv, hm = c.house["venus"], c.house["mars"]
    if hv == 7 and hm == 7:
        return [cl(NO_SPOUSE, (f"{g('venus')} and {g('mars')} are in the 7th house.", f"{g('venus')} और {g('mars')} सातवें भाव में हैं।"), ["venus", "mars"])]
    if hv in (5, 9) and hm in (5, 9):
        where = f"the {_ord(hv)} house" if hv == hm else "the 5th and the 9th houses"
        wh = f"{HO[hv]} भाव" if hv == hm else "पाँचवें और नौवें भाव"
        return [cl(NO_SPOUSE, (f"{g('venus')} and {g('mars')} are in {where}.", f"{g('venus')} और {g('mars')} {wh} में हैं।"), ["venus", "mars"])]
    return []


def jp6(c):
    out = []
    if c.has("venus", "sun") and c.house["venus"] == c.house["sun"] and c.house["sun"] in (7, 1):
        out.append(cl(NO_CHILD_BY, (f"{g('venus')} and {g('sun')} are in the {_ord(c.house['sun'])} house.",
                                    f"{g('venus')} और {g('sun')} {HO[c.house['sun']]} भाव में हैं।"), ["venus", "sun"]))
    if c.has("moon"):
        even = c.rasi["moon"] % 2 == 1
        out.append(cl((f"The text says the wife has a {'womanly' if even else 'manly'} form.", f"ग्रंथ कहता है कि पत्नी {'स्त्री' if even else 'पुरुष'} जैसे रूप की होती है।"),
                      (f"{g('moon')} is in {s(c.rasi['moon'])}, an {'even' if even else 'odd'} sign.", f"{g('moon')} {s(c.rasi['moon'])} में है, जो {'सम' if even else 'विषम'} राशि है।"),
                      ["moon"], "man"))
    return out


def jp8(c):
    out = []
    for who, h in (("man", 7), ("woman", 1)):
        sg = c.sign_of_house(h)
        if RASI_LORD[sg] in ("mercury", "jupiter", "venus"):
            out.append(cl(VIRTUOUS, (f"The {_ord(h)} house is {s(sg)}, a sign of {g(RASI_LORD[sg])}.", f"{HN[h]} भाव {s(sg)} है, जो {g(RASI_LORD[sg])} की राशि है।"), [RASI_LORD[sg]], who))
            b = sorted(c.ben(c.asp_house(h)))
            if b:
                out.append(cl(("The text says the spouse is more amiable still.", "ग्रंथ कहता है कि जीवनसाथी और भी मधुर स्वभाव का होता है।"),
                              (f"{gs(b)} {'aspects' if len(b) == 1 else 'aspect'} the {_ord(h)} house.", f"{HO[h]} भाव पर {gsh(b)} की दृष्टि है।"), b, who))
    return out


def jp9(c):
    if not c.has("moon") or c.house["moon"] not in (1, 7):
        return []
    out, h, hh = [], _ord(c.house["moon"]), HO[c.house["moon"]]
    if c.d9.get("moon") == 4:
        out.append(cl(("The text says the spouse is unchaste.", "ग्रंथ कहता है कि जीवनसाथी चरित्रहीन होता है।"),
                      (f"{g('moon')} is in the {h} house, in the Navamsha of {s(4)}, the sign of {g('sun')}.",
                       f"{g('moon')} {hh} भाव में {s(4)} के नवांश में है, जो {g('sun')} की राशि है।"), ["moon"]))
    b = sorted(c.ben(c.asp_graha("moon")))
    if (c.own("moon") or c.exalted("moon")) and b:
        out.append(cl(VIRTUOUS, (f"{g('moon')} is in the {h} house in its {'exaltation' if c.exalted('moon') else 'own'} sign, aspected by {gs(b)}.",
                                 f"{g('moon')} {hh} भाव में अपनी {'उच्च' if c.exalted('moon') else 'ही'} राशि में है, और उस पर {gsh(b)} की दृष्टि है।"), ["moon"] + b))
    if c.fallen("moon") or c.inimical("moon"):
        out.append(cl(("The text says the spouse is unfaithful or widowed.", "ग्रंथ कहता है कि जीवनसाथी निष्ठाहीन होता है, या विधवा या विधुर होता है।"),
                      (f"{g('moon')} is in the {h} house in {'its fall' if c.fallen('moon') else 'an enemy sign'}.",
                       f"{g('moon')} {hh} भाव में {'अपनी नीच राशि' if c.fallen('moon') else 'शत्रु राशि'} में है।"), ["moon"]))
    return out


def jp10(c):
    l1 = c.lord(1)
    b = sorted(c.ben(c.with_(l1)))
    if c.house[l1] == 7 and b:
        return [cl(GOOD_FAMILY, (f"The Lagn lord, {g(l1)}, is in the 7th house with {gs(b)}.", f"लग्न का स्वामी {g(l1)} सातवें भाव में {gsh(b)} के साथ है।"), b + [l1])]
    return []


def mal_in7(m):
    return (f"{gs(m)}, {'a malefic' if len(m) == 1 else 'malefics'}, {be(m)} in the 7th house.", f"पाप ग्रह {gsh(m)} सातवें भाव में {beh(m)}।")


def jp11(c):
    out, o = [], c.occ(7)
    m = sorted(c.mal(o))
    if m:
        out.append(cl(("The text says the spouse is wicked.", "ग्रंथ कहता है कि जीवनसाथी दुष्ट होता है।"), mal_in7(m), m))
    if "sun" in o:
        out.append(cl(NO_CHILD_BY, in7("sun"), ["sun"]))
    if "moon" in o and c.waxing is False:
        out.append(cl(UNFAITHFUL, (f"A waning {g('moon')} is in the 7th house.", f"घटता {g('moon')} सातवें भाव में है।"), ["moon"]))
    return out


def jp12(c):
    out, o = [], c.occ(7)
    for k, says in (("mars", DEAD), ("saturn", ("The text says the spouse is disliked.", "ग्रंथ कहता है कि जीवनसाथी अप्रिय होता है।")),
                    ("rahu", ("The text says the native turns to others and has no child by the spouse.", "ग्रंथ कहता है कि व्यक्ति दूसरों की ओर जाता है और जीवनसाथी से संतान नहीं होती।"))):
        if k in o:
            out.append(cl(says, in7(k), [k]))
    return out


def jp13(c):
    out = []
    for key, name, nh, says in (("dhooma", "Dhuma", "धूम", ("The text says there is no marriage.", "ग्रंथ कहता है कि विवाह नहीं होता।")),
                                ("chapa", "Karmuka", "कार्मुक", ("The text says the native or the spouse dies.", "ग्रंथ कहता है कि व्यक्ति की या जीवनसाथी की मृत्यु होती है।")),
                                ("paridhi", "Parivesha", "परिवेष", ("The text says the spouse behaves badly.", "ग्रंथ कहता है कि जीवनसाथी का आचरण बुरा होता है।"))):
        if c.up.get(key) == 7:
            out.append(cl(says, (f"{name} is in the 7th house.", f"{nh} सातवें भाव में है।")))
    return out


def jp14(c):
    out, o = [], c.occ(7)
    if c.up.get("kala") == 7:
        out.append(cl(NO_SPOUSE, ("Kala is in the 7th house.", "काल सातवें भाव में है।")))
    m = sorted(c.mal(o))
    if m:
        out.append(cl(("The text says the spouse miscarries.", "ग्रंथ कहता है कि जीवनसाथी का गर्भपात होता है।"), mal_in7(m), m))
    if "moon" in o and c.waxing is True:
        out.append(cl(("The text says the spouse is virtuous and bears children.", "ग्रंथ कहता है कि जीवनसाथी गुणवान होता है और संतान होती है।"),
                      (f"A waxing {g('moon')} is in the 7th house.", f"पूर्ण होता {g('moon')} सातवें भाव में है।"), ["moon"]))
    return out


def jp15(c):
    out, o = [], c.occ(7)
    if "mercury" in o:
        out.append(cl(("The text says the spouse bears good children.", "ग्रंथ कहता है कि जीवनसाथी से अच्छी संतान होती है।"), in7("mercury"), ["mercury"]))
    if "jupiter" in o:
        out.append(cl(("The text says the spouse is virtuous and has excellent children.", "ग्रंथ कहता है कि जीवनसाथी गुणवान होता है और संतान उत्तम होती है।"), in7("jupiter"), ["jupiter"]))
    return out


def jp17(c):
    out = []
    if c.has("jupiter") and c.house["jupiter"] == 7 and c.fallen("jupiter"):
        out.append(cl(LOST, (f"{g('jupiter')} is in the 7th house in its fall.", f"{g('jupiter')} सातवें भाव में अपनी नीच राशि में है।"), ["jupiter"]))
    if c.has("saturn") and c.house["saturn"] == 7 and c.rasi["saturn"] == 11:
        out.append(cl(LOST, (f"{g('saturn')} is in {s(11)}, the 7th house.", f"{g('saturn')} सातवें भाव की राशि {s(11)} में है।"), ["saturn"]))
    if c.has("jupiter"):
        affairs = ("The text says there are affairs with others.", "ग्रंथ कहता है कि दूसरों से संबंध होते हैं।")
        if c.rasi["jupiter"] in MARS_SATURN_SIGNS:
            r = c.rasi["jupiter"]
            out.append(cl(affairs, (f"{g('jupiter')} is in {s(r)}, a Raashi of {g(RASI_LORD[r])}.", f"{g('jupiter')} {s(r)} में है, जो {g(RASI_LORD[r])} की राशि है।"), ["jupiter"]))
        if c.d9.get("jupiter") in MARS_SATURN_SIGNS:
            n = c.d9["jupiter"]
            out.append(cl(affairs, (f"{g('jupiter')} is in the Navamsha of {s(n)}, a sign of {g(RASI_LORD[n])}.", f"{g('jupiter')} {s(n)} के नवांश में है, जो {g(RASI_LORD[n])} की राशि है।"), ["jupiter"]))
        w = sorted(set(c.with_("jupiter")) & {"saturn", "mars"})
        if w:
            out.append(cl(affairs, (f"{g('jupiter')} is with {gs(w)}.", f"{g('jupiter')} {gsh(w)} के साथ है।"), ["jupiter"] + w))
    return out


def jp19(c):
    l1, l7 = c.lord(1), c.lord(7)
    if c.rasi[l1] == c.rasi[l7]:
        return [cl(("The text says the native gets a mature and excellent spouse.", "ग्रंथ कहता है कि व्यक्ति को परिपक्व और उत्तम जीवनसाथी मिलता है।"),
                   (f"The Lagn lord, {g(l1)}, is with the 7th lord, {g(l7)}, in {s(c.rasi[l1])}.", f"लग्न का स्वामी {g(l1)} {l7o(l7)} के साथ {s(c.rasi[l1])} में है।"), [l1, l7])]
    return []


def jp22(c):
    l7 = c.lord(7)
    if c.house[l7] not in KENDRA:
        return []
    why, wh = [], []
    b = sorted(c.ben(c.asp_graha(l7)))
    if b:
        why.append(f"aspected by {gs(b)}")
        wh.append(f"उस पर {gsh(b)} की दृष्टि है")
    if c.d9.get(l7) is not None and c.sign_ben(c.d9[l7]):
        why.append(f"in the benefic Navamsha of {s(c.d9[l7])}")
        wh.append(f"{s(c.d9[l7])} के शुभ नवांश में है")
    if c.sign_ben(c.rasi[l7]):
        why.append(f"in {s(c.rasi[l7])}, a benefic Raashi")
        wh.append(f"शुभ राशि {s(c.rasi[l7])} में है")
    if not why:
        return []
    return [cl(("The text says the spouse is devoted to religious vows.", "ग्रंथ कहता है कि जीवनसाथी धार्मिक व्रतों में लगा रहता है।"),
               (f"The 7th lord, {g(l7)}, is in the {_ord(c.house[l7])} house, an angle, {' and '.join(why[:2])}.",
                f"{l7n(l7)} केंद्र के {HO[c.house[l7]]} भाव में है" + (", " if len(wh) > 1 else " और ") + " और ".join(wh[:2]) + "।"), [l7] + b)]


def jp23(c):
    l7 = c.lord(7)
    if l7 != "mercury":
        return []
    w, a, h = sorted(c.mal(c.with_(l7))), sorted(c.mal(c.asp_graha(l7))), c.hemmed(c.rasi[l7])
    if (c.fallen(l7) or c.inimical(l7)) and w and c.house[l7] in (6, 8) and h and a:
        return [cl(("The text says the wife kills her husband and ruins his family.", "ग्रंथ कहता है कि पत्नी अपने पति को मारती है और उसके कुल का नाश करती है।"),
                   (f"{g(l7)} is the 7th lord, in the {_ord(c.house[l7])} house, with {gs(w)}, between malefics and aspected by {gs(a)}.",
                    f"{g(l7)} सातवें भाव का स्वामी है और {HO[c.house[l7]]} भाव में {gsh(w)} के साथ है, पाप ग्रहों के बीच है और उस पर {gsh(a)} की दृष्टि है।"), [l7] + w + a)]
    return []


def jp24(c):
    l7 = c.lord(7)
    b = sorted(c.ben(c.asp_graha(l7)))
    if c.d9.get(l7) is not None and c.sign_ben(c.d9[l7]) and b:
        return [cl(GOOD_FAMILY, (f"The 7th lord, {g(l7)}, is in the benefic Navamsha of {s(c.d9[l7])}, aspected by {gs(b)}.",
                                 f"{l7n(l7)} {s(c.d9[l7])} के शुभ नवांश में है, और उस पर {gsh(b)} की दृष्टि है।"), [l7] + b)]
    return []


def jp41(c):
    out, l7 = [], c.lord(7)
    if c.has("mars") and c.house["mars"] == 7 and c.d9.get("mars") in VENUS_SIGNS and c.house[l7] == 5:
        n = c.d9["mars"]
        out.append(cl(("The text says the wife dies.", "ग्रंथ कहता है कि पत्नी की मृत्यु होती है।"),
                      (f"{g('mars')} is in the 7th house in the Navamsha of {s(n)}, a sign of {g('venus')}. The 7th lord, {g(l7)}, is in the 5th.",
                       f"{g('mars')} सातवें भाव में {s(n)} के नवांश में है, जो {g('venus')} की राशि है। {l7n(l7)} पाँचवें भाव में है।"), ["mars", l7]))
    if c.has("sun") and c.house["sun"] == 7:
        out.append(cl(("The text says the native has a spouse and wealth.", "ग्रंथ कहता है कि व्यक्ति को जीवनसाथी और धन मिलता है।"), in7("sun"), ["sun"]))
    return out


VERSE_FNS = [("pd.1", pd1), ("pd.2", pd2), ("pd.3", pd3), ("pd.4", pd4), ("pd.5", pd5), ("pd.6", pd6), ("pd.7", pd7),
             ("pd.8", pd8), ("pd.10", pd10), ("pd.15", pd15),
             ("jp.1", jp1), ("jp.2", jp2), ("jp.4", jp4), ("jp.5", jp5), ("jp.6", jp6), ("jp.8", jp8), ("jp.9", jp9),
             ("jp.10", jp10), ("jp.11", jp11), ("jp.12", jp12), ("jp.13", jp13), ("jp.14", jp14), ("jp.15", jp15),
             ("jp.17", jp17), ("jp.19", jp19), ("jp.22", jp22), ("jp.23", jp23), ("jp.24", jp24), ("jp.41", jp41)]


# ── when a marriage may come ─────────────────────────────────────────────────
def dasha_phase(c, k):
    """Jātaka Pārijāta 14.30: where in its Dasha a planet brings the event. None when the verse has no case for it."""
    r, nat = c.rasi[k], c.nature.get(k)
    if c.sign_ben(r) and c.ben(c.with_(k)):
        return "whole"
    if nat == "benefic":
        return "start" if c.sign_ben(r) else "middle"
    if nat == "malefic" and c.sign_mal(r):
        return "end"
    return None


def _pl(c, k, why, phase=False):
    """`why` is an (English, Hindi) pair. `phase` (Jātaka Pārijāta 14.30) is given only on that text's own verses, never on Phaladīpikā's."""
    return {"g": k, "why": why[0], "why_hi": why[1], "phase": dasha_phase(c, k) if phase else None}


def _merge(pls):
    out = {}
    for p in pls:
        if p["g"] in out:
            out[p["g"]]["why"] += " " + p["why"]
            out[p["g"]]["why_hi"] += " " + p["why_hi"]
        else:
            out[p["g"]] = dict(p)
    return list(out.values())


def _w(pair):
    return {"why": pair[0], "why_hi": pair[1]}


IN_7 = ("It is in the 7th house.", "यह सातवें भाव में है।")


def timing(c):
    l1, l7, out = c.lord(1), c.lord(7), []

    def item(vid, **kw):
        out.append({**R.VERSES[vid], **kw})

    def placed(who_en, who_hi, k, r, n):
        """`who` in sign r, and in Navamsha n when it is known."""
        return (f"{who_en}, {g(k)}, is in {s(r)}" + (f" and in the Navamsha of {s(n)}." if n is not None else "."),
                f"{who_hi} {g(k)} {s(r)} में" + (f" और {s(n)} के नवांश में है।" if n is not None else " है।"))

    r1, n1, r7, n7 = c.rasi[l1], c.d9.get(l1), c.rasi[l7], c.d9.get(l7)
    sg = sorted(set(trines(r1)) | (set(trines(n1)) if n1 is not None else set()))
    item("pd.12", kind="transit", movers=sorted({"venus", l7}), signs=sg, **_w(placed("The Lagn lord", "लग्न का स्वामी", l1, r1, n1)))
    pls = [_pl(c, k, IN_7) for k in sorted(c.occ(7)) if k != l7]
    pls += [_pl(c, k, ("It aspects the 7th house.", "इसकी दृष्टि सातवें भाव पर है।")) for k in sorted(c.asp_house(7)) if k != l7 and k not in c.occ(7)]
    pls.append(_pl(c, l7, ("It is the 7th lord.", "यह सातवें भाव का स्वामी है।")))
    item("pd.13", kind="dasha", planets=pls,
         also={"movers": [l1], "signs": [c.sign_of_house(7)],
               **_w((f"The Lagn lord is {g(l1)}. The 7th house is {s(c.sign_of_house(7))}.",
                     f"लग्न का स्वामी {g(l1)} है। सातवाँ भाव {s(c.sign_of_house(7))} है।"))})
    pair1 = sorted({RASI_LORD[r7]} | ({RASI_LORD[n7]} if n7 is not None else set()))
    jsig = sorted(set(trines(r7)) | (set(trines(n7)) if n7 is not None else set()))
    own = (f"The 7th lord, {g(l7)}, is in its own Raashi or Navamsha.", f"{l7n(l7)} अपनी ही राशि या नवांश में है।")
    rules = (f"It rules the Raashi or the Navamsha of the 7th lord, {g(l7)}.", f"यह {l7o(l7)} की राशि या नवांश का स्वामी है।")
    second = ("It is one of the second pair.", "यह दूसरी जोड़ी में से एक है।")
    for vid in ("pd.14", "jp.28"):
        ph = vid.startswith("jp")
        item(vid, kind="dasha", choose="stronger",
             planets=[_pl(c, k, own if k == l7 else rules, ph) for k in pair1],
             or_planets=[_pl(c, k, second, ph) for k in ("venus", "moon") if c.has(k)],
             also={"movers": ["jupiter"], "signs": jsig, **_w(placed("The 7th lord", "सातवें भाव का स्वामी", l7, r7, n7))})
    if c.lon.get(l1) is not None and c.lon.get(l7) is not None:
        tot = (c.lon[l1] + c.lon[l7]) % 360.0
        sums = [{"sign": int(tot // 30), "why": (f"The Lagn lord, {g(l1)}, and the 7th lord, {g(l7)}, add to a point in {s(int(tot // 30))}.",
                                                f"लग्न के स्वामी {g(l1)} और {l7o(l7)} का जोड़ {s(int(tot // 30))} के एक बिंदु पर पड़ता है।")}]
        if c.lon.get("moon") is not None:
            nl = NAK_LORDS[int((c.lon["moon"] % 360.0) / (360.0 / 27)) % 9]
            if nl != l7 and c.lon.get(nl) is not None:
                t2 = (c.lon[nl] + c.lon[l7]) % 360.0
                sums.append({"sign": int(t2 // 30), "why": (f"The lord of the Moon's Nakshatr, {g(nl)}, and the 7th lord, {g(l7)}, add to a point in {s(int(t2 // 30))}.",
                                                           f"चंद्र के नक्षत्र के स्वामी {g(nl)} और {l7o(l7)} का जोड़ {s(int(t2 // 30))} के एक बिंदु पर पड़ता है।")})
        item("jp.27", kind="transit", movers=["jupiter"], signs=sorted({x["sign"] for x in sums}), **_w(join2([x["why"] for x in sums])))
    order = []
    if l7 != "venus" and c.has("venus") and c.rasi["venus"] == r7:
        order.append(_pl(c, l7, (f"It is the 7th lord and it is joined with {g('venus')}.", f"यह सातवें भाव का स्वामी है और {g('venus')} के साथ है।"), True))
    l2 = c.lord(2)
    order.append(_pl(c, RASI_LORD[c.rasi[l2]], (f"It rules {s(c.rasi[l2])}, the sign that holds the 2nd lord, {g(l2)}.",
                                                f"यह {s(c.rasi[l2])} का स्वामी है, जिस राशि में दूसरे भाव का स्वामी {g(l2)} है।"), True))
    order.append(_pl(c, c.lord(10), ("It is the 10th lord.", "यह दसवें भाव का स्वामी है।"), True))
    order.append(_pl(c, c.lord(9), ("It is the 9th lord.", "यह नौवें भाव का स्वामी है।"), True))
    for k in sorted(set(c.with_(l7)) | set(c.occ(7))):
        if k != l7:
            order.append(_pl(c, k, ("It is joined with the 7th lord.", "यह सातवें भाव के स्वामी के साथ है।") if k in c.with_(l7) else IN_7, True))
    item("jp.29", kind="dasha", choose="in_order", planets=_merge(order))
    item("jp.30", kind="rule")
    if n1 is not None:
        nlord = RASI_LORD[n1]
        also = [(f"The 7th lord, {g(l7)}, is in {s(r7)}.", f"{l7n(l7)} {s(r7)} में है।")]
        if c.has("venus"):
            also.append((f"{g('venus')} is in {s(c.rasi['venus'])}.", f"{g('venus')} {s(c.rasi['venus'])} में है।"))
        item("jp.31", kind="transit", movers=["moon", "jupiter"], signs=[(c.rasi[nlord] + 1) % 12],
             **_w((f"The Lagn lord, {g(l1)}, is in the Navamsha of {s(n1)}. Its lord, {g(nlord)}, is in {s(c.rasi[nlord])}.",
                   f"लग्न का स्वामी {g(l1)} {s(n1)} के नवांश में है। उसका स्वामी {g(nlord)} {s(c.rasi[nlord])} में है।")),
             also={"movers": ["jupiter"], "signs": sorted({r7} | ({c.rasi['venus']} if c.has('venus') else set())), **_w(join2(also))})
        item("jp.45", kind="transit", movers=["jupiter"], signs=sorted(i for i in range(12) if RASI_LORD[i] == nlord),
             **_w((f"The Lagn lord, {g(l1)}, is in the Navamsha of {s(n1)}, a sign of {g(nlord)}.",
                   f"लग्न का स्वामी {g(l1)} {s(n1)} के नवांश में है, जो {g(nlord)} की राशि है।")))
    return out


# ── the partner's Moon sign ──────────────────────────────────────────────────
def partner(c):
    l1, l7, out = c.lord(1), c.lord(7), []
    groups = []

    def grp(signs, pair):
        return {"signs": signs, **_w(pair)}

    for k, label, lh in ((l1, "the 1st lord", "पहले भाव के स्वामी"), (l7, "the 7th lord", "सातवें भाव के स्वामी")):
        groups.append(grp(trines(c.rasi[k]), (f"In trine to {s(c.rasi[k])}, the Raashi of {label}, {g(k)}.", f"{lh} {g(k)} की राशि {s(c.rasi[k])} से त्रिकोण में।")))
        if c.d9.get(k) is not None:
            groups.append(grp(trines(c.d9[k]), (f"In trine to {s(c.d9[k])}, the Navamsha of {label}, {g(k)}.", f"{lh} {g(k)} के नवांश {s(c.d9[k])} से त्रिकोण में।")))
        if k in EXALT:
            groups.append(grp(sorted({EXALT[k], (EXALT[k] + 6) % 12}), (f"The exaltation and fall signs of {label}, {g(k)}.", f"{lh} {g(k)} की उच्च और नीच राशियाँ।")))
    if all(k in c.rasi for k in SEVEN):
        bav = ashtakavarga.bhinna({k: c.rasi[k] for k in SEVEN}, c.lagna)["moon"]
        top = max(bav)
        groups.append(grp([i for i, b in enumerate(bav) if b == top], (f"The most points in the Moon's Ashtakavarg ({top}).", f"चंद्र के अष्टकवर्ग में सबसे अधिक अंक ({top})।")))
    out.append({**R.VERSES["pd.11"], "for": "man", "groups": groups,
                "signs": sorted({x for gr in groups for x in gr["signs"]})})
    if c.lon.get(l1) is not None and c.lon.get(l7) is not None:
        tot = (c.lon[l1] + c.lon[l7]) % 360.0
        sg, nv = int(tot // 30), navamsa_of(tot)
        out.append({**R.VERSES["jp.32"], "for": "both", "signs": [sg], "navamsa": nv,
                    "groups": [grp([sg], (f"The 1st lord, {g(l1)}, and the 7th lord, {g(l7)}, add to a point in {s(sg)}, Navamsha {s(nv)}.",
                                          f"पहले भाव के स्वामी {g(l1)} और {l7o(l7)} का जोड़ {s(sg)} के एक बिंदु पर पड़ता है, नवांश {s(nv)}।"))]})
    if c.has("moon"):
        s7 = (c.rasi["moon"] + 6) % 12
        ks = sorted(((set(c.in_sign(s7)) | set(c.asp_sign(s7))) & set(SEVEN)) - {"moon"})   # the Moon always aspects her own 7th
        if ks:
            out.append({**R.VERSES["jp.33"], "for": "both", "signs": sorted(i for i in range(12) if RASI_LORD[i] in ks),
                        "groups": [grp(sorted(i for i in range(12) if RASI_LORD[i] == k),
                                       (f"{g(k)} is in or aspecting {s(s7)}, the 7th from the Moon.", f"चंद्र से सातवीं राशि {s(s7)} पर {g(k)} की स्थिति या दृष्टि है।")) for k in ks]})
    if l7 in EXALT:
        h7 = c.sign_of_house(7)
        triad = sorted({EXALT[l7], (EXALT[l7] + 6) % 12, h7})
        out.append({**R.VERSES["jp.37"], "for": "man", "signs": sorted(set(triad) | set(trines(c.rasi[l7]))),
                    "groups": [grp(triad, (f"The triad of the translator's note: the exaltation and fall signs of the 7th lord, {g(l7)}, and {s(h7)}, the 7th house.",
                                           f"अनुवादक की टिप्पणी का त्रिक: {l7o(l7)} की उच्च और नीच राशियाँ, और सातवें भाव की राशि {s(h7)}।")),
                               grp(trines(c.rasi[l7]), (f"In trine to {s(c.rasi[l7])}, the sign of the 7th lord, {g(l7)}.", f"{l7o(l7)} की राशि {s(c.rasi[l7])} से त्रिकोण में।"))]})
    return out


# ── Jātaka Pārijāta 14.34-36: Mars and the malefics, for joining two charts ───
def mangal(c):
    out = {"verses": [R.VERSES[k] for k in ("jp.34", "jp.35", "jp.36")], "mars_house": c.house.get("mars")}
    out["mars_34"] = c.house.get("mars") in (2, 12, 7, 4, 8)
    m8 = [k for k in c.mal(c.occ(8)) if k in SEVEN and (c.fallen(k) or c.inimical(k) or c.sign_mal(c.rasi[k]))]
    out["malefic_8"] = [{"g": k, "why": f"{g(k)}, a malefic, is in the 8th house in {s(c.rasi[k])}"
                                         + (", its fall." if c.fallen(k) else ", an enemy's sign." if c.inimical(k) else ", a malefic sign."),
                         "why_hi": f"पाप ग्रह {g(k)} आठवें भाव में {s(c.rasi[k])} में है"
                                   + (", जो उसकी नीच राशि है।" if c.fallen(k) else ", जो शत्रु की राशि है।" if c.inimical(k) else ", जो पाप राशि है।")} for k in sorted(m8)]
    m2, m7 = sorted(c.mal(c.occ(2))), sorted(c.mal(c.occ(7)))
    out["malefics_2_7"] = {"met": bool(m2 and m7), "second": m2, "seventh": m7}
    return out


def evaluate(positions: dict, lagna: int, moon_waxing=None, upagrahas=None) -> dict:
    """`upagrahas`: {key: house} for dhooma, chapa, paridhi, kala (from upagraha.for_chart), or None."""
    c = K(positions, lagna, moon_waxing, upagrahas)
    verses, errors = [], []
    for vid, fn in VERSE_FNS:
        try:
            clauses = fn(c)
        except Exception as e:  # noqa: BLE001 — one verse must not cost the rest
            errors.append(f"{vid}: {e}")
            continue
        if clauses:
            verses.append({**R.VERSES[vid], "clauses": clauses})
    out = {"source": R.SOURCES, "registered": len(R.VERSES), "verses": verses, "errors": errors,
           "not_registered": R.NOT_REGISTERED, "silent": R.SILENT,
           "upagrahas_known": upagrahas is not None, "moon_phase_known": moon_waxing is not None}
    for key, fn in (("timing", timing), ("partner", partner), ("mangal", mangal)):
        try:
            out[key] = fn(c)
        except Exception as e:  # noqa: BLE001
            out[key] = [] if key != "mangal" else {}
            errors.append(f"{key}: {e}")
    return out
