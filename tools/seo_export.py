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
import drishti  # noqa: E402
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


def main():
    data = {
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
