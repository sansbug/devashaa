"""Kala Chakra Dasha — BPHS Vol II ch.46 vv.52-95 (Santhanam ed., pp.529-543).

Read from the PAGE IMAGES. The Dasha runs over SIGNS, nine to each quarter
(pada) of the Moon's Nakshatr.

What the edition states, and what this module does with it
----------------------------------------------------------
* vv.56-58: the Nakshatrs go in threes, three in the Savya chart, the next
  three in the Apsavya chart, and so on.
* vv.59-81: the nine signs of each pada, with its Deha and Jeeva. The printed
  translation of these verses carries slips (v.73 prints "Libra" where the
  Deha is Cancer; v.80's list is out of order). The edition's own two charts
  on pp.539-540 are internally checked by the years they total: every row
  below sums to the "Dasa years" the chart prints beside it (100, 85, 83, 86).
  The rows here are those charts. One cell is a slip in the chart itself
  (Krittika pada 2 prints "CAP CAP" where the same row for Aswini prints
  "CAP AQS"; only the second sums to the printed 85) and is read accordingly.
* v.84 and the table on p.536: the years of each sign, by its lord.
* vv.94-95: Savya counts from the Deha, Apsavya from the Jeeva. The rows below
  are already in counting order.
* v.93 (the "alternative method"): the Moon's elapsed minutes in its pada,
  times the pada's total years, over 200, are the years expired. Signs are
  deducted from the start of the row until the running sign is reached.
  vv.90-91 give the same from ghatis with a fixed divisor of 15; v.92 from
  ghatis over a quarter of the Nakshatr's real length. v.93 needs no time of
  Moon's entry and is exact for a longitude, so it is the one used.
* After the row ends, both worked examples (pp.541-542) begin the SAME row
  again. This module does the same. Parashara's Light 9 instead passes to the
  NEXT pada's row. The two agree until the first row ends.
* Antar-Dasha (ch.51, p.625, and the tables of ch.64 pp.800-824): the nine
  signs of the row, beginning with the Maha-Dasha's own sign and going round
  the row. Each lasts (Maha years x its own years) / the row's total.
  Parashara's Light 9 gives twelve equal parts over all twelve signs; that
  rule is not in this edition.

Deliberately not carried
------------------------
vv.85-86 and v.89 tie the row's total to the span of life. Lifespan is never
dated on this site, so the totals appear only as the length of the cycle. The
Deha and Jeeva are shown as the two signs the text names. The effects listed
for them and for the three "gatis" (vv.96-128) are dangers and deaths and are
not registered.
"""
from __future__ import annotations

from datetime import timezone
from zoneinfo import ZoneInfo

from vimshottari import (
    LEVEL_NAMES, _jd_to_local, _fmt_ymd,
    DEFAULT_YEAR_DAYS, YEAR_DAYS_SAVANA, YEAR_DAYS_JULIAN,
)

KEY = "kalachakra"
NAME = "Kala Chakra"
CITATION = "BPHS Vol II ch.46 vv.52-95 (Santhanam ed., pp.529-543)"
APPLICABILITY = ("A Dasha of signs, read from the quarter of the Nakshatr the "
                 "Moon is in.")

# v.84 / the table on p.536: years by the sign's lord.
SIGN_YEARS = (7, 16, 9, 21, 5, 9, 16, 7, 10, 4, 4, 10)
SIGN_LORD = ("mars", "venus", "mercury", "moon", "sun", "mercury",
             "venus", "mars", "jupiter", "saturn", "saturn", "jupiter")
SIGN_NAMES = ("Mesh", "Vrishabh", "Mithun", "Kark", "Singh", "Kanya",
              "Tula", "Vrishchik", "Dhanu", "Makar", "Kumbh", "Meen")

# Signs are 0-based (0 = Mesh). Each row is in COUNTING order.
# Savya chart, p.540: Deha first, Jeeva last.
SAVYA = (
    # Aswini, Punarvasu, Hasta, Moola, Poorvabhadra
    (0, 1, 2, 3, 4, 5, 6, 7, 8),
    (9, 10, 11, 7, 6, 5, 3, 4, 2),
    (1, 0, 11, 10, 9, 8, 0, 1, 2),
    (3, 4, 5, 6, 7, 8, 9, 10, 11),
    # Bharani, Pushya, Chitra, Poorvashadha, Uttarabhadra
    (7, 6, 5, 3, 4, 2, 1, 0, 11),
    (10, 9, 8, 0, 1, 2, 3, 4, 5),
    (6, 7, 8, 9, 10, 11, 7, 6, 5),
    (3, 4, 2, 1, 0, 11, 10, 9, 8),
    # Krittika, Ashlesha, Swati, Uttarashadha, Revati: as Aswini's
    (0, 1, 2, 3, 4, 5, 6, 7, 8),
    (9, 10, 11, 7, 6, 5, 3, 4, 2),
    (1, 0, 11, 10, 9, 8, 0, 1, 2),
    (3, 4, 5, 6, 7, 8, 9, 10, 11),
)
# Apsavya chart, p.539: Jeeva first, Deha last.
APSAVYA = (
    # Rohini, Magha, Vishakha, Shravana
    (8, 9, 10, 11, 0, 1, 2, 4, 3),
    (5, 6, 7, 11, 10, 9, 8, 7, 6),
    (5, 4, 3, 2, 1, 0, 8, 9, 10),
    (11, 0, 1, 2, 4, 3, 5, 6, 7),
    # Mrigasira, Poorvaphalguni, Anuradha, Dhanishtha
    (11, 10, 9, 8, 7, 6, 5, 4, 3),
    (2, 1, 0, 8, 9, 10, 11, 0, 1),
    (2, 4, 3, 5, 6, 7, 11, 10, 9),
    (8, 7, 6, 5, 4, 3, 2, 1, 0),
    # Ardra, Uttaraphalguni, Jyeshtha, Shatabhisha: as Mrigasira's (v.77)
    (11, 10, 9, 8, 7, 6, 5, 4, 3),
    (2, 1, 0, 8, 9, 10, 11, 0, 1),
    (2, 4, 3, 5, 6, 7, 11, 10, 9),
    (8, 7, 6, 5, 4, 3, 2, 1, 0),
)
# The "Dasa years" column the two charts print, row by row.
PRINTED_TOTALS = (100, 85, 83, 86) * 3
APSAVYA_PRINTED_TOTALS = (86, 83, 85, 100) * 3

