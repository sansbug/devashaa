"""
The Ashtakavarga reductions and the Pinda: BPHS Vol II chs 67-69.

Read from the PAGE IMAGES of the registered edition (R. Santhanam, Vol II,
printed pp.872-880). Three steps, each on one planet's own Ashtakavarga:

1. Trikona Shodhana (ch.67, worked on p.874). The signs fall in four groups
   of three (Aries-Leo-Sagittarius and so on). In each group the least number
   is deducted from all three.

2. Ekadhipatya Shodhana (ch.68 vv.1-5, the six rules printed on pp.875-876).
   For each pair of signs owned by one planet, and only when BOTH hold a
   number after step 1:
     (1) both without a planet, numbers different: both get the smaller.
     (2) both with planets: nothing is done.
     (3) one with a planet and the smaller number, the other without and the
         bigger: the smaller is deducted from the bigger; the sign with the
         planet is unchanged.
     (4) the sign with the planet has the bigger number: the sign without is
         reduced to zero; the sign with the planet is unchanged.
     (5) both without planets, same number: both become zero.
     (6) one with a planet, the other without (the case left: equal numbers):
         the sign without becomes zero.
   Cancer and Leo, each a planet's only sign, are unchanged.

3. Pinda Sadhana (ch.69 vv.1-4, tables and worked example on p.879). Each
   reduced number is multiplied by its sign's measure and the products are
   added: the Rasi Pinda. Where a planet sits in a sign, the number is also
   multiplied by that planet's measure: the Graha Pinda. Their sum is the
   Yoga Pinda (p.880).

WHERE THE EDITION DISAGREES WITH ITSELF (recorded, never smoothed over):

- Sign measures. The prose of vv.1-4 prints "6 for Capricorn and Virgo". The
  Rasimana table on p.879 prints Capricorn 5 and Virgo 6, and the worked
  example multiplies Capricorn by 5. Capricorn 5 is used (table + example).
  Virgo is left as a FORK: 6 (prose and table) is the main figure, and the
  Rasi Pinda with Virgo 5 is carried beside it whenever it differs.
- Planet measures. The prose prints "6 for Mercury, Sun, Moon and Saturn". The
  Grahamana table prints 5 for all four and the example uses 5. 5 is used.
- The "imaginary illustration" of ch.68 (p.876, explained on p.877) does not
  follow the six rules printed above it: its explanation calls signs "without
  planet" that its own table shows occupied, and for two empty signs with
  different numbers it deducts the difference instead of giving both the
  smaller. The six rules are followed here, not that illustration. The Sun's
  worked chart of chs 67 and 69 (pp.873, 879) is reproduced exactly and is the
  test.

OUR READINGS (the edition does not state them):
- "A planet" in a sign means one of the seven. The Pinda example says "Rahu
  and Ketu are not taken into account"; the same is applied in step 2.
- The Lagn is not a planet, so the sign it rises in is not "with a planet".
  This is a FORK: Parashara's Light 9 counts the Lagn's sign as occupied (its
  figures are reproduced exactly that way, and not with the nodes counted).
  When the Lagn sits alone in a sign of a pair, the result with it counted is
  carried beside the main one (`with_lagna`).
- Several planets in one sign: the number is multiplied by each planet's
  measure and the products are added.

Not done: the Ashtakavarga of the Lagn (this site's tables hold the seven
planets' only), and every use of the Pinda (chs 70-72: lifespan and the
timing of losses), which the site's rules keep out.
"""
from __future__ import annotations

import ashtakavarga as AV

CITATION = "BPHS Vol II chs 67-69"
PLANETS = AV.PLANETS

TRINES = ((0, 4, 8), (1, 5, 9), (2, 6, 10), (3, 7, 11))
# pairs of signs with one lord (0 = Aries): Mars, Venus, Mercury, Jupiter, Saturn
PAIRS = ((0, 7), (1, 6), (2, 5), (8, 11), (9, 10))

