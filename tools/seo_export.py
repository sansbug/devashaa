"""Export the cited data the static learning pages are built from.

The /learn and /tools pages (web/seo/build.mjs) are plain HTML made at build time. Their
facts come from the engine's own registered modules, never retyped by hand, so a page and
the engine can never disagree. Run after any of these modules changes:

    PYTHONUTF8=1 .venv/Scripts/python.exe tools/seo_export.py

It writes web/seo/data.json (committed: the frontend build has no Python).
"""
from __future__ import annotations

import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(ROOT, "api"))

import ashtakavarga  # noqa: E402
import ashtakoota_rules as AK  # noqa: E402
import avastha  # noqa: E402
import dasha_effects  # noqa: E402
import dignity  # noqa: E402
import functional  # noqa: E402
import karakas  # noqa: E402
import vargas  # noqa: E402
import drishti  # noqa: E402
import motion  # noqa: E402
import nakshatra_attrs as N  # noqa: E402
import rasis  # noqa: E402
import relationships as REL  # noqa: E402
import nakshatra_birth_rules as NB  # noqa: E402
import saravali_dignity_rules as SD  # noqa: E402
import varga_rules  # noqa: E402
import vedic  # noqa: E402
import vimshottari  # noqa: E402

ARC = 360.0 / 27


