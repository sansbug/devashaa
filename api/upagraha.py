"""
The non-luminous sub-planets (aprakāśa graha / upagraha), Gulika's group and
Prāṇapada — BPHS Vol I ch.3 vv.61-74 (the calculation) and ch.25 vv.2-87 (their
results in the twelve houses).

Tier: sloka. The English is R. Santhanam's translation, read from the PAGE IMAGES
(Ranjan Publications; printed pp.43-47 and 236-254; PDF page = printed page - 1)
on 2026-12-11. The scan's OCR layer was used only to find the pages. Printer's
slips repaired: v.6 "deviod" → "devoid"; v.13 "vives" → "vices"; v.46 "perform,
penance" → "perform penance"; v.57 "blame others' will lack" → "blame others,
will lack"; v.67 "splenorous" → "splendorous". The translator's Notes are NOT
registered: only the verses. The Sanskrit on the same pages is not re-translated.

THE CALCULATION, as the verses state it
  * vv.61-64 (p.43): Dhooma = Sun + 4 signs 13°20′. Vyatipata = 12 signs − Dhooma.
    Parivesha (Paridhi) = Vyatipata + 6 signs. Chapa (Indra Dhanus) = 12 signs −
    Parivesha. Upaketu (Dhwaja, Sikhi) = Chapa + 16°40′. Upaketu + 1 sign = the Sun.
    ⚠ The translator's NOTE on the same page tabulates Vyatipata as "Dhooma +
    53°20′" and Chapa as "Parivesha − 53°20′". That table disagrees with the verse
    it explains (its own last line, Upaketu + 30° = Sun, holds only by the verse).
    The verse is followed here.
  * vv.66-69 (pp.44-45): the day (sunrise to sunset) is cut in eight equal parts.
    The first goes to the weekday's lord, the rest follow in weekday order, the
    eighth has no lord. The night (sunset to the next sunrise) is cut the same way,
    beginning from the FIFTH weekday lord. Saturn's part is Gulika, the Sun's Kala,
    Mars's Mrityu, Jupiter's Yamaghantaka, Mercury's Ardhaprahara.
  * v.70 (p.46): "The degree ascending at the time of start of Gulika's portion
    … will be the longitude of Gulika at a given place." The START is used for all
    five. (The translator notes that some authorities use the END; not followed.)
  * vv.71-74 (pp.46-47): Pranapada = the time from sunrise in vighatikas, divided
    by 15, read as signs and degrees, added to the Sun: as it is for a movable
    sign, + 240° for a fixed sign, + 120° for a dual sign. One vighatika is 24
    seconds, so six minutes of clock time are one sign.

WHAT IS OURS (not in the verses)
  * Sunrise and sunset are the centre of the Sun's disc with refraction, the same
    events shadbala_context uses, so the weekday here and there cannot disagree.
    Another program's Gulika can differ by a degree or two for that reason alone.
  * Houses are whole-sign from the Lagn, as everywhere in this engine.
  * THE SUNRISE CROSS-CHECK. Pranapada moves 5° a minute, one sign in six minutes;
    Gulika's group moves with the Lagn. The two usual sunrises (disc centre with
    and without refraction) are about three minutes apart. Each time-based point
    is computed with both. When they disagree on the SIGN the point is marked
    `uncertain` and its ch.25 verse is not stated (reference chart: Pranapada is
    Aquarius 9° by one and Capricorn 24° by the other; Parashara's Light prints
    Capricorn 24°17′).

WHAT IS NOT REGISTERED, and why
  * ch.3 v.65 (a sub-planet with the Sun, the Moon or the Lagn harms the dynasty,
    longevity, wisdom): a lifespan verse (CLAUDE.md rule 2).
  * ch.3 v.74's "auspicious / inauspicious birth" verdict: a verdict on the birth
    itself, with nothing a reader can do about it. Pranapada's house is shown.
  * ch.25 verses that state a lifespan (66, 79), sexual conduct or a spouse's
    leaving or loss (3, 5, 8, 13, 20, 45, 49, 56, 61, 68): listed in WITHHELD with
    the reason, never shown. A verse is whole or absent, never trimmed.
  * Kala, Mrityu, Ardhaprahara and Yamaghantaka: ch.25 gives them no results. Their
    places are facts of the chart only.
  * The dignity table in the Notes (p.45-46) is from a Tamil Jatakalankaram, not
    from Parāśara: not used.
"""
from __future__ import annotations

