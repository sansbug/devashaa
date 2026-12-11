"""Two more sets of planetary states: Deeptadi and Lajjitadi.

BPHS Vol I ch.45 vv.7-29 (R. Santhanam's translation, printed pp.450-453,
read from the PAGE IMAGES).

DEEPTADI (vv.7-10). The translation gives a cause for eight states:
exaltation sign Deepta, own sign Swastha, thick friend's sign Pramudita,
friendly sign Santa, neutral's sign Deena, the company of a malefic Vikala,
an enemy's sign Khala, eclipsed by the Sun Kopa. v.10 states no result state
by state: "Depending on such a state of the planet, the house occupied by it
will obtain corresponding effects."

LAJJITADI (vv.11-18, results vv.18-29). Six states, each with its own
conditions, and a result for each.

The conditions overlap and the text ranks none above another, so every state
whose condition is met is listed. Nothing is picked as "the" state.

What is ours, and said so in the payload:
  * Conjunct = in the same sign. Aspected = a FULL sign aspect (ch.26 vv.2-5),
    as in bhava_effects.py. The nodes cast none.
  * Friend, neutral and enemy are the five-fold relation of this chart
    (relationships.py). A bitter enemy counts as an enemy.
  * Benefic and malefic are the natural classes (ch.3 v.11).
  * v.17 reads "conjunct the Sun and is aspected by or conjunct a malefic or is
    aspected by an enemy". We take the Sun's company as needed in every case.
  * Watery signs are the two this edition's ch.4 calls watery: Cancer, Pisces.

What is NOT done:
  * Kopa ("eclipsed by the Sun"): the text gives no orb for it.
  * Dukkhita: the errata (p.483) adds the name to v.7; the translation of
    vv.8-10 gives it no cause.
  * Rahu and Ketu get no state: the text gives the nodes no friendships.
  * Withheld, named and never quoted: v.26 (Lajjita: includes the loss of a
    child), v.29 (Trushita: on sexual conduct), v.22 (children) and v.23 (the
    spouse's death).
"""

from __future__ import annotations

import dhana_bhava
import dignity
import drishti
import relationships as rel

GRAHAS = ("sun", "moon", "mars", "mercury", "jupiter", "venus", "saturn")
NODES = ("rahu", "ketu")
WATERY = (3, 11)

SOURCE = {"id": "bphs", "text": "Bṛhat Parāśara Horā Śāstra", "author": "Parāśara",
          "translator": "R. Santhanam", "tier": "sloka"}

DEEPTADI_ORDER = ("deepta", "swastha", "pramudita", "santa", "deena", "vikala", "khala")
DEEPTADI_CITATION = "BPHS Vol I ch.45 vv.7-10 (printed p.450)"
DEEPTADI_TEXT = ("If a planet is in its exaltation sign, it is in Deeptavastha, in own sign Swastha, in "
                 "thick friend's sign Pramudita, in friendly sign Santa, in neutral's sign Deena, in the "
                 "company of a malefic Vikala, in an enemy's sign Khala, and in being eclipsed by the "
                 "Sun—Kopa. Depending on such a state of the planet, the house occupied by it will "
                 "obtain corresponding effects.")

LAJJITADI_ORDER = ("lajjita", "garvita", "kshudita", "trushita", "mudita", "kshobhita")
LAJJITADI_CITATION = "BPHS Vol I ch.45 vv.11-18 (printed pp.450-451)"
LAJJITADI_TEXT = ("Placed in the 5th house if a planet is associated with a node or with the Sun, Saturn or "
                  "Mars, it is in Lajjitavastha. If a planet is in exaltation or in Moolatrikona, it is "
                  "Garvitavastha. The avastha is Kshudita if the planet is in an enemy's sign, or conjunct an "
                  "enemy or aspected by an enemy or even be in conjunction with Saturn. If a planet is in a "
                  "watery sign and be in aspect to a malefic but not a benefic, the avastha is called "
                  "Trushita. If a planet is in a friendly sign, or conjunct or aspected by a benefic or is "
                  "conjunct Jupiter, it is said to be in Muditavastha. If a planet is conjunct the Sun and is "
                  "aspected by or conjunct a malefic or is aspected by an enemy, it is said to be in "
                  "Kshobhitavastha.")

