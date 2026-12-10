"""Sade Sati and Dhaiya dates: when Shani enters and leaves the signs counted from the natal Moon.

Dhaiya (Kantaka Shani, the 4th; Ashtama Shani, the 8th): Komilla Sutton, PDF p.163. See ``dhaiya``.


Sade Sati is Shani's transit through the 12th, 1st and 2nd sign counted from the
natal Moon's sign (Komilla Sutton, *The Essentials of Vedic Astrology*, PDF pp.162-163,
218; modern tier — see docs/dosh-sources.md). This module adds NO rule: it finds the
moments Shani's sidereal (Lahiri) longitude crosses a sign boundary, by Swiss Ephemeris,
and reports the dates.

Facts reported for each window (a run of time with Shani in those three signs):
  * ``start`` — the first entry into the 12th from the Moon,
  * ``end`` — the last exit from the 2nd (or from the 12th, if Shani turns back),
  * ``phases`` — the first entry into each of the three signs,
  * ``breaks`` — spells inside the window when Shani steps back out of the three signs
    while retrograde, then returns. A stay out longer than ``MERGE_GAP_DAYS`` ends the
    window instead. Treating a short retrograde exit as part of the same Sade Sati is
    OUR choice (the books we hold do not say); the breaks are listed so nothing is hidden.

Dates are local calendar dates in the birth time zone. The boundary is found to within
about an hour, so a date near midnight can differ by one day from another almanac.
"""

from __future__ import annotations

from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

import swisseph as swe

from vedic import CALC_FLAGS, _configure_thread

STEP_DAYS = 4.0          # Shani never crosses a sign and back inside four days
MERGE_GAP_DAYS = 400.0   # a retrograde step outside lasts months, a real gap ~22 years
YEAR = 365.25
ZONE = (11, 0, 1)        # offsets from the Moon's sign: 12th, 1st, 2nd


def _sat_lon(jd: float) -> float:
    vals, flag = swe.calc_ut(jd, swe.SATURN, CALC_FLAGS)
    if flag < 0:
        raise RuntimeError(f"swisseph failed for Saturn: flag {flag}")
    return vals[0] % 360.0