from datetime import datetime, date

import swisseph as swe

import vedic
import shadbala_context

SOURCE = {"id": "bphs", "text": "Bṛhat Parāśara Horā Śāstra", "author": "Parāśara",
          "translator": "R. Santhanam", "tier": "sloka"}

CALC_CITATION = {
    "dhooma_group": "BPHS Vol I ch.3 vv.61-64 (printed p.43)",
    "gulika_group": "BPHS Vol I ch.3 vv.66-70 (printed pp.44-46)",
    "pranapada": "BPHS Vol I ch.3 vv.71-74 (printed pp.46-47)",
}

# weekday order, 0 = Sunday; the name each lord's portion carries (vv.66-69).
WEEKDAY_LORD = ("sun", "moon", "mars", "mercury", "jupiter", "venus", "saturn")
PORTION_NAME = {"sun": "kala", "mars": "mrityu", "mercury": "ardhaprahara",
                "jupiter": "yamaghantaka", "saturn": "gulika"}

DHOOMA_ORDER = ("dhooma", "vyatipata", "paridhi", "chapa", "dhwaja")
KALAVELA_ORDER = ("gulika", "kala", "mrityu", "yamaghantaka", "ardhaprahara")

NAMES = {
    "dhooma": ("Dhooma", "धूम"), "vyatipata": ("Vyatipata", "व्यतीपात"),
    "paridhi": ("Paridhi (Parivesha)", "परिधि (परिवेष)"),
    "chapa": ("Chapa (Indra Dhanus)", "चाप (इंद्रधनुष)"),
    "dhwaja": ("Dhwaja (Upaketu)", "ध्वज (उपकेतु)"),
    "gulika": ("Gulika (Mandi)", "गुलिक (मांदि)"), "kala": ("Kala", "काल"),
    "mrityu": ("Mrityu", "मृत्यु"), "yamaghantaka": ("Yamaghantaka", "यमघंटक"),
    "ardhaprahara": ("Ardhaprahara", "अर्धप्रहर"), "pranapada": ("Pranapada", "प्राणपद"),
}


# ── the calculation ──────────────────────────────────────────────────────────
def dhooma_group(sun_longitude: float) -> dict[str, float]:
    """vv.61-64. Sidereal longitudes in degrees."""
    dhooma = (sun_longitude + 133.0 + 20.0 / 60.0) % 360.0
    vyatipata = (360.0 - dhooma) % 360.0
    paridhi = (vyatipata + 180.0) % 360.0
    chapa = (360.0 - paridhi) % 360.0
    dhwaja = (chapa + 16.0 + 40.0 / 60.0) % 360.0
    return {"dhooma": dhooma, "vyatipata": vyatipata, "paridhi": paridhi,
            "chapa": chapa, "dhwaja": dhwaja}


def portion_lords(weekday: int, is_day: bool) -> list[str | None]:
    """vv.66-69. The eight parts' lords, in order; the eighth has none. By day
    the first part is the weekday lord's, by night the fifth weekday lord's."""
    start = weekday if is_day else (weekday + 4) % 7
    return [WEEKDAY_LORD[(start + i) % 7] for i in range(7)] + [None]


def portion_starts(span_start: float, span_end: float, weekday: int, is_day: bool) -> dict[str, float]:
    """Start (same unit as the inputs) of each of the five named portions."""
    step = (span_end - span_start) / 8.0
    out = {}
    for i, lord in enumerate(portion_lords(weekday, is_day)):
        if lord in PORTION_NAME:
            out[PORTION_NAME[lord]] = span_start + i * step
    return out


