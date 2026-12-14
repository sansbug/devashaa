"""
Sārāvalī of Kalyāṇa Varma, tr. R. Santhanam (Ranjan) — CLASSICAL tier.

Chapter 45, "Effects of Planetary Dignities": each of the seven grahas in its sign of
exaltation, its Mūlatrikoṇa, its own sign, a friend's sign, its sign of fall and an enemy's
sign (vv.1-21½), then the results of TWO TO SEVEN grahas being in the same kind of place at
once (vv.23-45). Read from the PAGE IMAGES of the registered edition (the owner's scan in
C:\\books\\astro, "109734406-46053780-Saravali-Vol-2.pdf", printed pp.736-744 = PDF pp.375-383),
2026-12-14.

Each entry is a short GIST of what the translation prints, in our words: a rendering, never a
reproduction, and never our own translation of the Sanskrit. The whole result is kept, the
unflattering with the flattering. The translator prints these verses in groups (1-4, 5-7½,
8-11 …) and the citation is the group as printed.

Policy renderings (docs/classical-sources-policy.md §5): "wife" → spouse, "female(s)" →
partner(s), "king" / "royal" → the ruler, "his race" → the family line, "men" → people. Disease
and poverty stay as the text's own dated view, not advice.

`sensitive: True` marks an entry that names the loss or lack of a spouse or of loved ones, or
judges the partners. The page shows such an entry WHOLE and only when the reader asks.

THE CHART TEST (`dignities_for`) uses THIS TEXT'S OWN definitions, read from the page images
of Vol 1 (printed pp.34, 50-51):
  3.35-36  the signs of exaltation, and the sign opposite each as the fall;
  3.34     the Mūlatrikoṇa: Leo, Taurus, Aries, Virgo, Sagittarius, Libra, Aquarius, as WHOLE
           signs. This text gives no degrees to divide a sign (BPHS ch.3 vv.51-54 does, and
           the rest of the engine follows BPHS: `dignity.py`). So Mars in Aries is in its
           Mūlatrikoṇa AND in its own sign here, and both verses are returned. The same holds
           for the Moon in Taurus (exaltation and Mūlatrikoṇa) and Mercury in Virgo (all three);
  4.28-31  friend and enemy: the FIVE-FOLD relation of the graha to the lord of its sign, which
           4.31 gives for a birth chart (natural 4.28-29 joined with temporary 4.30). Great
           friend and friend count as "a friend's sign", enemy and great enemy as "an enemy's
           sign". A neutral lord meets no verse: the chapter states none.
OUR READING, declared: the friend / enemy verses are tested only when the sign is not the
graha's own, its exaltation or its fall. The chapter lists those as separate places, and it
does not say that an exalted graha in a friend's sign takes the friend's verse too.

The counts (vv.23-45) use the same tests, over the seven grahas. A graha in its Mūlatrikoṇa
sign is counted for the Mūlatrikoṇa verses and for the own-sign verses.

Verse 22 (the navāṁśa changes the measure) is carried as `NAVAMSA_NOTE`, in our words. It is
not applied to any entry: it states no rule for combining the two.

Rāhu and Ketu: not named by the chapter, not used.
"""
SOURCE = {
    "id": "saravali", "text": "Sārāvalī", "author": "Kalyāṇa Varma",
    "date": "~9-10th c. CE", "translator": "R. Santhanam (Ranjan Publications)",
    "tier": "classical",
}

GRAHAS = ["sun", "moon", "mars", "mercury", "jupiter", "venus", "saturn"]
STATES = ["exalted", "moolatrikona", "own", "friend", "debilitated", "enemy"]

# Sārāvalī 3.35-36 and 3.34 (sign index 0 = Aries … 11 = Pisces), in the order Sun … Saturn.
EXALTATION = {"sun": 0, "moon": 1, "mars": 9, "mercury": 5, "jupiter": 3, "venus": 11, "saturn": 6}
MOOLATRIKONA = {"sun": 4, "moon": 1, "mars": 0, "mercury": 5, "jupiter": 8, "venus": 6, "saturn": 10}
RASI_LORD = ["mars", "venus", "mercury", "moon", "sun", "mercury",
             "venus", "mars", "jupiter", "saturn", "saturn", "jupiter"]

