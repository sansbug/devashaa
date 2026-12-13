"""Drig Dasha — BPHS Vol II ch.46 vv.185-187 (Santhanam ed., pp.567-568).

Read from the PAGE IMAGES. A Dasha of SIGNS, built on the aspects of signs.

What the edition states
-----------------------
* The order: the 9th sign from the Lagn, then the signs it aspects; the 10th
  and the signs it aspects; the 11th and the signs it aspects.
* A movable sign aspects the fixed signs bar the one next to it; a fixed sign
  the movable signs bar the one next to it; a dual sign the other dual signs
  (the note points to ch.8 v.9).
* The aspected signs are taken backwards from a movable sign and onwards from
  a fixed sign. From a dual sign they are taken onwards when it is odd and
  backwards when it is even.
* "The years of Dasa will be the same as prescribed for the Sthira Dasa":
  7 for a movable sign, 8 for a fixed sign, 9 for a dual sign (vv.168-169).
* Worked example, Lagn Aquarius: Libra 7, Leo 8, Taurus 8, Aquarius 8,
  Scorpio 8, Capricorn 7, Aries 7, Cancer 7, Sagittarius 9, Pisces 9,
  Gemini 9, Virgo 9. Reproduced in the test.

A Lagn in a dual sign
---------------------
There the 9th, 10th and 11th are a fixed, a dual and a movable sign, and the
fixed and the movable one each aspect the other. The rule as stated then
names two signs twice and never reaches two others (Lagn Gemini: Aquarius and
Aries twice, Taurus and Capricorn never). The edition's example has a fixed
Lagn and does not meet this, and the text says nothing about it. The rule is
followed as stated and the payload names the signs (`repeated`, `missing`).

The edition does not say what follows the twelfth period. The same
order is run again here, as the edition says for Chara Dasha (p.556), so the
list never stops at an age.

Antar-Dashas: ch.51 vv.5-12, the general rule for a Dasha of signs, as built
in `chara_parashara.antar_order`.

Against Parashara's Light 9 (reference chart, traced 2026-12-13)
----------------------------------------------------------------
PL9 gives the same twelve signs in three groups but differs on two points
the edition states outright: it takes the years by the Chara-style count to
the sign's lord (Libra 9, Aquarius 8, Taurus 2 ...) where the edition gives
7 / 8 / 9, and it lists the signs a movable sign aspects onwards (Aquarius,
Taurus, Leo) where the edition takes them backwards (Leo, Taurus, Aquarius).
A different convention, not an error of ours.
"""
from __future__ import annotations

from datetime import timezone
from zoneinfo import ZoneInfo

import dignity
from chara_parashara import antar_order, _node, SIGN_NAMES, HORIZON_YEARS
from vimshottari import LEVEL_NAMES, DEFAULT_YEAR_DAYS, YEAR_DAYS_SAVANA, YEAR_DAYS_JULIAN

KEY = "drig"
NAME = "Drig"
CITATION = ("BPHS Vol II ch.46 vv.185-187, years by vv.168-169 "
            "(Santhanam ed., pp.556-557, 567-568)")
APPLICABILITY = ("A Dasha of signs. It runs from the 9th, 10th and 11th signs "
                 "from the Lagn and the signs each of them aspects.")

YEARS_BY_KIND = (7, 8, 9)          # movable, fixed, dual


def years_of(sign: int) -> int:
    return YEARS_BY_KIND[sign % 3]


def aspected(sign: int) -> list[int]:
    """The three signs a sign aspects, in the order the edition takes them."""
    kind = sign % 3
    if kind == 0:        # movable: the fixed signs bar the next one, backwards
        return [s for s in ((sign - k) % 12 for k in range(1, 12))
                if s % 3 == 1 and s != (sign + 1) % 12]
    if kind == 1:        # fixed: the movable signs bar the one before, onwards
        return [s for s in ((sign + k) % 12 for k in range(1, 12))
                if s % 3 == 0 and s != (sign - 1) % 12]
    step = 1 if sign % 2 == 0 else -1      # index 0 = Mesh, an odd sign
    return [(sign + step * 3 * k) % 12 for k in (1, 2, 3)]


def order(lagna: int) -> list[int]:
    out = []
    for house in (8, 9, 10):
        s = (lagna + house) % 12
        out += [s] + aspected(s)
    return out


def build_drig(positions: dict[str, int], lagna: int, birth_jd: float,
               as_of_jd=None, tz_name: str | None = None,
               year_days: float = DEFAULT_YEAR_DAYS) -> dict:
    tz = ZoneInfo(tz_name) if tz_name else timezone.utc
    seq = order(lagna)
    mahas, cursor, k = [], birth_jd, 0
    stop = birth_jd + HORIZON_YEARS * year_days
    while cursor < stop:
        sign = seq[k % 12]
        dur = years_of(sign) * year_days
        m = _node(0, sign, cursor, cursor + dur, year_days, tz, as_of_jd)
        subs, begins = antar_order(sign, positions)
        m["antar_begins"] = begins
        for j, s in enumerate(subs):
            m["sub"].append(_node(1, s, cursor + dur * j / 12, cursor + dur * (j + 1) / 12,
                                  year_days, tz, as_of_jd))
        mahas.append(m)
        cursor += dur
        k += 1
    first = seq[0]
    return {
        "system": NAME, "system_key": KEY, "citation": CITATION,
        "applicability": APPLICABILITY,
        "year_days": year_days,
        "year_system": "sāvana (360)" if year_days == YEAR_DAYS_SAVANA
                       else ("Julian (365.25)" if year_days == YEAR_DAYS_JULIAN
                             else f"{year_days}-day"),
        "total_years": sum(years_of(s) for s in seq),
        "timezone": tz_name or "UTC",
        "levels": LEVEL_NAMES[:2],
        "starting_lord": dignity.RASI_LORD[first],
        "starting_lord_name": SIGN_NAMES[first],
        "starting_sign": first,
        "balance_years": float(years_of(first)),
        "balance_at_birth": f"{years_of(first)}y 0m 0d",
        "mahadashas": mahas,
        "sign_dasha": True,
        "drig": {
            "repeated": sorted({s for s in seq if seq.count(s) > 1}),
            "missing": [s for s in range(12) if s not in seq],
            "groups": [{"house": h + 1, "sign": (lagna + h) % 12,
                        "aspects": aspected((lagna + h) % 12)} for h in (8, 9, 10)],
            "antar_from_seventh": sorted({m["sign"] for m in mahas
                                          if m["antar_begins"] == "seventh"}),
        },
    }


META = {"key": KEY, "name": NAME, "total_years": None,
        "applicability": APPLICABILITY, "citation": CITATION, "needs": "positions"}
