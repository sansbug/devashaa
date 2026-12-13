"""Chara Dasha as BPHS states it — Vol II ch.46 vv.155-167 (Santhanam ed.,
pp.553-556), with the Antar-Dashas of ch.51 vv.5-12 (pp.622-624).

Read from the PAGE IMAGES. This is a Dasha of SIGNS, dated from birth.

It stands beside `charadasha.py` (K.N. Rao, tier `jaimini`), and the two are
never blended: this module takes every rule from BPHS, and says so where the
edition is silent or contradicts itself.

What the edition states
-----------------------
* vv.155-156: a sign's years are counted from the sign to the sign its lord
  is in. Signs go in threes ("padas") from Aries. In the odd padas (Aries,
  Taurus, Gemini; Libra, Scorpio, Sagittarius) the count runs onwards, in the
  even padas in reverse.
* The worked example (pp.555-556) takes ONE off the count: Aries with its
  lord in Taurus is 1 year. That is followed here.
* v.157: Scorpio has two lords, Mars and Ketu. Aquarius has Saturn and Rahu.
* vv.158-164, for those two signs:
    - both lords in the sign: 12 years;
    - one in the sign, one elsewhere: count to the one elsewhere;
    - both elsewhere: count to the stronger. A lord with a planet beside it
      beats one alone; more planets beat fewer; then the sign's own strength
      (the translation: fixed over movable, dual over fixed); then the lord
      that gives the larger number of years;
    - one lord exalted, the other elsewhere: count to the exalted one.
  The verses list the exalted case last. It is tested FIRST here, among the
  "both elsewhere" cases, since it is stated as a case of its own. OUR ordering.
* v.167: the Dashas begin from the Lagn's sign. They run onwards when the
  sign in the 9th from the Lagn is in an odd pada, in reverse when it is in
  an even pada. After the twelve, the same order begins again (p.556).
* ch.51 v.5: twelve equal Antar-Dashas in each Dasha.
* ch.51 vv.6-12: their order. They begin from the Dasha's sign or the 7th
  from it, whichever is stronger. A movable sign: the twelve signs in order.
  A fixed sign: every sixth sign. A dual sign: the sign and its angles, then
  the 5th and its angles, then the 9th and its angles. Onwards when the
  Dasha's sign is odd, in reverse when it is even.

Where the edition is silent, and what is done
---------------------------------------------
* A single-lord sign whose lord sits IN it. The count is 1, which less one is
  nothing. The verses give 12 years only for the two-lord signs. The 12 years
  is carried over to this case and FLAGGED (`own_sign_carried`). K.N. Rao ch.6
  states the same 12 years outright.
* "Stronger" between the Dasha's sign and its 7th (ch.51 v.6). The two are
  always of one kind (both movable, fixed or dual), so only the planet count
  of ch.46 vv.161-162 can separate them. More planets in the 7th: begin from
  the 7th. Otherwise the Dasha's own sign, as in both worked examples.

Stated by the text but NOT applied
----------------------------------
* vv.164-165: one year more for an exalted planet, one less for a debilitated
  one. The translation does not say whether that is the sign's lord or any
  planet in the sign, and the worked example has neither. K.N. Rao rejects the
  rule. The signs it could touch are listed in `exaltation_clause`. The owner
  decides whether to apply it.

The edition against itself
--------------------------
The Illustrative Table on p.556 prints Scorpio 6 and Capricorn 5. From the
longitudes on p.558 and the rules above they come to 1 and 2: Ketu is in
Sagittarius (a dual sign, stronger than Mars's Taurus), and Saturn is in
Scorpio, the 3rd from Capricorn in reverse. The other ten cells reproduce.
The same chart's Kendradi table on p.562 ("the spans would be the same as in
the Chara Dasa") prints Capricorn 2, so the 5 is a misprint. It prints
Scorpio 6 again, so the edition's own working counts Scorpio to Mars there,
against the order of strength its translation gives. Recorded, not smoothed
(see the test).
"""
from __future__ import annotations