# Sārāvalī 4.28-29, as printed (anything not listed is neutral).
NATURAL = {
    "sun": {"friend": ("jupiter", "mars", "moon"), "enemy": ("venus", "saturn")},
    "moon": {"friend": ("sun", "mercury"), "enemy": ()},
    "mars": {"friend": ("sun", "moon", "jupiter"), "enemy": ("mercury",)},
    "mercury": {"friend": ("venus", "sun"), "enemy": ("moon",)},
    "jupiter": {"friend": ("sun", "moon", "mars"), "enemy": ("venus", "mercury")},
    "venus": {"friend": ("saturn", "mercury"), "enemy": ("moon", "sun")},
    "saturn": {"friend": ("mercury", "venus"), "enemy": ("sun", "moon", "mars")},
}
# 4.30: the other graha in the 12th, 4th, 2nd, 10th, 11th or 3rd is a temporary friend.
TEMP_FRIEND_HOUSES = (2, 3, 4, 10, 11, 12)

G = ("gender",)
H = ("health",)
A = ("archaic",)
S = ("slavery",)
S_SPOUSE = "It names the lack or loss of a spouse, so it is shown only on request."
S_LOVED = "It names the loss of loved ones, so it is shown only on request."
S_PARTNER = "It judges the partners, so it is shown only on request."

BLOCK = {"exalted": "1-4", "moolatrikona": "5-7½", "own": "8-11",
         "friend": "12-14½", "debilitated": "15-18", "enemy": "19-21½"}
COUNT_BLOCK = {"exalted": "23-26", "moolatrikona": "27-31", "own": "32-34½",
               "friend": "35-37½", "debilitated": "38-41", "enemy": "42-45"}


def _e(verses, gist, sensitive=False, classes=(), note=""):
    return {
        "citation": f"Sārāvalī 45.{verses}",
        "gist": gist,
        "adaptation": {"classes": list(classes), "action": "neutralise" if classes else "clean", "note": note},
        "confidence": "page_image",
        "sensitive": sensitive,
    }


def _rows(block, rows):
    out = {}
    for key, row in rows.items():
        gist, *rest = row if isinstance(row, tuple) else (row,)
        out[key] = _e(block, gist, bool(rest and rest[0]),
                      rest[1] if len(rest) > 1 else (), rest[2] if len(rest) > 2 else "")
    return out


# --- vv.1-21½: one graha in one kind of place (printed pp.736-740) -----------------------
DIGNITY = {
    "exalted": _rows(BLOCK["exalted"], {
        "sun": "Fierce, very wealthy, pre-eminent.",
        "moon": "Enjoys sweet food, has superior clothes, gains good ornaments.",
        "mars": "Splendorous, valorous, blameworthy, lives in other places.",
        "mercury": "Intelligent, supreme among the members of the family, a skilful speaker.",
        "jupiter": "Famous, wealthy, learned, honourable, skilful.",
        "venus": "Fond of sports, amusements, music and dance.",
        "saturn": ("An assignment from the ruler, leadership over villages and towns, gain of forest-born grains and of mean partners.",
                   True, G + A, S_PARTNER),
    }),
    "moolatrikona": _rows(BLOCK["moolatrikona"], {
        "sun": "Wealthy, intelligent, skilful.",
        "moon": "Enjoyments and virtues.",
        "mars": "A leader of thieves, adventurous, unkind.",
        "mercury": "Jocular and successful.",
        "jupiter": "Helpful to others, pre-eminent, knows justice.",
        "venus": "A prominent person in the village or town, wealthy, fortunate.",
        "saturn": "Of a good family, wealthy, valorous.",
    }),
    "own": _rows(BLOCK["own"], {
        "sun": "Very fierce, does very great acts.",
        "moon": "Virtuously disposed, very intelligent, beautiful.",
        "mars": "Opulent, impetuous, firm in disposition.",
        "mercury": "A sweet speaker, learned.",
        "jupiter": "Versed in the Vedas and in literature, rich, performs great deeds.",
        "venus": "A farmer and a rich person.",
        "saturn": "Honourable and happy.",
    }),
    "friend": _rows(BLOCK["friend"], {
        "sun": "Firm in friendship, charitable.",
        "moon": "Happy and very honourable.",
        "mars": "Protects the wealth of friends.",
        "mercury": "Skilful, jocular, rich.",
        "jupiter": "Respectable, a performer of famous deeds.",
        "venus": "Fond of friends, rich, adventurous.",
        "saturn": "Depends on others for food, inclined to unethical deeds.",
    }),
    "debilitated": _rows(BLOCK["debilitated"], {
        "sun": ("Servitude, humiliation at the hands of one's own people.", False, S),
        "moon": ("Not very meritorious in acts, sickly, unfortunate.", False, H),
        "mars": "Evils, a distressed mind, meanness.",
        "mercury": "Mean, enmity with cousins and other relatives.",
        "jupiter": ("Dirty, dishonour, utter poverty.", False, H),
        "venus": ("Subordination, loss of the spouse, a crooked disposition.", True, G, S_SPOUSE),
        "saturn": ("A fall into adversity, blameworthy conduct, pennilessness.", False, H),
    }),
    "enemy": _rows(BLOCK["enemy"], {
        "sun": ("Poor, sensually tormented.", False, H),
        "moon": ("Without beauty or brightness, suffers from heart diseases.", False, H),
        "mars": ("Confinement and defeat at the hands of enemies, poverty, distress, misfortunes.", False, H),
        "mercury": ("Without intelligence, many miseries, very poor.", False, H),
        "jupiter": ("A eunuch, without justice and wealth.", False, G + H),
        "venus": ("In service to others, resorts to wrong ways of doing things, very miserable.", False, S),
        "saturn": ("Dirty, distressed by diseases and the like.", False, H),
    }),
}