_P453 = "BPHS Vol I ch.45 v.{v} (printed p.453)"
EFFECTS = {
    "garvita": {"verses": "24", "citation": _P453.format(v=24),
                "text": ("A planet in Garvitavastha will cause happiness through new houses and gardens, "
                         "regalhood, skill in arts, financial gains at all times, and improvement in business.")},
    "mudita": {"verses": "25", "citation": _P453.format(v=25),
               "text": ("A planet in Muditavastha will give residences, clothes, ornaments, happiness from "
                        "lands and wife, happiness from relatives, living in royal palaces, destruction of "
                        "enemies and acquisition of wisdom and learning.")},
    "kshobhita": {"verses": "27", "citation": _P453.format(v=27),
                  "text": ("A planet in Kshobhitavastha will give acute penury, evil disposition, miseries, "
                           "financial debacles, distress to feet and obstruction to income due to royal wrath.")},
    "kshudita": {"verses": "28", "citation": _P453.format(v=28),
                 "text": ("A planet in Kshudhitavastha will cause downfall due to grief and passion, grief on "
                          "account of relatives, physical decline, troubles from enemies, financial distress, "
                          "loss of physical strength and an eclipsed mind due to miseries.")},
}
WITHHELD = {
    "lajjita": {"verses": "26", "citation": _P453.format(v=26), "reason": "child"},
    "trushita": {"verses": "29", "citation": _P453.format(v=29), "reason": "conduct"},
}

# vv.18-23: what the text adds about the house a planet in these states sits in.
V18 = {"verses": "18", "citation": "BPHS Vol I ch.45 v.18 (printed p.451)",
       "text": "The houses occupied by a planet in Kshuditavastha or Kshobhitavastha are destroyed."}
V21 = {"verses": "21", "citation": "BPHS Vol I ch.45 v.21 (printed p.452)",
       "text": ("If a planet posited in the 10th house is in Lajjitavastha, Kshudhitavastha or "
                "Kshobhitavastha, the person will always be subjected to miseries.")}
# Carried under "rule", a key prose.scrub_payload leaves alone: with references
# off that scrubber cuts any clause holding the word "cited", which would break
# this quotation.
CAUTION = {"verses": "19-20", "citation": "BPHS Vol I ch.45 vv.19-20 (printed p.452)",
           "rule": ("The learned should estimate the effects due to a house in the manner cited above (i.e. "
                    "with the help of various kinds of avasthas), after ascertaining the strength and weakness "
                    "(of the various planets). Weak planets cause reduction in good effects while stronger "
                    "ones give greater effects.")}

ENEMY = (rel.SATRU, rel.ADHISATRU)
FRIEND = (rel.MITRA, rel.ADHIMITRA)


def _full_aspect(src: str, src_sign: int, dst_sign: int) -> bool:
    return src not in NODES and src_sign != dst_sign and drishti.graha_drishti(src_sign, dst_sign, src) == 1.0


