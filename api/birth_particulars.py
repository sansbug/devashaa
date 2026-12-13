"""Birth particulars and the Hindu calendar at birth.

Clock and calendar arithmetic for the birth moment. No reading is drawn from it.
This block holds the birth time: it travels as a TOP-LEVEL chart field that a
shared link does not carry (it is not in shareCodec's SNAPSHOT_KEYS).

How each line is reckoned (the conventions are named on the page)
-----------------------------------------------------------------
* The Hindu day runs from sunrise to the next sunrise. Sunrise and sunset are the
  centre of the Sun's disc with refraction, as everywhere else in this engine.
* Ishtkaal: the time from that sunrise to the birth, in ghatis (60 to the day of
  24 hours), palas and vipalas.
* Local mean time: the zone time moved by four minutes of time for each degree
  between the place and the zone's meridian. Sidereal time: the local apparent
  sidereal time (Swiss Ephemeris `sidtime` plus the longitude).
* Tithi (12 degrees of the Moon from the Sun), Nakshatr (13 deg 20 min of the Moon),
  Yog (13 deg 20 min of the Sun plus the Moon) and Karana (6 degrees of the Moon
  from the Sun): each at sunrise with the moment it ends, and at birth.
  Sidereal longitudes (Lahiri).
* Lunar month: the amanta month (new moon to new moon), named by the sign the Sun
  enters in it (`panchang_masa`), and the purnimanta name beside it (full moon to
  full moon: in the dark half it is the NEXT month's name).
* Years: Saka = the civil year less 78 from Chaitra's bright first day (less 79
  before it). Vikram = the civil year plus 57 from its new year (plus 56 before
  it): the Chaitra-first reckoning turns with Saka, the Kartika-first reckoning at
  Kartika's bright first day.
* Ayana, Gola and season follow the Sun's TROPICAL longitude: Uttarayan from the
  winter solstice (270 degrees) to the summer solstice (90), Dakshinayan after
  it. North Gola from 0 to 180. Six seasons of 60 degrees, Vasant from 330.
* Western sun sign: the sign of the Sun's tropical longitude.

Against Parashara's Light 9 (reference chart, traced 2026-12-13)
----------------------------------------------------------------
Every line agrees to the second but those that hang on sunrise. PL9 prints
sunrise 05:21:09 and sunset 19:00:49. Ours with refraction are 05:18:06 and
19:03:52, and without refraction 05:21:10 and 19:00:48. So PL9 takes the Sun's
centre on the true horizon. Its Ishtkaal (42:52:08) and its ghati counts follow
from that sunrise. Both sunrises are in the payload (`geometric`); the site's own
stays the one with refraction, as for the sub-planets. See the test.
"""
from __future__ import annotations

from datetime import date, datetime

import swisseph as swe

import panchang as P
import panchang_masa as PM
import upagraha
import vedic
from vedic import NAKSHATRA_ARC, _norm360

SIGNS_EN = ("Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio",
            "Sagittarius", "Capricorn", "Aquarius", "Pisces")
RITU = ("vasant", "grishma", "varsha", "sharad", "hemant", "shishir")


def _limb_value(jd: float, kind: str) -> float:
    m, s = P._lon(jd, swe.MOON), P._lon(jd, swe.SUN)
    if kind == "nakshatra":
        return m
    if kind == "yoga":
        return _norm360(m + s)
    return _norm360(m - s)                       # tithi, karana


ARC = {"tithi": 12.0, "karana": 6.0, "nakshatra": NAKSHATRA_ARC, "yoga": NAKSHATRA_ARC}


