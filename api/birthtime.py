"""Birth-time sensitivity: what in the chart moves if the birth time is a little off.

Many people do not know their birth time to the minute. This module re-casts the
chart through the same engine as /api/chart (vedic.compute_chart) at a few times
around the given one, and reports only facts that can be read off those charts:

- the Lagn sign and degree, and the Nakshatr and pada of the Lagn and the Moon;
- the Lagn of the divisional charts D3, D7, D9, D10, D12 and D60;
- the Vimsottari Maha-Dasha and Antar-Dasha running today, with their dates;
- the exact clock window in which the Lagn, the D9 Lagn (which is also the Lagn's
  pada), the D10 Lagn, the Moon's pada and the Moon's Nakshatr stay as they are (found by bisection to about a second).

No text is applied and nothing is judged. It is geometry: how fast the rising
degree and the Moon move against the edges of signs and padas. The same edges
are what vargas.edge_sensitivity reports for an ayanamsa difference.
"""
from __future__ import annotations

from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

import swisseph as swe

from vargas import varga_sign
from vedic import CALC_FLAGS, _configure_thread, compute_chart
from vimshottari import DEFAULT_YEAR_DAYS, _YEARS, build_vimshottari

OFFSETS_MIN = (-30, -10, -5, 0, 5, 10, 30)
VARGA_KEYS = ("D3", "D7", "D9", "D10", "D12", "D60")
PADA_DEG = 360.0 / 108.0
_MIN = 1.0 / 1440.0          # one minute in days
_SEC = 1.0 / 86400.0


def _shift_local(local_dt: datetime, tz_name: str, minutes: float) -> datetime:
    """The wall-clock time `minutes` of real time after `local_dt` (DST-safe)."""
    tz = ZoneInfo(tz_name)
    utc = local_dt.replace(tzinfo=tz).astimezone(timezone.utc) + timedelta(minutes=minutes)
    return utc.astimezone(tz).replace(tzinfo=None)


def _jd_local(jd: float, tz_name: str) -> str:
    y, m, d, hf = swe.revjul(jd, swe.GREG_CAL)
    dt = datetime(y, m, d, tzinfo=timezone.utc) + timedelta(hours=hf)
    return dt.astimezone(ZoneInfo(tz_name)).strftime("%Y-%m-%d %H:%M:%S")


def _now_jd() -> float:
    now = datetime.now(timezone.utc)
    return swe.julday(now.year, now.month, now.day,
                      now.hour + now.minute / 60.0 + now.second / 3600.0, swe.GREG_CAL)


def _running(dasha: dict) -> dict:
    """The Maha-Dasha and Antar-Dasha flagged is_current, with their dates."""
    out = {"maha": None, "antar": None}
    for m in dasha["mahadashas"]:
        if m["is_current"]:
            out["maha"] = {"lord": m["lord"], "start": m["start"], "end": m["end"]}
            for a in m["sub"]:
                if a["is_current"]:
                    out["antar"] = {"lord": a["lord"], "start": a["start"], "end": a["end"]}
    return out


def _nak(n) -> dict:
    return {"index": n.index, "name": n.name, "name_iast": n.name_iast, "pada": n.pada}


def _snapshot(chart, year_days: float, now_jd: float) -> dict:
    moon = next(g for g in chart.grahas if g.key == "moon")
    lon = chart.lagna_longitude % 360.0
    within = lon % 30.0
    d = int(within)
    m = int((within - d) * 60.0)
    dasha = build_vimshottari(chart.jd_ut, moon.nakshatra.index, moon.nakshatra.fraction,
                              depth=2, as_of_jd=now_jd, tz_name=chart.timezone,
                              year_days=year_days)
    # The first Maha's notional start lies this many days before birth.
    elapsed = moon.nakshatra.fraction * _YEARS[dasha["starting_lord"]] * year_days
    return {
        "local_time": chart.local_time[:16],
        "lagna": {"rasi": chart.lagna_rasi, "longitude": lon, "degree": d, "minute": m,
                  "nakshatra": _nak(chart.lagna_nakshatra)},
        "moon": {"rasi": moon.rasi, "longitude": moon.longitude,
                 "nakshatra": _nak(moon.nakshatra)},
        "vargas": {k: chart.lagna_vargas[k] for k in VARGA_KEYS},
        "dasha": {
            "starting_lord": dasha["starting_lord"],
            "balance_at_birth": dasha["balance_at_birth"],
            "_anchor_jd": chart.jd_ut - elapsed,
            **_running(dasha),
        },
    }


def _edge(fn, jd0: float, direction: int, limit_min: float) -> float | None:
    """JD at which fn() first differs from fn(jd0), walking `direction` in one-minute
    steps up to `limit_min`, then bisected to about a second. None past the limit."""
    here = fn(jd0)
    prev = jd0
    steps = int(limit_min)
    for i in range(1, steps + 1):
        jd = jd0 + direction * i * _MIN
        if fn(jd) != here:
            a, b = prev, jd                    # a has `here`, b does not
            while abs(b - a) > _SEC / 2:
                mid = (a + b) / 2
                if fn(mid) == here:
                    a = mid
                else:
                    b = mid
            return b
        prev = jd
    return None


