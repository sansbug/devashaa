"""Yogs from MODERN authors, on their own tier.

Kept apart from `yogas.py` on purpose: that catalogue is the classical texts, and
a modern author's combination is never mixed into it (CLAUDE.md rule 1; findings
rule 3). Each entry is a pointer: the author's condition as a chart check, and a
gist of the stated result in our words. Never the author's prose.

Akhanda Samrajya (owner, 2026-12-13: "Yes, add it")
---------------------------------------------------
* Source: B.V. Raman, Three Hundred Important Combinations (10th ed., Delhi 1991),
  combination no. 262, printed p.258 (PDF p.270). He lists it as a Raja Yoga and
  gives it NO name. "Akhanda Samrajya" is the popular name; Parashara's Light 9
  prints it with "Jyotisharnava Navanitam 5/30", a text not among our books.
* Condition: Jupiter rules the 2nd, 5th or 11th house, and at least one of the
  lords of the 11th, 9th and 2nd is in a kendra from the Moon.
* His remark: possible only for Lagn Aquarius, Leo, Taurus or Scorpio. The test
  checks that the lordship condition gives exactly those four.
* Confidence `ocr_text`: read from the scan's text layer. The page image is JBIG2,
  which this toolchain cannot decode.
* The Moon as one of the three lords (Lagn Scorpio, 9th lord) is not counted: a
  planet is never in a kendra "from itself" (the convention of the neecha-bhanga
  checks). Raman does not address the case.
"""
from __future__ import annotations

from dignity import RASI_LORD

RAMAN = "B.V. Raman, Three Hundred Important Combinations (10th ed., 1991)"
KENDRA = (1, 4, 7, 10)


def _house(rasi: int, ref: int) -> int:
    return (rasi - ref) % 12 + 1


def akhanda_samrajya(rasi: dict, lagna: int) -> dict:
    lord = {h: RASI_LORD[(lagna + h - 1) % 12] for h in (2, 5, 9, 11)}
    jup = [h for h in (2, 5, 11) if lord[h] == "jupiter"]
    lords = []
    for h in (11, 9, 2):
        g = lord[h]
        from_moon = None if g == "moon" else _house(rasi[g], rasi["moon"])
        row = next((r for r in lords if r["planet"] == g), None)
        if row:
            row["houses"].append(h)
        else:
            lords.append({"planet": g, "houses": [h], "from_moon": from_moon,
                          "in_kendra": from_moon in KENDRA})
    return {
        "key": "akhanda_samrajya", "name": "Akhanda Samrajya Yog",
        "tier": "modern", "confidence": "ocr_text",
        "citation": f"{RAMAN}, no. 262, printed p.258",
        "present": bool(jup) and any(r["in_kendra"] for r in lords),
        "jupiter_rules": jup, "lords": lords,
        "moon_is_a_lord": any(r["planet"] == "moon" for r in lords),
    }


def build(positions: dict, lagna: int) -> dict:
    rasi = {g: p["rasi"] for g, p in positions.items()}
    return {"yogas": [akhanda_samrajya(rasi, lagna)]}