from datetime import timezone
from zoneinfo import ZoneInfo

import dignity
from vimshottari import (
    LEVEL_NAMES, _jd_to_local, DEFAULT_YEAR_DAYS, YEAR_DAYS_SAVANA, YEAR_DAYS_JULIAN,
)

KEY = "chara"
NAME = "Chara (Parashara)"
CITATION = ("BPHS Vol II ch.46 vv.155-167 and ch.51 vv.5-12 "
            "(Santhanam ed., pp.553-556, 622-624)")
APPLICABILITY = ("A Dasha of signs. It begins from the Lagn's sign, and each "
                 "sign's years come from where its lord sits.")

SIGN_NAMES = ("Mesh", "Vrishabh", "Mithun", "Kark", "Singh", "Kanya",
              "Tula", "Vrishchik", "Dhanu", "Makar", "Kumbh", "Meen")
ODD_PADA = frozenset({0, 1, 2, 6, 7, 8})
DUAL_LORDS = {7: ("mars", "ketu"), 10: ("saturn", "rahu")}
HORIZON_YEARS = 120

# movable 0, fixed 1, dual 2: the order of strength the translation gives.
_KIND = lambda s: s % 3


def _count(sign: int, target: int) -> int:
    """Inclusive count from the sign to the target, in the sign's own direction."""
    if sign in ODD_PADA:
        return (target - sign) % 12 + 1
    return (sign - target) % 12 + 1


def _exalted(g, positions):
    e = dignity.EXALTATION.get(g)
    return e is not None and positions.get(g) == e[0]


def _debilitated(g, positions):
    d = dignity.DEBILITATION.get(g)
    return d is not None and positions.get(g) == d[0]


def _companions(g, positions):
    return sum(1 for k, s in positions.items() if k != g and s == positions[g])


def _two_lords(sign, positions):
    """(lord counted to, 12-years?, the clause that decided)."""
    a, b = DUAL_LORDS[sign]
    in_a, in_b = positions[a] == sign, positions[b] == sign
    if in_a and in_b:
        return a, True, "both lords in the sign (vv.158-159)"
    if in_a:
        return b, False, "one lord in the sign: count to the other (vv.159-160)"
    if in_b:
        return a, False, "one lord in the sign: count to the other (vv.159-160)"
    ea, eb = _exalted(a, positions), _exalted(b, positions)
    if ea != eb:
        return (a if ea else b), False, "one lord exalted (v.164)"
    ca, cb = _companions(a, positions), _companions(b, positions)
    if ca != cb:
        return (a if ca > cb else b), False, "the lord with more planets beside it (vv.161-162)"
    ka, kb = _KIND(positions[a]), _KIND(positions[b])
    if ka != kb:
        return (a if ka > kb else b), False, "the lord in the stronger kind of sign (vv.162-163)"
    na, nb = _count(sign, positions[a]), _count(sign, positions[b])
    return (a if na >= nb else b), False, "the lord giving more years (v.163)"


def sign_years(positions: dict[str, int]) -> list[dict]:
    out = []
    for sign in range(12):
        row = {"sign": sign, "count_direction": "onwards" if sign in ODD_PADA else "reverse"}
        if sign in DUAL_LORDS:
            lord, twelve, why = _two_lords(sign, positions)
            row["decided_by"] = why
            carried = False
        else:
            lord = dignity.RASI_LORD[sign]
            twelve = positions[lord] == sign
            carried = twelve
        if twelve:
            years, counted = 12, None
        else:
            counted = _count(sign, positions[lord])
            years = counted - 1
        row.update({"lord": lord, "lord_sign": positions[lord], "counted": counted,
                    "years": years, "own_sign_carried": carried})
        out.append(row)
    return out


def direction(lagna: int) -> str:
    return "onwards" if (lagna + 8) % 12 in ODD_PADA else "reverse"