def windows(jd0: float, latitude: float, longitude: float, tz_name: str,
            limit_min: float = 720) -> dict:
    """For each quantity, the clock window around jd0 in which it stays as it is."""
    _configure_thread()

    def asc(jd):
        return swe.houses_ex(jd, latitude, longitude, b"W", swe.FLG_SIDEREAL)[1][0] % 360.0

    def moon(jd):
        return swe.calc_ut(jd, swe.MOON, CALC_FLAGS)[0][0] % 360.0

    fns = {
        "lagna": lambda jd: int(asc(jd) // 30),
        "d9": lambda jd: varga_sign("D9", asc(jd)),
        "d10": lambda jd: varga_sign("D10", asc(jd)),
        "moon_pada": lambda jd: int(moon(jd) // PADA_DEG),
        "moon_nakshatra": lambda jd: int(moon(jd) // (PADA_DEG * 4)),
    }
    out = {}
    for key, fn in fns.items():
        lo = _edge(fn, jd0, -1, limit_min)
        hi = _edge(fn, jd0, +1, limit_min)
        out[key] = {
            "from": _jd_local(lo, tz_name) if lo is not None else None,
            "to": _jd_local(hi, tz_name) if hi is not None else None,
            "minutes_before": round((jd0 - lo) * 1440.0, 2) if lo is not None else None,
            "minutes_after": round((hi - jd0) * 1440.0, 2) if hi is not None else None,
            "limit_minutes": limit_min,
        }
    return out


def _field_values(s: dict) -> dict:
    """The comparable value of each row of the table, for one snapshot."""
    vals = {
        "lagna": s["lagna"]["rasi"],
        "lagna_nakshatra": (s["lagna"]["nakshatra"]["index"], s["lagna"]["nakshatra"]["pada"]),
        "moon_nakshatra": (s["moon"]["nakshatra"]["index"], s["moon"]["nakshatra"]["pada"]),
        "maha": s["dasha"]["maha"] and s["dasha"]["maha"]["lord"],
        "antar": s["dasha"]["antar"] and s["dasha"]["antar"]["lord"],
    }
    for k in VARGA_KEYS:
        vals[k] = s["vargas"][k]
    return vals


def strip(snaps: list[dict]) -> dict:
    """Per row: the smallest shift, earlier and later, at which the value differs."""
    base = next(s for s in snaps if s["offset"] == 0)
    bv = _field_values(base)
    out = {}
    for key in bv:
        first = {"earlier": None, "later": None}
        for s in sorted(snaps, key=lambda s: abs(s["offset"])):
            if s["offset"] == 0:
                continue
            side = "earlier" if s["offset"] < 0 else "later"
            if first[side] is None and _field_values(s)[key] != bv[key]:
                first[side] = abs(s["offset"])
        steady = first["earlier"] is None and first["later"] is None
        out[key] = {"steady": steady, **first}
    return out


def sensitivity(local_dt: datetime, latitude: float, longitude: float, tz_name: str,
                offsets=OFFSETS_MIN, year_days: float = DEFAULT_YEAR_DAYS,
                now_jd: float | None = None) -> dict:
    now_jd = _now_jd() if now_jd is None else now_jd
    snaps = []
    for off in offsets:
        dt = _shift_local(local_dt, tz_name, off)
        chart = compute_chart(local_dt=dt, latitude=latitude, longitude=longitude,
                              tz_name=tz_name)
        s = _snapshot(chart, year_days, now_jd)
        s["offset"] = off
        snaps.append(s)
    base = next(s for s in snaps if s["offset"] == 0)
    for s in snaps:
        # Every Vimsottari date moves by the same number of days while the
        # starting lord is the same: the shift of the notional first start.
        same = s["dasha"]["starting_lord"] == base["dasha"]["starting_lord"]
        s["dasha"]["shift_days"] = (round(s["dasha"]["_anchor_jd"] - base["dasha"]["_anchor_jd"], 1)
                                    if same else None)
    rows = strip(snaps)
    for s in snaps:
        s["dasha"].pop("_anchor_jd", None)
    base_jd = compute_chart(local_dt=local_dt, latitude=latitude, longitude=longitude,
                            tz_name=tz_name).jd_ut
    return {
        "offsets": list(offsets),
        "timezone": tz_name,
        "year_days": year_days,
        "snapshots": snaps,
        "strip": rows,
        "windows": windows(base_jd, latitude, longitude, tz_name),
        "method": ("Each column is the chart re-cast through the site's chart engine at that "
                   "time. Windows are found by stepping one minute and bisecting to about a "
                   "second. Geometry only: no text is applied."),
    }