# --- vv.23-45: two to seven grahas in the same kind of place (printed pp.740-744) ---------
COUNTS = {
    "exalted": _rows(COUNT_BLOCK["exalted"], {
        2: "Rich and famous.",
        3: "Heads a town, wealthy, an army chief.",
        4: ("Rich, honoured by the ruler, of regal disposition.", False, A),
        5: ("Famous, a patron to a ruler, very rich.", False, A),
        6: ("A ruler, charitable, honourable, with many conveyances.", False, A),
        7: ("An emperor who rules the land surrounded by seas.", False, A),
    }),
    "moolatrikona": _rows(COUNT_BLOCK["moolatrikona"], {
        2: ("A householder who adds to the growth of the family line, pre-eminent, famous.", False, G),
        3: ("Quite wealthy, heads a group of people or villages.", False, G),
        4: ("Very wealthy, receives honours from the ruler, dear to all.", False, A),
        5: ("A protector, principal among people, heads an army, a town and the ruler's treasury, a householder, very happy.", False, G + A),
        6: ("Though born among cowherds, has learning, charity and many kinds of wealth, gains a kingdom, famous.", False, A),
        7: ("A ruler with wealth, a spouse, strength and learning, skilful in the branches of learning.", False, G + A),
    }),
    "own": _rows(COUNT_BLOCK["own"], {
        2: ("Important in the family line, honoured by relatives, fortunate.", False, G),
        3: "Growth of the dynasty, which is the birth of children, and gain of wealth, position and fame.",
        4: ("Famous, performs significant acts, leads people and cities.", False, G),
        5: ("Equal to a ruler, with abundant cattle, lands and partners.", False, G + A),
        6: ("Famous titles, abundant wealth, relatives and honours. One born in a ruling family becomes a ruler.", False, A),
        7: ("A ruler of rulers, conquers enemies.", False, A),
    }),
    "friend": _rows(COUNT_BLOCK["friend"], {
        2: "The company of friends, good conduct.",
        3: "Supports relatives, good qualities, pre-eminent.",
        4: "Honours Brahmins and gods, skilful, famous.",
        5: ("Serves the ruler, wealthy, chief among people.", False, G + A),
        6: ("Wide enjoyments, abundant conveyances and wealth, equal to a ruler.", False, A),
        7: ("Many helpers, many conveyances and paraphernalia, a ruler.", False, S + A),
    }),
    "debilitated": _rows(COUNT_BLOCK["debilitated"], {
        2: "Mean in thoughts, very irascible.",
        3: ("Foolish, not virtuous, poor, in service to others.", False, S + H),
        4: ("Indolent, without useful deeds, in service to others.", False, S),
        5: ("Without a house and without a spouse, in service to others.", True, G + S, S_SPOUSE),
        6: "Tormented by fear and labour, emaciated.",
        7: ("Lives by begging, without everything, wears torn robes or wanders without clothes.", False, H),
    }),
    "enemy": _rows(COUNT_BLOCK["enemy"], {
        2: "Miserable, ever fond of quarrels, subjected to humiliation.",
        3: ("Tormented by many expenses and miseries, loses wealth in spite of hard labour.", False, H),
        4: ("At a loss in regard to the near and dear and to wealth.", True, H, S_LOVED),
        5: "Troubled by many evils.",
        6: "Very miserable.",
        7: ("Belongs to a loathsome family, without food, robes and beds.", False, H),
    }),
}

# v.22, in our words.
NAVAMSA_NOTE = {
    "text": "The text adds that the navamsa changes the measure. The good results are full in the "
            "exaltation navamsa. In its own navamsa a planet gives the results of its own sign. "
            "They are moderate in a friend's navamsa and quite little in an enemy's navamsa or the navamsa of fall.",
    "citation": "Sārāvalī 45.22",
}