def antar_order(sign: int, positions: dict[str, int]) -> tuple[list[int], str]:
    """The twelve Antar-Dasha signs of a Dasha, and where they begin."""
    occ = [0] * 12
    for s in positions.values():
        occ[s] += 1
    seventh = (sign + 6) % 12
    start, begins = (seventh, "seventh") if occ[seventh] > occ[sign] else (sign, "own")
    step = 1 if sign % 2 == 0 else -1          # index 0 = Mesh, an odd sign
    kind = _KIND(sign)
    if kind == 0:                               # movable: the twelve in order
        order = [(start + step * k) % 12 for k in range(12)]
    elif kind == 1:                             # fixed: every sixth sign
        order = [(start + step * 5 * k) % 12 for k in range(12)]
    else:                                       # dual: angles of the 1st, 5th, 9th
        order = [(start + step * (4 * grp + 3 * k)) % 12
                 for grp in range(3) for k in range(4)]
    return order, begins


def _node(level, sign, start, end, year_days, tz, as_of_jd):
    lord = dignity.RASI_LORD[sign]
    return {
        "level": level, "level_name": LEVEL_NAMES[level],
        "lord": lord, "lord_name": SIGN_NAMES[sign], "sign": sign,
        "start": _jd_to_local(start, tz), "end": _jd_to_local(end, tz),
        "years": (end - start) / year_days,
        "is_current": as_of_jd is not None and start <= as_of_jd < end,
        "sub": [],
    }


def build_chara(positions: dict[str, int], lagna: int, birth_jd: float,
                as_of_jd=None, tz_name: str | None = None,
                year_days: float = DEFAULT_YEAR_DAYS) -> dict:
    tz = ZoneInfo(tz_name) if tz_name else timezone.utc
    rows = sign_years(positions)
    way = direction(lagna)
    step = 1 if way == "onwards" else -1
    order = [(lagna + step * k) % 12 for k in range(12)]
    total = sum(r["years"] for r in rows)

    mahas, cursor, k = [], birth_jd, 0
    stop = birth_jd + HORIZON_YEARS * year_days
    while cursor < stop:
        sign = order[k % 12]
        dur = rows[sign]["years"] * year_days
        m = _node(0, sign, cursor, cursor + dur, year_days, tz, as_of_jd)
        subs, begins = antar_order(sign, positions)
        m["antar_begins"] = begins
        for j, s in enumerate(subs):
            m["sub"].append(_node(1, s, cursor + dur * j / 12, cursor + dur * (j + 1) / 12,
                                  year_days, tz, as_of_jd))
        mahas.append(m)
        cursor += dur
        k += 1

    clause = [{"sign": r["sign"], "lord": r["lord"],
               "change": 1 if _exalted(r["lord"], positions) else -1}
              for r in rows
              if _exalted(r["lord"], positions) or _debilitated(r["lord"], positions)]

    return {
        "system": NAME, "system_key": KEY, "citation": CITATION,
        "applicability": APPLICABILITY,
        "year_days": year_days,
        "year_system": "sāvana (360)" if year_days == YEAR_DAYS_SAVANA
                       else ("Julian (365.25)" if year_days == YEAR_DAYS_JULIAN
                             else f"{year_days}-day"),
        "total_years": total,
        "timezone": tz_name or "UTC",
        "levels": LEVEL_NAMES[:2],
        "starting_lord": dignity.RASI_LORD[lagna],
        "starting_lord_name": SIGN_NAMES[lagna],
        "starting_sign": lagna,
        "balance_years": float(rows[lagna]["years"]),
        "balance_at_birth": f"{rows[lagna]['years']}y 0m 0d",
        "mahadashas": mahas,
        "sign_dasha": True,
        "chara": {
            "direction": way,
            "ninth": (lagna + 8) % 12,
            "rows": rows,
            "own_sign_carried": [r["sign"] for r in rows if r["own_sign_carried"]],
            "exaltation_clause": clause,
            "antar_from_seventh": sorted({m["sign"] for m in mahas
                                          if m["antar_begins"] == "seventh"}),
        },
    }


META = {"key": KEY, "name": NAME, "total_years": None,
        "applicability": APPLICABILITY, "citation": CITATION, "needs": "positions"}