def evaluate(longitudes: dict[str, float], lagna_rasi: int) -> dict:
    """`longitudes`: graha key -> sidereal longitude, the nodes included when
    known. Returns the two tables; see for_chart for the payload."""
    rasi = {g: int(lon // 30.0) % 12 for g, lon in longitudes.items()}
    seven = {g: rasi[g] for g in GRAHAS if g in rasi}
    waxing = ((longitudes["moon"] - longitudes["sun"]) % 360.0) < 180.0
    nature = dhana_bhava.natural_natures(rasi, waxing)

    def toward(a: str, b: str):
        return rel.compound_relation(a, b, seven[a], seven[b]) if a in seven and b in seven and a != b else None

    deep, laj = [], []
    for g in GRAHAS:
        if g not in seven:
            continue
        s = seven[g]
        house = (s - lagna_rasi) % 12 + 1
        d = dignity.dignity_of(g, longitudes[g]) or {}
        exalt_sign = (d.get("exaltation") or {}).get("sign")
        disp = rel.dispositor_relation(g, s, seven)
        with_me = [o for o in rasi if o != g and rasi[o] == s]
        aspecting = [o for o in GRAHAS if o in seven and o != g and _full_aspect(o, seven[o], s)]

        # --- Deeptadi -------------------------------------------------
        ds = []
        if exalt_sign == s:
            ds.append({"key": "deepta", "why": [{"c": "exalt"}]})
        if disp in (rel.OWN, rel.MOOLATRIKONA):
            ds.append({"key": "swastha", "why": [{"c": "own_sign"}]})
        elif disp == rel.ADHIMITRA:
            ds.append({"key": "pramudita", "why": [{"c": "thick_friend_sign"}]})
        elif disp == rel.MITRA:
            ds.append({"key": "santa", "why": [{"c": "friend_sign"}]})
        elif disp == rel.SAMA:
            ds.append({"key": "deena", "why": [{"c": "neutral_sign"}]})
        mal_with = [o for o in with_me if nature.get(o) == "malefic"]
        if mal_with:
            ds.append({"key": "vikala", "why": [{"c": "with_malefic", "g": o} for o in mal_with]})
        if disp in ENEMY:
            ds.append({"key": "khala", "why": [{"c": "enemy_sign"}]})
        deep.append({"graha": g, "house": house, "states": ds})

        # --- Lajjitadi ------------------------------------------------
        ls = []
        if house == 5:
            w = [o for o in with_me if o in NODES or o in ("sun", "saturn", "mars")]
            if w:
                ls.append({"key": "lajjita", "why": [{"c": "fifth_with", "g": o} for o in w]})
        w = []
        if exalt_sign == s:
            w.append({"c": "exalt"})
        if d.get("state") == "moolatrikona":
            w.append({"c": "mooltrikon"})
        if w:
            ls.append({"key": "garvita", "why": w})
        w = []
        if disp in ENEMY:
            w.append({"c": "enemy_sign"})
        w += [{"c": "with_enemy", "g": o} for o in with_me if toward(g, o) in ENEMY]
        w += [{"c": "aspect_enemy", "g": o} for o in aspecting if toward(g, o) in ENEMY]
        if g != "saturn" and "saturn" in with_me and not any(x.get("g") == "saturn" and x["c"] == "with_enemy" for x in w):
            w.append({"c": "with_saturn"})
        if w:
            ls.append({"key": "kshudita", "why": w})
        mal_asp = [o for o in aspecting if nature.get(o) == "malefic"]
        ben_asp = [o for o in aspecting if nature.get(o) == "benefic"]
        if s in WATERY and mal_asp and not ben_asp:
            ls.append({"key": "trushita", "why": [{"c": "watery_malefic", "g": o} for o in mal_asp]})
        w = []
        if disp in FRIEND:
            w.append({"c": "friend_sign"})
        w += [{"c": "with_benefic", "g": o} for o in with_me if nature.get(o) == "benefic" and o in GRAHAS]
        w += [{"c": "aspect_benefic", "g": o} for o in ben_asp]
        if g != "jupiter" and "jupiter" in with_me and not any(x.get("g") == "jupiter" for x in w):
            w.append({"c": "with_jupiter"})
        if w:
            ls.append({"key": "mudita", "why": w})
        if g != "sun" and "sun" in with_me:
            w = [{"c": "sun_with_malefic", "g": o} for o in with_me if o != "sun" and nature.get(o) == "malefic"]
            w += [{"c": "sun_aspect_malefic", "g": o} for o in mal_asp]
            w += [{"c": "sun_aspect_enemy", "g": o} for o in aspecting
                  if toward(g, o) in ENEMY and o not in mal_asp]
            if w:
                ls.append({"key": "kshobhita", "why": w})
        laj.append({"graha": g, "house": house, "states": ls})
    return {"deeptadi": deep, "lajjitadi": laj}


def for_chart(chart) -> dict:
    """The payload block `analysis.lajjitadi`."""
    lons = {g.key: g.longitude for g in chart.grahas if g.key in GRAHAS + NODES}
    ev = evaluate(lons, chart.lagna_rasi)
    present = {s["key"] for row in ev["lajjitadi"] for s in row["states"]}
    by_state = lambda keys: [r["graha"] for r in ev["lajjitadi"] if any(s["key"] in keys for s in r["states"])]
    house_rules, withheld_rules = [], []
    hit18 = by_state(("kshudita", "kshobhita"))
    if hit18:
        house_rules.append({**V18, "grahas": hit18})
    hit21 = [r["graha"] for r in ev["lajjitadi"] if r["house"] == 10
             and any(s["key"] in ("lajjita", "kshudita", "kshobhita") for s in r["states"])]
    if hit21:
        house_rules.append({**V21, "grahas": hit21})
    if any(r["house"] == 5 and any(s["key"] == "lajjita" for s in r["states"]) for r in ev["lajjitadi"]):
        withheld_rules.append({"verses": "22", "citation": "BPHS Vol I ch.45 v.22 (printed p.452)", "reason": "child"})
    if any(r["house"] == 7 and any(s["key"] in ("kshobhita", "trushita") for s in r["states"]) for r in ev["lajjitadi"]):
        withheld_rules.append({"verses": "23", "citation": "BPHS Vol I ch.45 v.23 (printed p.452)", "reason": "spouse"})
    return {
        "source": SOURCE,
        "deeptadi": {"citation": DEEPTADI_CITATION, "text": DEEPTADI_TEXT, "order": list(DEEPTADI_ORDER),
                     "rows": ev["deeptadi"], "not_evaluated": ["kopa", "dukkhita"]},
        "lajjitadi": {"citation": LAJJITADI_CITATION, "text": LAJJITADI_TEXT, "order": list(LAJJITADI_ORDER),
                      "rows": ev["lajjitadi"],
                      "effects": {k: v for k, v in EFFECTS.items() if k in present},
                      "withheld": {k: v for k, v in WITHHELD.items() if k in present},
                      "house_rules": house_rules, "withheld_rules": withheld_rules,
                      "caution": CAUTION},
    }