def pranapada(sun_longitude: float, minutes_from_sunrise: float) -> float:
    """vv.71-74. 15 vighatikas (6 minutes) = one sign, so one minute = 5°."""
    add = (0.0, 240.0, 120.0)[int(sun_longitude // 30.0) % 3]   # movable, fixed, dual
    return (sun_longitude + add + minutes_from_sunrise * 5.0) % 360.0


def _lagna_at(jd_ut: float, latitude: float, longitude_east: float) -> float:
    _, ascmc = swe.houses_ex(jd_ut, latitude, longitude_east, b"W", swe.FLG_SIDEREAL)
    return ascmc[0] % 360.0


def _point(key: str, lon: float, lagna_rasi: int) -> dict:
    rasi = int(lon // 30.0) % 12
    return {"key": key, "name": NAMES[key][0], "name_hi": NAMES[key][1],
            "longitude": round(lon, 4), "rasi": rasi, "degree": round(lon % 30.0, 4),
            "house": (rasi - lagna_rasi) % 12 + 1}


def _sun_events(jd_ut: float, geopos, extra_flag: int = 0):
    """(sunrise, sunset, next sunrise) with sunrise ≤ birth < next. As
    shadbala_context._sun_events, with an optional extra rise/set flag."""
    rise = swe.CALC_RISE | swe.BIT_DISC_CENTER | extra_flag
    sett = swe.CALC_SET | swe.BIT_DISC_CENTER | extra_flag
    ros = shadbala_context._rise_or_set
    s = ros(jd_ut - 1.2, rise, geopos)
    for _ in range(4):
        nxt = ros(s + 0.5, rise, geopos)
        if nxt > jd_ut:
            return s, ros(s, sett, geopos), nxt
        s = nxt
    raise shadbala_context.ShadbalaUnavailable("could not bracket the birth between two sunrises")


def _longitudes(jd_ut, latitude, longitude_east, local_dt, sun_longitude, extra_flag=0):
    geopos = (longitude_east, latitude, 0.0)
    sunrise, sunset, next_sunrise = _sun_events(jd_ut, geopos, extra_flag)
    is_day = sunrise <= jd_ut < sunset
    jd_local_naive = swe.julday(local_dt.year, local_dt.month, local_dt.day,
                                local_dt.hour + local_dt.minute / 60.0 + local_dt.second / 3600.0,
                                swe.GREG_CAL)
    y, m, d, _h = swe.revjul(sunrise + (jd_local_naive - jd_ut), swe.GREG_CAL)
    weekday = (date(int(y), int(m), int(d)).weekday() + 1) % 7      # 0 = Sunday, from the anchor sunrise
    span = (sunrise, sunset) if is_day else (sunset, next_sunrise)
    starts = portion_starts(span[0], span[1], weekday, is_day)
    lons = dict(dhooma_group(sun_longitude))
    for k in KALAVELA_ORDER:
        lons[k] = _lagna_at(starts[k], latitude, longitude_east)
    lons["pranapada"] = pranapada(sun_longitude, (jd_ut - sunrise) * 1440.0)
    return lons, is_day, weekday


def positions_for(jd_ut: float, latitude: float, longitude_east: float, local_dt: datetime,
                  sun_longitude: float, lagna_rasi: int) -> dict:
    """Every sub-planet's place for a birth. No clock time is returned: the result
    rides in `analysis`, which a shared link carries without the birth details.

    The time-based points (Gulika's group, Pranapada) are computed twice: with
    this engine's sunrise (disc centre, refraction) and with the geometric one
    (disc centre, no refraction). When the two put a point in different signs it
    is marked `uncertain` and carries `alt_rasi` / `alt_house`: the verses say
    "sunrise" and do not say which, so its house result is not stated."""
    vedic._configure_thread()
    lons, is_day, weekday = _longitudes(jd_ut, latitude, longitude_east, local_dt, sun_longitude)
    try:
        alt, _d, _w = _longitudes(jd_ut, latitude, longitude_east, local_dt, sun_longitude,
                                  swe.BIT_NO_REFRACTION)
    except Exception:  # noqa: BLE001 — the cross-check must not cost the places
        alt = {}

    points = []
    for group, keys in (("dhooma", DHOOMA_ORDER), ("gulika", KALAVELA_ORDER), ("pranapada", ("pranapada",))):
        cite = CALC_CITATION["pranapada" if group == "pranapada" else group + "_group"]
        for k in keys:
            pt = {**_point(k, lons[k], lagna_rasi), "group": group, "citation": cite, "uncertain": False}
            if group != "dhooma" and k in alt:
                ar = int(alt[k] // 30.0) % 12
                if ar != pt["rasi"]:
                    pt.update(uncertain=True, alt_rasi=ar, alt_house=(ar - lagna_rasi) % 12 + 1)
            points.append(pt)
    return {"points": points, "is_day": is_day, "weekday": weekday,
            "portion_lords": portion_lords(weekday, is_day)}


# ── ch.25: the results in the twelve houses ──────────────────────────────────
# first verse of each body's twelve; verse = first + house − 1.
FIRST_VERSE = {"dhooma": 2, "vyatipata": 14, "paridhi": 26, "chapa": 38,
               "dhwaja": 50, "gulika": 62, "pranapada": 74}

PAGE = {}
for _vs, _p in (((2, 3), 237), (range(4, 10), 238), (range(10, 16), 239), (range(16, 22), 240),
                (range(22, 28), 241), (range(28, 34), 242), (range(34, 40), 243), (range(40, 46), 244),
                (range(46, 52), 245), (range(52, 58), 246), (range(58, 63), 247), (range(63, 66), 248),
                (range(66, 69), 249), (range(69, 72), 250), (range(72, 76), 251), (range(76, 82), 252),
                (range(82, 88), 253)):
    for _v in _vs:
        PAGE[_v] = _p

TEXT = {
    2: "If Dhuma is in the ascendant, the native will be valiant, endowed with beautiful eyes, stupefied in disposition, unkind, wicked and highly short-tempered.",
    3: "If Dhuma is in the 2nd, the native will be sickly, wealthy, devoid of a limb, will incur humiliation at royal level, be dullwitted and be a eunuch.",
    4: "If Dhuma is in the 3rd, the native will be intelligent, very bold, delighted, eloquent, and be endowed with men and wealth.",
    5: "If Dhuma is in the 4th, the native will be grieved on account of being given up by his female but will be learned in all sastras.",
    6: "If Dhuma is in the 5th, the native will have limited progeny, be devoid of wealth, be great, will eat anything and be bereft of friends and Mantras.",
    7: "If Dhuma is in the 6th, the native will be strong, will conquer his enemies, be very brilliant, famous and free from diseases.",
    8: "If Dhuma is in the 7th, the native will be penniless, be ever sensuous, skilful in going to others' females and be always devoid of brilliance.",
    9: "If Dhuma is in the 8th, the native will be bereft of courage but be enthusiastic, be truthful, disagreeable, hard-hearted and selfish.",
    10: "If Dhuma is in the 9th, the native will be endowed with sons and fortunes, be rich, honourable, kind, religious and well disposed to his relatives.",
    11: "If Dhuma is in the 10th, the native will be endowed with sons and fortunes, be delighted, intelligent, happy and truthful.",
    12: "If Dhuma is in the 11th, the native will be endowed with wealth, grains and gold, be beautiful, will have knowledge of arts, be modest and be skilful in singing.",
    13: "If Dhuma is in the 12th, the native will be morally fallen, will indulge in sinful acts, be interested in others' wives, addicted to vices, unkind and crafty.",
    14: "If Vyatipata (also known in short as Pata) is in the ascendant, the native will be troubled by miseries, be cruel, will indulge in destructive acts, be foolish and will be ill-disposed to his relatives.",
    15: "If Vyatipata is in the 2nd, the native will be morally crooked, be bilious, will enjoy pleasures, be unkind but grateful, be wicked and sinful.",
    16: "If Vyatipata is in the 3rd, the native will be firm in disposition, be a warrior, be liberal, very rich, dear to king, and be head of an army.",
    17: "If Vyatipata is in the 4th, the native will be endowed with relatives etc. but not sons and fortunes.",
    18: "If Vyatipata is in the 5th, the native will be poor, be charming in appearance, will have imbalances of phlegm, bile and wind, be hard-hearted and shameless.",
    19: "If Vyatipata is in the 6th, the native will destroy his enemies, be physically mighty, skilful in use of all kinds of weapons and in arts, and be peaceful in disposition.",
    20: "If Vyatipata is in the 7th, the native will be bereft of wealth, wife and sons, will subdue to females, be miserable, sensuous, shameless and friendly to others.",
    21: "If Vyatipata is in the 8th, the native will have deformity of eyes, be ugly, unfortunate, spiteful to Brahmins and be troubled by disorders of blood.",
    22: "If Vyatipata is in the 9th, the native will have many kinds of business and many friends, be very learned, well-disposed to his wife and be eloquent.",
    23: "If Vyatipata is in the 10th, the native will be rich, religious, peaceful, skilful in religious acts, very learned and farsighted.",
    24: "If Vyatipata is in the 11th, the native will be extremely opulent, be honourable, truthful, firm in policy, endowed with many horses and be interested in singing.",
    25: "If Vyatipata is in the 12th, the native will be given to anger, associated with many activities, disabled, irreligious and will hate his own relatives.",
    26: "If Paridhi is in the ascendant, the native will be learned, truthful, peaceful, rich, endowed with sons, pure, charitable and dear to elders.",
    27: "If Paridhi is in the 2nd, the native will be wealthy, charming, will enjoy pleasures, be happy, very religious and be a lord.",
    28: "If Paridhi is in the 3rd, the native will be fond of his wife, be very charming, pious, well disposed to his men, be a servant and be respectful of his elders.",
    29: "If Paridhi is in the 4th, the native will be wonder-struck, helpful to enemies as well, kind, endowed with everything and be skilful in singing.",
    30: "If Paridhi is in the 5th, the native will be affluent, virtuous, splendorous, affectionate, religious and dear to his wife.",
    31: "If Paridhi is in the 6th, the native will be famous and wealthy, be endowed with sons and pleasures, be helpful to all and will conquer his enemies.",
    32: "If Paridhi is in the 7th, the native will have limited number of children, be devoid of happiness, be of mediocre intelligence, very hard-hearted, and will have a sickly wife.",
    33: "If Paridhi is in the 8th, the native will be spiritually disposed, peaceful, strong-bodied, firm in decision, religious and gentle.",
    34: "If Paridhi is in the 9th, the native will be endowed with sons, be happy, brilliant, very affluent, be devoid of excessive passion, be honourable and be happy with even an iota.",
    35: "If Paridhi is in the 10th, the native will be versed in arts, will enjoy pleasures, be strong-bodied, and be learned in all sastras.",
    36: "If Paridhi is in the 11th, the native will enjoy pleasures through women, be virtuous, intelligent, dear to his people and will suffer disorders of digestive fire.",
    37: "If Paridhi is in the 12th, the native will always be a spendthrift, be miserable, firm and will dishonour elders.",
    38: "If Chapa is in the ascendant, the native will be endowed with wealth, grains and gold, be grateful, agreeable and devoid of all afflictions.",
    39: "If Chapa is in the 2nd, the native will speak affably, be very rich, modest, learned, charming and religious.",
    40: "If Chapa is in the 3rd, the native will be a miser, be versed in many arts, will indulge in thieving, be devoid of some limb and be unfriendly.",
    41: "If Chapa is in the 4th, the native will be happy, endowed with quadrupeds, wealth, grains etc., be honoured by the king and be devoid of sickness.",
    42: "If Chapa is in the 5th, the native will be splendorous, far-sighted, pious, affable and will acquire prosperity in all his undertakings.",
    43: "If Chapa is in the 6th, the native will destroy his enemies, be happy, affectionate, pure and will achieve plentifulness in all his undertakings.",
    44: "If Chapa is in the 7th, the native will be wealthy, endowed with all virtues, learned in sastras, religious, and agreeable.",
    45: "If Chapa is in the 8th, the native will be interested in other's jobs, be cruel, interested in other's wives and be defective limbed.",
    46: "If Chapa is in the 9th, the native will perform penance, will take to religious observations, be highly learned, and be famous among men.",
    47: "If Chapa is in the 10th, the native will be endowed with many sons, abundant wealth, cows, buffaloes etc. and will be famous among men.",
    48: "If Chapa is in the 11th, the native will be gainful, free from diseases, very fiery in disposition, affectionate to his wife and will have knowledge of mantras and weapons (or missiles).",
    49: "If Chapa is in the 12th the native will be wicked, very honourable, evil in disposition, shameless, will go to other's females and be ever poor.",
    50: "If Dhwaja is in the ascendant, the native will be skilful in all branches of learning, be happy, efficient in speech, agreeable and be very affectionate.",
    51: "If Dhwaja is in the 2nd, the native will be a good and affable speaker, be splendorous, will write poetry, be scholarly, honourable, modest and endowed with conveyances.",
    52: "If Dhwaja is in the 3rd, the native will be miserly, cruel in acts, thin-bodied, poor and will incur severe diseases.",
    53: "If Dhwaja is in the 4th, the native will be charming, very virtuous, gentle, interested in Vedas and be always happy.",
    54: "If Dhwaja is in the 5th, the native will be happy, will enjoy pleasures, be versed in arts, skilled in expedients, intelligent, eloquent and will respect elders.",
    55: "If Dhwaja is in the 6th, the native will be ominous for maternal relatives, will win over his enemies, be endowed with many relatives, valiant, splendorous and skilful.",
    56: "If Dhwaja is in the 7th, the native will be interested in gambling, be sensuous, will enjoy pleasures and will befriend prostitutes.",
    57: "If Dhwaja is in the 8th, the native will be interested in base acts, be sinful, shameless, will blame others, will lack in marital happiness and will take others' side.",
    58: "If Dhwaja is in the 9th, the native will wear (religious) badges, be delighted, helpfully disposed to all and be skilled in religious deeds.",
    59: "O Brahmin, if Dhwaja is in the 10th, the native will be endowed with happiness and fortunes, be fond of females, be charitable and will befriend Brahmins.",
    60: "If Dhwaja is in the 11th, the native will ever acquire gains, be very religious, honourable, affluent, fortunate, valiant and skilled in sacrificial rites.",
    61: "If Dhwaja is in the 12th, the native will be interested in sinful acts, be valiant, untrustworthy, unkind, interested in others' females and be short-tempered.",
    62: "If Gulika is in the ascendant, the native will be afflicted by diseases, be lustful, sinful, crafty, wicked and very miserable.",
    63: "If Gulika is in the 2nd, the native will be unsightly in appearance, miserable, mean, given to vices, shameless and penniless.",
    64: "If Gulika is in the 3rd, the native will be charming in appearance, will head a village, be fond of virtuous men, and be honoured by the king.",
    65: "If Gulika is in the 4th, the native will be sickly, devoid of happiness, sinful and afflicted due to windy and bilious excesses.",
    66: "If Gulika is in the 5th, the native will not be praise-worthy, be poor, short-lived, spiteful, mean, be a eunuch, be subdued by his wife and be a heterodox.",
    67: "If Gulika is in the 6th, the native will be devoid of enemies, be strong-bodied, splendorous, liked by his wife, enthusiastic, very friendly and helpful in disposition.",
    68: "If Gulika is in the 7th, the native will subdue to his spouse, be sinful, will go to others' females, be emaciated, devoid of friendship and will live on wife's (or a female's) wealth.",
    69: "If Gulika is in the 8th, the native will be troubled by hunger, be miserable, cruel, very much short-tempered, very unkind, poor and bereft of good qualities.",
    70: "If Gulika is in the 9th, the native will undergo many ordeals, be emaciated, will perform evil acts, be very unkind, sluggish and be a tale-bearer.",
    71: "If Gulika is in the 10th, the native will be endowed with sons, be happy, will enjoy many things, be fond of worshipping gods and fire and will practise meditation and religion.",
    72: "If Gulika is in the 11th, the native will enjoy women of class, be a leader of men, be helpful to his relatives, be short in stature and be an emperor.",
    73: "If Gulika is in the 12th, the native will indulge in base deeds, be sinful, defective-limbed, unfortunate, indolent, and will join mean people.",
    74: "If Pranapada is in the ascendant, the native will be weak, sickly, dumb, lunatic, dullwitted, defective-limbed, miserable and emaciated.",
    75: "If Pranapada is in the 2nd, the native will be endowed with abundant grains (rice, wheat etc.), abundant wealth, abundant attendants, abundant children and be fortunate.",
    76: "If Pranapada is in the 3rd, the native will be injurious, (or mischievous), proud, hard-hearted, very dirty and be devoid of respect for elders.",
    77: "If Pranapada is in the 4th, the native will be happy, friendly, attached to females and elders, soft and truthful.",
    78: "If Pranapada is in the 5th, the native will be happy, will do good acts, be kind, and very affectionate.",
    79: "If Pranapada is in the 6th, the native will be subdued by his relatives and enemies, be sharp, will have defective digestive fire, be wicked, sickly, affluent and shortlived.",
    80: "If Pranapada is in the 7th, the native will be green-eyed, ever libidinous, fierce in appearance, be not worth respect and be ill-disposed.",
    81: "If Pranapada is in the 8th, the native will be afflicted by diseases, be troubled and will incur misery on account of the king, relatives, servants and sons.",
    82: "If Pranapada is in the 9th, the native will be endowed with sons, be very rich, fortunate, charming, will serve others and be not wicked but be skilful.",
    83: "If Pranapada is in the 10th, the native will be heroic, intelligent, skilful, be an expert in carrying out royal orders, and will worship gods.",
    84: "If Pranapada is in the 11th, the native will be famous, virtuous, learned, wealthy, fair-complexioned and attached to mother.",
    85: "If Pranapada is in the 12th, the native will be mean, wicked, defective-limbed, will hate Brahmins and relatives and will suffer from eye diseases or be one-eyed.",
}

# vv.86-87 (p.253): the sage's own instruction on how to use the chapter.
CAUTION = {
    "text": ("O Brahmin, these are the effects for Dhooma etc. (and Pranapada ascendant). Before declaring "
             "these results, the effects of the Sun and other planets should be wisely conceived by their "
             "positions, relations and aspects apart from their strength or weakness."),
    "citation": "BPHS Vol I ch.25 vv.86-87 (printed p.253)",
}

_LIFE = "states a lifespan"
_SEX = "on sexual conduct or a spouse leaving or lost"
WITHHELD = {3: _SEX, 5: _SEX, 8: _SEX, 13: _SEX, 20: _SEX, 45: _SEX, 49: _SEX, 56: _SEX,
            61: _SEX, 66: _LIFE, 68: _SEX, 79: _LIFE}

UNCERTAIN_REASON = {
    "en": ("Two usual definitions of sunrise put this point in different houses. "
           "The text does not say which sunrise it means. No result is stated."),
    "hi": ("सूर्योदय की दो प्रचलित परिभाषाओं से यह बिंदु अलग-अलग भाव में आता है। "
           "ग्रंथ यह नहीं बताता कि कौन-सा सूर्योदय लेना है। इसलिए कोई फल नहीं बताया गया।"),
}

HI_ORD = ["", "पहले", "दूसरे", "तीसरे", "चौथे", "पाँचवें", "छठे", "सातवें", "आठवें", "नौवें", "दसवें", "ग्यारहवें", "बारहवें"]
_EN_ORD = ["", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th", "10th", "11th", "12th"]


def verse_for(key: str, house: int) -> int:
    return FIRST_VERSE[key] + house - 1


def citation_for(verse: int) -> str:
    return f"BPHS Vol I ch.25 v.{verse} (printed p.{PAGE[verse]})"


def effects(points: list[dict]) -> dict:
    """The ch.25 verse for each sub-planet's house, whole; a withheld verse is
    named with its reason and never quoted."""
    matches, withheld, uncertain = [], [], []
    for p in points:
        k = p["key"]
        if k not in FIRST_VERSE:
            continue
        h = p["house"]
        v = verse_for(k, h)
        why = {"en": f"{p['name']} is in your {_EN_ORD[h]} house.",
               "hi": f"{p['name_hi']} आपके {HI_ORD[h]} भाव में है।"}
        if p.get("uncertain"):
            uncertain.append({"key": k, "house": h, "alt_house": p["alt_house"], "reason": UNCERTAIN_REASON})
            continue
        if v in WITHHELD:
            withheld.append({"key": k, "house": h, "chapter": 25, "verse": v,
                             "citation": citation_for(v), "reason": WITHHELD[v]})
            continue
        matches.append({"key": k, "house": h, "chapter": 25, "verse": v,
                        "citation": citation_for(v), "text": TEXT[v], "why": why})
    return {"source": SOURCE, "registered": len(TEXT) - len(WITHHELD), "matches": matches,
            "withheld": withheld, "uncertain": uncertain, "caution": CAUTION}


def for_chart(chart: "vedic.VedicChart") -> dict:
    """Places and ch.25 results for a computed chart."""
    sun = next(g for g in chart.grahas if g.key == "sun")
    local_dt = datetime.strptime(chart.local_time, "%Y-%m-%d %H:%M:%S")
    pos = positions_for(chart.jd_ut, chart.latitude, chart.longitude, local_dt,
                        sun.longitude, chart.lagna_rasi)
    return {
        "points": pos["points"],
        "effects": effects(pos["points"]),
        "notes": {
            "method": ("Places follow the verses of BPHS ch.3. Gulika and its group are the Lagn rising "
                       "at the START of each portion (v.70)."),
            "sunrise": ("Sunrise and sunset are the centre of the Sun's disc with refraction. "
                        "That choice is ours. Another program can differ by a degree or two."),
            "no_results": ("The text gives no house results for Kala, Mrityu, Ardhaprahara and "
                           "Yamaghantaka. Their places are facts of the chart only."),
        },
    }