def nakshatras():
    order = [k for k, _, _ in vimshottari.VIMSHOTTARI]   # ketu first = Ashwini's lord
    out = []
    for i in range(27):
        start = i * ARC
        end = start + ARC
        signs = sorted({int(start // 30), int((end - 1e-9) // 30)})
        padas = []
        for p in range(4):
            a = start + p * ARC / 4
            padas.append({"pada": p + 1, "start": round(a, 4), "sign": int(a // 30)})
        hs = NB.HORA_SARA[i]
        bj = NB.BRIHAT_JATAKA[i]
        out.append({
            "index": i, "name": NB.NAMES[i],
            "start": round(start, 4), "end": round(end, 4), "signs": signs, "padas": padas,
            "lord": order[i % 9],
            "deity": vedic.NAKSHATRAS[i][2],
            "gana": AK.GANA_OF_NAK[i], "yoni": AK.YONI_OF_NAK[i], "nadi": AK.NADI_OF_NAK[i],
            "hora_sara": {"citation": hs["citation"], "gist": hs["gist"], "sensitive": hs["sensitive"],
                          "note": hs["adaptation_note"]},
            "brihat_jataka": (None if bj is None else
                              {"citation": bj["citation"], "gist": bj["gist"], "note": bj["adaptation_note"]}),
        })
    return out


def planets():
    """BPHS Vol I ch.3, as registered in dignity.py / dhana_bhava.py. Nothing else of ch.3 is registered yet."""
    out = {}
    for g in ("sun", "moon", "mars", "mercury", "jupiter", "venus", "saturn"):
        ex, de, mt = dignity.EXALTATION[g], dignity.DEBILITATION[g], dignity.MOOLATRIKONA[g]
        out[g] = {"exaltation": list(ex), "debilitation": list(de), "moolatrikona": list(mt),
                  "moolatrikona_unverified": g in dignity.MOOLATRIKONA_UNVERIFIED,
                  "owns": [s for s in range(12) if dignity.RASI_LORD[s] == g],
                  "natural": dignity.NATURAL_RELATIONS[g]}
    return out


def raashis():
    out = []
    for s in range(12):
        r = rasis.rasi(s)
        out.append({"sign": s, "lord": r["lord"], "modality": r["modality"]["value"],
                    "gender": r["gender"]["value"], "limb": r["kalapurusha_limb"]["value"],
                    "attrs": {k: {"value": v["value"], "src": v["src"]} for k, v in r["attributes"].items()
                              if k != "varna"},   # caste classes are left out (classical-sources-policy §5)
                    "exalts": r["dignities"]["exaltation"], "falls": r["dignities"]["debilitation"]})
    return out


# BPHS Vol I ch.29's standard nativity, the book's own worked chart (pinned in api/test_karakas.py):
# Vrishchik Lagn, longitudes from the ch.29 table. A published example, never a reader's chart.
EXAMPLE_LAGNA = 7
EXAMPLE = {"sun": 37 + 12/60 + 18/3600, "moon": 27 + 35/60 + 46/3600, "mars": 96 + 18/60 + 46/3600,
           "mercury": 14 + 54/60 + 13/3600, "jupiter": 116 + 7/60 + 13/3600, "venus": 27 + 17/60 + 50/3600,
           "saturn": 63 + 9/60 + 41/3600, "rahu": 97 + 37/60 + 6/3600, "ketu": 277 + 37/60 + 6/3600}


def example():
    L = EXAMPLE_LAGNA
    sign = {g: int(x // 30) for g, x in EXAMPLE.items()}
    house = {g: (s - L) % 12 + 1 for g, s in sign.items()}
    grahas = {}
    for g, x in EXAMPLE.items():
        d = dignity.dignity_of(g, x)
        nk = vedic._nakshatra_of(x)
        aspects = []
        if g not in ("rahu", "ketu"):
            for h in range(1, 13):
                f = drishti.graha_drishti(sign[g], (sign[g] + h - 1) % 12, g)
                if f >= 1.0:
                    aspects.append((sign[g] + h - 1 - L) % 12 + 1)
        b = avastha.baladi(x)
        grahas[g] = {"lon": x, "sign": sign[g], "house": house[g], "deg": x % 30,
                     "stage": b.get("state"), "grade": b.get("grade"),
                     "state": d["state"] if d else None, "d9": vargas.d9_navamsa(sign[g], x % 30),
                     "nakshatra": nk.name, "pada": nk.pada, "full_aspects_on_houses": aspects}
    prof = {r["graha"]: {"nature": r["nature"], "citation": r["citation"], "quote": r["quote"]}
            for r in functional.lagna_profile(L)["grahas"]}
    k = karakas.chara_karakas(EXAMPLE, grahas="eight", roles=8)
    moon = vedic._nakshatra_of(EXAMPLE["moon"])
    lord = vimshottari.VIMSHOTTARI[(moon.index - 1) % 9]
    order = [vimshottari.VIMSHOTTARI[(moon.index - 1 + i) % 9] for i in range(4)]
    seven = ("sun", "moon", "mars", "mercury", "jupiter", "venus", "saturn")
    temporary = {a: {b: REL.temporary_relation(sign[a], sign[b]) for b in seven if b != a} for a in seven}
    compound = {a: {b: REL.compound_relation(a, b, sign[a], sign[b]) for b in seven if b != a} for a in seven}
    return {"lagna": L, "grahas": grahas, "lagna_profile": prof, "temporary": temporary, "compound": compound,
            "atmakaraka": k["atmakaraka"], "karakas": {r: v[0] for r, v in k["assignment"].items() if v},
            "moon_nakshatra": moon.name, "moon_fraction_gone": moon.fraction,
            "first_dasha": lord[0], "balance_years": (1 - moon.fraction) * lord[2],
            "dasha_order": [o[0] for o in order],
            "verdicts": {o[0]: _verdict(o[0], sign[o[0]], L) for o in order}}


def _verdict(g, s, L):
    v = dasha_effects.verdict(g, s, L)
    return {"state": v["state"], "favourable": [c["condition"] for c in v["favourable"]],
            "adverse": [c["condition"] for c in v["adverse"]]}


def swe_ayanamsa():
    import swisseph as swe
    vedic._configure_thread()
    return swe.get_ayanamsa_ut(swe.julday(2026, 12, 16, 12.0))


def moon_speed():
    """The Moon's daily motion over four years from 2026-12-16 (Swiss Ephemeris): least, mean, most."""
    import swisseph as swe
    vedic._configure_thread()
    jd = swe.julday(2026, 12, 16, 12.0)
    sp = [swe.calc_ut(jd + d, swe.MOON, swe.FLG_SPEED)[0][3] for d in range(0, 1461)]
    return {"min": min(sp), "mean": sum(sp) / len(sp), "max": max(sp)}


def main():
    data = {
        "example": example(),
        "planets": planets(),
        "raashis": raashis(),
        "nak_quality": [{"value": N.attributes_of(i + 1)["cells"]["quality"]["value"],
                         "source": N.attributes_of(i + 1)["cells"]["quality"]["sources"][0]} for i in range(27)],
        "temporary_friend_houses": list(REL.TEMPORARY_FRIEND_HOUSES),
        "conjunction_note": REL.CONJUNCTION_IS_ENMITY,
        "virupa": {g: [round(drishti.drishti_virupa(0.0, float(a), g), 2) for a in range(0, 361, 2)]
                   for g in ("sun", "mars", "jupiter", "saturn")},
        "ayanamsa": {"value": swe_ayanamsa(), "date": "2026-12-16"},
        "moon_speed": moon_speed(),
        "combust_orbs": motion._COMBUST_ORB, "combust_note": motion._BPHS_COMBUSTION_NOTE,
        "nakshatras": nakshatras(),
        "nakshatra_sources": NB.SOURCES,
        "bj_missing": NB.MISSING_BJ,
        "bj_strength_note": NB.STRENGTH_NOTE,
        "vimshottari": [{"key": k, "name": n, "years": y} for k, n, y in vimshottari.VIMSHOTTARI],
        "ashtakavarga": {"benefic": ashtakavarga.BENEFIC_HOUSES, "totals": ashtakavarga.CANONICAL_TOTALS,
                         "sarva_total": ashtakavarga.SARVA_TOTAL},
        "drishti": {"fraction": {str(k): v for k, v in drishti.GRAHA_DRISHTI_FRACTION.items()},
                    "special": {k: list(v) for k, v in drishti.SPECIAL_DRISHTI_HOUSES.items()},
                    "gaps": drishti.SPECIAL_DRISHTI_GAPS_UNRESOLVED},
        "varga_uses": {k: v[0] for k, v in varga_rules.USES.items()},
        "varga_uses_citation": varga_rules.USES_CITATION,
        "navamsa_note": SD.NAVAMSA_NOTE,
        "ashtakoota": {"source": AK.SOURCE, "verses": AK.VERSES, "notes": AK.NOTES, "silent": AK.SILENT,
                       "kootas": [{"key": k, "points": p, "verses": list(v)} for k, p, v in AK.KOOTAS],
                       "names": AK.NAMES, "class_names": AK.CLASS_NAMES},
    }
    path = os.path.join(ROOT, "web", "seo", "data.json")
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
        f.write("\n")
    print("wrote", path, len(data["nakshatras"]), "nakshatras")


if __name__ == "__main__":
    main()