PADA_DEG = 360.0 / 108.0
HORIZON_YEARS = 120          # how far the list of periods runs, as the other systems


def pada_of(moon_longitude: float) -> tuple[int, int, float]:
    """(Nakshatr 0-26, pada 0-3, fraction of the pada elapsed)."""
    x = (moon_longitude % 360.0) * 108.0 / 360.0
    q = int(x + 1e-9)            # a longitude ON a pada's edge belongs to the new pada
    if q > 107:
        q = 107
    frac = x - q
    return q // 4, q % 4, min(max(frac, 0.0), 1.0)


def row_for(nakshatra: int, pada: int) -> dict:
    """The pada's row: chart, nine signs in counting order, Deha, Jeeva."""
    savya = (nakshatra % 6) < 3
    table = SAVYA if savya else APSAVYA
    signs = table[(nakshatra % 3) * 4 + pada]
    return {
        "chart": "savya" if savya else "apsavya",
        "signs": signs,
        "deha": signs[0] if savya else signs[-1],
        "jeeva": signs[-1] if savya else signs[0],
        "total_years": sum(SIGN_YEARS[s] for s in signs),
    }


def position(signs, fraction: float) -> tuple[int, float]:
    """(index in the row of the sign running at birth, years expired in it)."""
    total = sum(SIGN_YEARS[s] for s in signs)
    expired = fraction * total
    for i, s in enumerate(signs):
        y = SIGN_YEARS[s]
        if expired < y or i == len(signs) - 1:
            return i, min(expired, float(y))
        expired -= y
    raise AssertionError("unreachable")


def _node(level, sign, start, end, year_days, tz, as_of_jd):
    return {
        "level": level,
        "level_name": LEVEL_NAMES[level],
        "lord": SIGN_LORD[sign],
        "lord_name": SIGN_NAMES[sign],
        "sign": sign,
        "start": _jd_to_local(start, tz),
        "end": _jd_to_local(end, tz),
        "years": (end - start) / year_days,
        "is_current": as_of_jd is not None and start <= as_of_jd < end,
        "sub": [],
    }


def build_kalachakra(moon_longitude: float, birth_jd: float, depth: int = 2,
                     as_of_jd=None, tz_name: str | None = None,
                     year_days: float = DEFAULT_YEAR_DAYS) -> dict:
    tz = ZoneInfo(tz_name) if tz_name else timezone.utc
    nak, pada, frac = pada_of(moon_longitude)
    row = row_for(nak, pada)
    signs, total = row["signs"], row["total_years"]
    start_i, expired = position(signs, frac)
    first = signs[start_i]
    balance = SIGN_YEARS[first] - expired

    cursor = birth_jd - expired * year_days
    stop = birth_jd + HORIZON_YEARS * year_days
    mahas, i = [], start_i
    while cursor < stop:
        sign = signs[i % 9]
        dur = SIGN_YEARS[sign] * year_days
        m = _node(0, sign, cursor, cursor + dur, year_days, tz, as_of_jd)
        if depth > 1:
            c = cursor
            for k in range(9):
                sub = signs[(i + k) % 9]
                d = dur * SIGN_YEARS[sub] / total
                m["sub"].append(_node(1, sub, c, c + d, year_days, tz, as_of_jd))
                c += d
        mahas.append(m)
        cursor += dur
        i += 1

    return {
        "system": NAME,
        "system_key": KEY,
        "citation": CITATION,
        "applicability": APPLICABILITY,
        "year_days": year_days,
        "year_system": "sāvana (360)" if year_days == YEAR_DAYS_SAVANA
                       else ("Julian (365.25)" if year_days == YEAR_DAYS_JULIAN
                             else f"{year_days}-day"),
        "total_years": total,
        "timezone": tz_name or "UTC",
        "levels": LEVEL_NAMES[:min(depth, 2)],
        "starting_lord": SIGN_LORD[first],
        "starting_lord_name": SIGN_NAMES[first],
        "starting_sign": first,
        "balance_years": balance,
        "balance_at_birth": _fmt_ymd(balance, year_days),
        "mahadashas": mahas,
        "kalachakra": {
            "chart": row["chart"],
            "nakshatra": nak,
            "pada": pada + 1,
            "deha": row["deha"],
            "jeeva": row["jeeva"],
            "row": list(signs),
            # The first period that begins the row again. The edition's examples
            # repeat the row; other software passes to the next pada here.
            "row_repeats_from": next(
                (m["start"] for n, m in enumerate(mahas)
                 if n > 0 and (start_i + n) % 9 == 0), None),
        },
    }


META = {"key": KEY, "name": NAME, "total_years": None,
        "applicability": APPLICABILITY, "citation": CITATION}