def _sign(jd: float) -> int:
    return int(_sat_lon(jd) // 30)


def _crossing(a: float, b: float, sa: int) -> float:
    """Bisect between jd ``a`` (Shani in sign ``sa``) and ``b`` (another sign)."""
    while b - a > 1.0 / 24.0:
        m = (a + b) / 2.0
        if _sign(m) == sa:
            a = m
        else:
            b = m
    return b


def sign_changes(jd0: float, jd1: float) -> list[tuple[float, int, int]]:
    """Every (jd, from_sign, to_sign) when Shani changes sign between jd0 and jd1."""
    out = []
    a, sa = jd0, _sign(jd0)
    while a < jd1:
        b = min(a + STEP_DAYS, jd1)
        sb = _sign(b)
        if sb != sa:
            t = _crossing(a, b, sa)
            out.append((t, sa, _sign(t)))
            a, sa = t, _sign(t)
            continue
        a, sa = b, sb
    return out


def _date(jd: float, tz: str) -> str:
    y, mo, d, h = swe.revjul(jd, swe.GREG_CAL)
    hh = int(h)
    mm = int(round((h - hh) * 60))
    if mm == 60:
        hh, mm = hh + 1, 0
    base = datetime(y, mo, d, tzinfo=timezone.utc)
    dt = base + timedelta(hours=hh, minutes=mm)
    try:
        dt = dt.astimezone(ZoneInfo(tz))
    except Exception:  # noqa: BLE001 — an unknown zone falls back to UTC
        pass
    return dt.date().isoformat()


def _phase(moon_rasi: int, sign: int) -> str | None:
    off = (sign - moon_rasi) % 12
    return {11: "first", 0: "middle", 1: "last"}.get(off)


def _windows(moon_rasi: int, offsets: tuple, ref_jd: float, tz: str, birth_jd: float | None,
             jd0: float, changes: list, phase_fn=None) -> dict:
    """The last, running and next window with Shani in the signs ``offsets`` from the Moon."""
    zone = {(moon_rasi + o) % 12 for o in offsets}

    # Spells of time inside the zone.
    spells: list[list] = []          # [start_jd|None, end_jd|None, [(jd, sign), ...]]
    s0 = _sign(jd0)
    cur = [None, None, [(jd0, s0)]] if s0 in zone else None
    for t, a, b in changes:
        if a not in zone and b in zone:
            cur = [t, None, [(t, b)]]
        elif a in zone and b in zone and cur is not None:
            cur[2].append((t, b))
        elif a in zone and b not in zone and cur is not None:
            cur[1] = t
            spells.append(cur)
            cur = None
    if cur is not None:
        spells.append(cur)

    # Join spells split by a short retrograde step outside.
    windows: list[dict] = []
    for sp in spells:
        if windows and windows[-1]["_end"] is not None and sp[0] is not None \
                and sp[0] - windows[-1]["_end"] < MERGE_GAP_DAYS:
            w = windows[-1]
            w["_breaks"].append((w["_end"], sp[0]))
            w["_end"] = sp[1]
            w["_moves"] += sp[2]
        else:
            windows.append({"_start": sp[0], "_end": sp[1], "_moves": list(sp[2]),
                            "_breaks": []})

    out = []
    for w in windows:
        # A window cut by the scan's edge has no true start or end: leave them out.
        start = w["_start"]
        end = w["_end"]
        status = ("running" if (start is None or start <= ref_jd) and (end is None or ref_jd < end)
                  else "past" if end is not None and end <= ref_jd else "future")
        item = {
            "_end": end,
            "start": _date(start, tz) if start is not None else None,
            "end": _date(end, tz) if end is not None else None,
            "status": status,
            "breaks": [{"from": _date(a, tz), "to": _date(b, tz)} for a, b in w["_breaks"]],
        }
        if phase_fn:
            phases = {}
            for jd, sg in w["_moves"]:
                ph = phase_fn(sg)
                if ph and ph not in phases:
                    phases[ph] = jd
            item["phases"] = [{"phase": ph, "from": _date(jd, tz) if jd != jd0 else None}
                              for ph, jd in sorted(phases.items(), key=lambda kv: kv[1])]
        out.append(item)

    past = [w for w in out if w["status"] == "past"
            and (birth_jd is None or w["_end"] > birth_jd)]
    for w in out:
        w.pop("_end")
    return {
        "previous": past[-1] if past else None,
        "current": next((w for w in out if w["status"] == "running"), None),
        "next": next((w for w in out if w["status"] == "future"), None),
    }


def _scan(ref_jd: float, back_years: float, ahead_years: float):
    _configure_thread()
    jd0, jd1 = ref_jd - back_years * YEAR, ref_jd + ahead_years * YEAR
    return jd0, sign_changes(jd0, jd1)


def sade_sati(moon_rasi: int, ref_jd: float, tz: str, birth_jd: float | None = None,
              back_years: float = 40.0, ahead_years: float = 40.0, scan=None) -> dict:
    """The last, the running and the next Sade Sati around ``ref_jd``.

    With ``birth_jd``, a last Sade Sati that ended before the birth is not returned.
    """
    jd0, changes = scan or _scan(ref_jd, back_years, ahead_years)
    w = _windows(moon_rasi, ZONE, ref_jd, tz, birth_jd, jd0, changes,
                 phase_fn=lambda sg: _phase(moon_rasi, sg))
    return {
        "moon_rasi": moon_rasi,
        "reference_date": _date(ref_jd, tz),
        "timezone": tz,
        **w,
        "merge_gap_days": MERGE_GAP_DAYS,
        "note": ("Dates are Shani's sign changes by Swiss Ephemeris (Lahiri), as local "
                 "dates in the birth time zone. A short step back out while retrograde is "
                 "kept inside the same Sade Sati and listed as a break."),
    }


def dhaiya(moon_rasi: int, ref_jd: float, tz: str, birth_jd: float | None = None,
           back_years: float = 40.0, ahead_years: float = 40.0, scan=None) -> dict:
    """Dhaiya: Shani in the 4th (Kantaka Shani) or the 8th (Ashtama Shani) sign from the Moon.

    Komilla Sutton names both, about two and a half years each (PDF p.163). The word
    "Dhaiya" is the popular Hindi name; no book we hold uses it.
    """
    jd0, changes = scan or _scan(ref_jd, back_years, ahead_years)
    return {
        "moon_rasi": moon_rasi,
        "reference_date": _date(ref_jd, tz),
        "timezone": tz,
        "fourth": _windows(moon_rasi, (3,), ref_jd, tz, birth_jd, jd0, changes),
        "eighth": _windows(moon_rasi, (7,), ref_jd, tz, birth_jd, jd0, changes),
        "merge_gap_days": MERGE_GAP_DAYS,
    }


def shani_periods(moon_rasi: int, ref_jd: float, tz: str, birth_jd: float | None = None) -> dict:
    """Sade Sati and Dhaiya from one scan of Shani's sign changes."""
    scan = _scan(ref_jd, 40.0, 40.0)
    return {"sade_sati": sade_sati(moon_rasi, ref_jd, tz, birth_jd, scan=scan),
            "dhaiya": dhaiya(moon_rasi, ref_jd, tz, birth_jd, scan=scan)}