# p.879 Rasimana table (Capricorn 5 by the table and the worked example)
RASI_MEASURE = (7, 10, 8, 4, 10, 6, 7, 8, 9, 5, 11, 12)
VIRGO_ALTERNATIVE = 5
# p.879 Grahamana table
GRAHA_MEASURE = {"sun": 5, "moon": 5, "mars": 8, "mercury": 5,
                 "jupiter": 10, "venus": 7, "saturn": 5}

NOTE_LAGNA = ("The second reduction asks if a sign holds a planet. The main figures "
              "count the seven planets only. Some software also counts the sign "
              "of the Lagn. That reading is shown beside them.")
NOTE_VIRGO = ("The book prints two measures for Kanya. Its table gives 6 and "
              "its verse reads differently. Both sums are shown where they differ.")


def trikona(row: list[int]) -> list[int]:
    out = list(row)
    for group in TRINES:
        least = min(row[s] for s in group)
        for s in group:
            out[s] = row[s] - least
    return out


def ekadhipatya(row: list[int], occupied: set[int]) -> tuple[list[int], list[dict]]:
    """Returns the reduced row and, per pair that changed, which rule fired."""
    out, fired = list(row), []
    for a, b in PAIRS:
        x, y = row[a], row[b]
        if x == 0 or y == 0:
            continue
        oa, ob = a in occupied, b in occupied
        if oa and ob:
            continue                                   # rule 2
        if not oa and not ob:
            if x == y:
                out[a] = out[b] = 0                    # rule 5
                fired.append({"signs": [a, b], "rule": 5})
            else:
                out[a] = out[b] = min(x, y)            # rule 1
                fired.append({"signs": [a, b], "rule": 1})
            continue
        occ, emp = (a, b) if oa else (b, a)
        if row[occ] < row[emp]:
            out[emp] = row[emp] - row[occ]             # rule 3
            fired.append({"signs": [a, b], "rule": 3})
        elif row[occ] > row[emp]:
            out[emp] = 0                               # rule 4
            fired.append({"signs": [a, b], "rule": 4})
        else:
            out[emp] = 0                               # rule 6
            fired.append({"signs": [a, b], "rule": 6})
    return out, fired


def pinda(row: list[int], graha_signs: dict[str, int]) -> dict:
    rasi = sum(n * RASI_MEASURE[s] for s, n in enumerate(row))
    graha = sum(row[graha_signs[g]] * GRAHA_MEASURE[g] for g in PLANETS if g in graha_signs)
    out = {"rasi_pinda": rasi, "graha_pinda": graha, "yoga_pinda": rasi + graha}
    alt = rasi - row[5] * (RASI_MEASURE[5] - VIRGO_ALTERNATIVE)
    if alt != rasi:
        out["virgo_5"] = {"rasi_pinda": alt, "yoga_pinda": alt + graha}
    return out


def reduce(bav: dict[str, list[int]], graha_signs: dict[str, int],
           lagna_sign: int | None = None) -> dict:
    occupied = {graha_signs[g] for g in PLANETS if g in graha_signs}
    wider = occupied | ({lagna_sign} if lagna_sign is not None else set())
    out = {}
    for p in PLANETS:
        tri = trikona(bav[p])
        eka, fired = ekadhipatya(tri, occupied)
        out[p] = {"before": list(bav[p]), "trikona": tri, "ekadhipatya": eka,
                  "rules": fired, **pinda(eka, graha_signs)}
        eka2, _ = ekadhipatya(tri, wider)
        if eka2 != eka:
            out[p]["with_lagna"] = {"ekadhipatya": eka2, **pinda(eka2, graha_signs)}
    return out


def for_chart(chart) -> dict:
    signs = {g.key: g.rasi for g in chart.grahas if g.key in PLANETS}
    bav = AV.bhinna(signs, chart.lagna_rasi)
    rows = reduce(bav, signs, chart.lagna_rasi)
    return {
        "source": "sloka",
        "citation": CITATION,
        "order": list(PLANETS),
        "occupied": sorted({signs[g] for g in PLANETS}),
        "rows": rows,
        "virgo_fork": any("virgo_5" in r for r in rows.values()),
        "lagna_fork": any("with_lagna" in r for r in rows.values()),
        "note_lagna": NOTE_LAGNA,
        "note_virgo": NOTE_VIRGO,
    }