# Ours: how the chart is tested.
DIGNITY_NOTE = {
    "en": "These verses give the result of a planet in its sign of exaltation, its Mul-Trikon, its own sign, "
          "a friend's sign, its sign of fall or an enemy's sign. "
          "The places are tested by this text's own lists, which use whole signs. "
          "So one sign can be a planet's Mul-Trikon and its own sign at once, and then both verses are shown. "
          "Friend and enemy are the five-fold relation to the lord of the sign. "
          "A planet in a neutral sign meets no verse.",
    "hi": "ये श्लोक बताते हैं कि ग्रह अपनी उच्च राशि, मूल-त्रिकोण, स्वराशि, मित्र की राशि, नीच राशि या शत्रु की राशि में क्या फल देता है। "
          "ये स्थान इसी ग्रंथ की अपनी सूचियों से जाँचे गए हैं, जो पूरी राशि लेती हैं। "
          "इसलिए एक ही राशि किसी ग्रह का मूल-त्रिकोण और स्वराशि दोनों हो सकती है, और तब दोनों श्लोक दिखाए जाते हैं। "
          "मित्र और शत्रु राशि-स्वामी से पंचधा संबंध से तय होते हैं। "
          "सम राशि में बैठे ग्रह के लिए कोई श्लोक नहीं है।",
}


def natural_relation(a: str, b: str) -> str:
    """4.28-29: what `b` is to `a`."""
    row = NATURAL[a]
    return "friend" if b in row["friend"] else "enemy" if b in row["enemy"] else "neutral"


def temporary_relation(a_sign: int, b_sign: int) -> str:
    """4.30: `b` counted from `a` (1 = the same sign)."""
    return "friend" if (b_sign - a_sign) % 12 + 1 in TEMP_FRIEND_HOUSES else "enemy"


def fivefold(a: str, b: str, a_sign: int, b_sign: int) -> str:
    """4.31: great_friend | friend | neutral | enemy | great_enemy, of `b` to `a`.

    The translation prints five of the six pairs. The sixth (a natural friend that is a
    temporary enemy) is the mirror of its case (c), neutral, as BPHS ch.3 vv.57-58 states it."""
    n, t = natural_relation(a, b), temporary_relation(a_sign, b_sign)
    if t == "friend":
        return {"friend": "great_friend", "neutral": "friend", "enemy": "neutral"}[n]
    return {"friend": "neutral", "neutral": "enemy", "enemy": "great_enemy"}[n]


def states_of(graha: str, positions: dict) -> list[dict]:
    """Every place of the chapter that `graha` is in, in the chapter's order.
    Each: {"state", and for friend / enemy "lord", "relation"}."""
    p = positions.get(graha)
    if graha not in EXALTATION or p is None:
        return []
    sign = p["rasi"]
    lord = RASI_LORD[sign]
    exalted = sign == EXALTATION[graha]
    fallen = sign == (EXALTATION[graha] + 6) % 12
    out = []
    if exalted:
        out.append({"state": "exalted"})
    if sign == MOOLATRIKONA[graha]:
        out.append({"state": "moolatrikona"})
    if lord == graha:
        out.append({"state": "own"})
    rel = None
    if lord != graha and not exalted and not fallen:
        q = positions.get(lord)
        if q is not None:
            rel = fivefold(graha, lord, sign, q["rasi"])
    if rel in ("friend", "great_friend"):
        out.append({"state": "friend", "lord": lord, "relation": rel})
    if fallen:
        out.append({"state": "debilitated"})
    if rel in ("enemy", "great_enemy"):
        out.append({"state": "enemy", "lord": lord, "relation": rel})
    return out


def dignities_for(positions: dict) -> dict:
    """The chapter's verses this chart meets.

    `positions` maps graha key -> {"rasi": int}. Returns {"planets": [...], "counts": [...]}:
    a planet row is {graha, sign, state, [lord, relation], entry}; a count row is
    {state, count, grahas, entry} for each kind of place that two or more grahas are in."""
    planets, by_state = [], {s: [] for s in STATES}
    for g in GRAHAS:
        p = positions.get(g)
        if p is None:
            continue
        for st in states_of(g, positions):
            by_state[st["state"]].append(g)
            planets.append({"graha": g, "sign": p["rasi"], **st, "entry": DIGNITY[st["state"]][g]})
    counts = []
    for s in STATES:
        n = len(by_state[s])
        if n >= 2:
            counts.append({"state": s, "count": n, "grahas": by_state[s], "entry": COUNTS[s][n]})
    return {"planets": planets, "counts": counts}