def limb_at(jd: float, kind: str) -> tuple[int, float]:
    """(index, the moment it ends) of the limb running at jd."""
    arc = ARC[kind]
    idx = int(_limb_value(jd, kind) // arc + 1e-12)
    lo = jd
    hi = jd + 0.05
    while int(_limb_value(hi, kind) // arc + 1e-12) == idx:
        lo, hi = hi, hi + 0.05
    for _ in range(40):                          # halve to well under a second
        mid = (lo + hi) / 2.0
        if int(_limb_value(mid, kind) // arc + 1e-12) == idx:
            lo = mid
        else:
            hi = mid
    return idx, hi


def _name(kind: str, idx: int) -> dict:
    if kind == "tithi":
        k = idx % 15
        en, hi = P._TITHI[k], P._TITHI_HI[k]
        if k == 14:
            en, hi = ("Pūrṇimā", "पूर्णिमा") if idx < 15 else ("Amāvāsyā", "अमावस्या")
        return {"index": idx + 1, "name": en, "name_hi": hi,
                "paksha": "shukla" if idx < 15 else "krishna", "number_in_paksha": k + 1}
    if kind == "nakshatra":
        return {"index": idx + 1, "name": vedic.NAKSHATRAS[idx][1], "name_hi": P._NAK_HI[idx]}
    if kind == "yoga":
        return {"index": idx + 1, "name": P._YOGA[idx], "name_hi": P._YOGA_HI[idx]}
    en, _bad = P._karana_name(idx // 2, 0.0 if idx % 2 == 0 else 0.75)
    return {"index": idx + 1, "name": en, "name_hi": P._KARANA_HI.get(en, en)}


def _clock(jd_ut: float, off_hours: float) -> str:
    y, m, d, h = swe.revjul(jd_ut + off_hours / 24.0, swe.GREG_CAL)
    s = int(round(h * 3600.0))
    if s >= 86400:
        y, m, d, _ = swe.revjul(jd_ut + off_hours / 24.0 + 0.5 / 86400.0, swe.GREG_CAL)
        s = 0
    return f"{int(y):04d}-{int(m):02d}-{int(d):02d} {s // 3600:02d}:{s % 3600 // 60:02d}:{s % 60:02d}"


def _hms(hours: float, signed: bool = False) -> str:
    sign = "-" if hours < 0 else ("+" if signed else "")
    s = int(round(abs(hours) * 3600.0))
    return f"{sign}{s // 3600:02d}:{s % 3600 // 60:02d}:{s % 60:02d}"


def ghatis(days: float) -> dict:
    v = int(round(days * 60.0 * 3600.0))         # vipalas
    return {"ghati": v // 3600, "pala": v % 3600 // 60, "vipala": v % 60}


def years(civil_year: int, civil_month: int, amanta_index: int) -> dict:
    """Saka and the two Vikram years. `amanta_index` 0 = Chaitra ... 11 = Phalgun."""
    before_chaitra = civil_month <= 4 and amanta_index >= 9
    after_kartika = civil_month >= 9 and amanta_index >= 7
    return {"saka": civil_year - (79 if before_chaitra else 78),
            "vikram_chaitradi": civil_year + (56 if before_chaitra else 57),
            "vikram_kartikadi": civil_year + (57 if after_kartika else 56)}


def compute(jd_ut: float, latitude: float, longitude_east: float, local_dt: datetime) -> dict:
    vedic._configure_thread()
    geopos = (longitude_east, latitude, 0.0)
    sunrise, sunset, next_sunrise = upagraha._sun_events(jd_ut, geopos)
    jd_local = swe.julday(local_dt.year, local_dt.month, local_dt.day,
                          local_dt.hour + local_dt.minute / 60.0 + local_dt.second / 3600.0,
                          swe.GREG_CAL)
    off = (jd_local - jd_ut) * 24.0                                  # zone offset, hours east
    y, m, d, _h = swe.revjul(sunrise + off / 24.0, swe.GREG_CAL)
    weekday = (date(int(y), int(m), int(d)).weekday() + 1) % 7       # 0 = Sunday, of the Hindu day

    lmt_corr = longitude_east / 15.0 - off
    lmt = (local_dt.hour + local_dt.minute / 60.0 + local_dt.second / 3600.0 + lmt_corr) % 24.0
    sidereal = (swe.sidtime(jd_ut) + longitude_east / 15.0) % 24.0
    sun_trop = swe.calc_ut(jd_ut, swe.SUN, swe.FLG_SWIEPH)[0][0] % 360.0

    limbs = {}
    for kind in ("tithi", "nakshatra", "yoga", "karana"):
        i0, end0 = limb_at(sunrise, kind)
        i1, end1 = limb_at(jd_ut, kind)
        limbs[kind] = {
            "at_sunrise": {**_name(kind, i0), "ends": _clock(end0, off),
                           "ends_ghatis": ghatis(end0 - sunrise)},
            "at_birth": {**_name(kind, i1), "ends": _clock(end1, off)},
        }

    tithi_idx = limbs["tithi"]["at_birth"]["index"] - 1
    prev_nm, next_nm = PM._new_moons_around(jd_ut)
    s_start = int(PM._lon(prev_nm + 1e-3, swe.SUN) // 30)
    s_end = int(PM._lon(next_nm - 1e-3, swe.SUN) // 30)
    a_idx = s_end % 12
    p_idx = (a_idx + 1) % 12 if tithi_idx >= 15 else a_idx
    month = {"amanta": {"index": a_idx, "name": PM.AMANTA_MONTHS[a_idx], "name_hi": PM.AMANTA_MONTHS_HI[a_idx]},
             "purnimanta": {"index": p_idx, "name": PM.AMANTA_MONTHS[p_idx], "name_hi": PM.AMANTA_MONTHS_HI[p_idx]},
             "adhika": s_start == s_end}

    # The same three moments for the Sun's centre on the true horizon (no refraction):
    # the verses say "sunrise" and do not say which, and other programs use this one.
    try:
        g_rise, g_set, g_next = upagraha._sun_events(jd_ut, geopos, swe.BIT_NO_REFRACTION)
        geometric = {"sunrise": _clock(g_rise, off), "sunset": _clock(g_set, off),
                     "next_sunrise": _clock(g_next, off), "ishtkaal": ghatis(jd_ut - g_rise)}
    except Exception:  # noqa: BLE001 - the cross-check must not cost the block
        geometric = None

    return {
        "geometric": geometric,
        "weekday": weekday,
        "civil_weekday": (local_dt.weekday() + 1) % 7,
        "sunrise": _clock(sunrise, off), "sunset": _clock(sunset, off),
        "next_sunrise": _clock(next_sunrise, off),
        "is_day": sunrise <= jd_ut < sunset,
        "ishtkaal": ghatis(jd_ut - sunrise),
        "utc": _clock(jd_ut, 0.0),
        "zone_offset": _hms(off, signed=True),
        "lmt_correction": _hms(lmt_corr, signed=True),
        "local_mean_time": _hms(lmt),
        "sidereal_time": _hms(sidereal),
        "western_sun_sign": int(sun_trop // 30),
        "western_sun_sign_name": SIGNS_EN[int(sun_trop // 30)],
        "ayana": "uttarayan" if (sun_trop >= 270.0 or sun_trop < 90.0) else "dakshinayan",
        "gola": "north" if sun_trop < 180.0 else "south",
        "season": RITU[int(((sun_trop + 30.0) % 360.0) // 60.0)],
        "paksha": limbs["tithi"]["at_birth"]["paksha"],
        "month": month,
        "years": years(local_dt.year, local_dt.month, a_idx),
        **limbs,
    }


def for_chart(chart: "vedic.VedicChart") -> dict:
    local_dt = datetime.strptime(chart.local_time, "%Y-%m-%d %H:%M:%S")
    return compute(chart.jd_ut, chart.latitude, chart.longitude, local_dt)
