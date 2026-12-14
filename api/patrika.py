"""The marks a traditional janm-patrika writes beside each Dasha period.

A hand-written patrika dates every Maha-Dasha and Antar-Dasha the old way: the
Vikram Samvat year in which the period begins, and the Sun's sidereal place at
that moment (its sign counted 0-11, then degree, minute and second). The row of
words above the years (hāyana, śarad, saṃvat, varṣa, abda, samā, vatsara) are
all words for "year", and the words above the Sun's place (sūrya, arka, ravi,
bhānu, mitra, pūṣā, bhaga …) are all names of the Sun: they label, they do not
count. Owner, 2026-12-14, from the family patrika.

This module computes the two numbers only. The Sun is the same Lahiri sidereal
Sun as the chart's; the year is birth_particulars.years() (Chaitra-ādi) at the
period's start.
"""
from __future__ import annotations

from datetime import datetime
from zoneinfo import ZoneInfo

import swisseph as swe

import birth_particulars as B
import panchang_masa as PM
import vedic
from vedic import _norm360


def _jd_ut(local: str, tz: ZoneInfo) -> tuple[float, datetime]:
    """'YYYY-MM-DD HH:MM' in the chart's zone -> (Julian day UT, local datetime)."""
    dt = datetime.strptime(local.strip()[:16], "%Y-%m-%d %H:%M").replace(tzinfo=tz)
    u = dt.astimezone(ZoneInfo("UTC"))
    jd = swe.julday(u.year, u.month, u.day, u.hour + u.minute / 60.0 + u.second / 3600.0, swe.GREG_CAL)
    return jd, dt


def _dms(lon: float) -> dict:
    s = int(round(_norm360(lon) * 3600.0)) % (360 * 3600)
    return {"sign": s // 108000, "degree": s % 108000 // 3600, "minute": s % 3600 // 60, "second": s % 60}


def mark(local: str, tz_name: str) -> dict:
    """The Vikram year and the Sun's sidereal place at one local moment."""
    vedic._configure_thread()
    tz = ZoneInfo(tz_name or "UTC")
    jd, dt = _jd_ut(local, tz)
    sun = PM._lon(jd, swe.SUN)
    # The amanta month at that moment decides whether Chaitra (the new Vikram year) has begun.
    _prev, nxt = PM._new_moons_around(jd)
    a_idx = int(PM._lon(nxt - 1e-3, swe.SUN) // 30) % 12
    yrs = B.years(dt.year, dt.month, a_idx)
    return {"at": local, "vikram": yrs["vikram_chaitradi"], "saka": yrs["saka"], "sun": _dms(sun)}


def marks(times: list[str], tz_name: str) -> list[dict]:
    return [mark(t, tz_name) for t in times]
