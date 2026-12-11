"""Special Lagns: Bhava Lagn, Hora Lagn and Ghati Lagn. BPHS Vol I ch.5 vv.1-9.

Source: R. Santhanam's translation (Ranjan Publications), read from the PAGE
IMAGES of the owner's scan, printed pp.62-64.

THE CALCULATION, as the verses give it. All three start from the Sun's
longitude AT SUNRISE and add for the time from sunrise to birth:

    Bhava Lagn (vv.2-3)   one sign in 5 ghatis      6 degrees a ghati
    Hora Lagn  (vv.4-5)   one sign in 2.5 ghatis   12 degrees a ghati
    Ghati Lagn (vv.6-8)   one sign in 1 ghati      30 degrees a ghati

The translator's example (birth at 12gh 30vi, Sun at sunrise 4s 12°) gives
Libra 27°, Capricorn 12° and Leo 27°: test_special_lagna pins all three.

v.9 is the use the sage states: keep the planets where they are and read
their houses from each special Lagn as from the natal one. The payload lists
each planet's house from each Lagn. That count is the verse's; no result is
drawn from it here, because the chapter states none.

WHAT IS OURS
  * Which sunrise. The verse says sunrise and does not say which. The places
    are computed with this engine's sunrise (disc centre, refraction) and with
    the geometric one (no refraction). When the two put a Lagn in different
    signs it is marked `uncertain`, with the other sign, and no house count
    is given for it. On the reference chart the geometric sunrise reproduces
    Parashara's Light to the arc-minute; ours is within four degrees and in
    the same signs.

NOT BUILT / NOT REGISTERED
  * Varnada (vv.10-15). The text's only stated use for it is the Varnada Dasa,
    "just by knowing which, one can deal with the longevity of a native", and
    vv.16-20 are lifespans (the native's, the spouse's, the parents'). This
    site never dates a lifespan, so Varnada is not computed or shown.
  * The translator's Notes: the "same bhava in all four charts" reading and
    the Benares edition's cusp rules are his, not verses.
  * Indu Lagn and Shree Lagn are not in this chapter.
"""
from __future__ import annotations

import swisseph as swe

import upagraha
import vedic

SOURCE = {"id": "bphs", "text": "Bṛhat Parāśara Horā Śāstra", "author": "Parāśara",
          "translator": "R. Santhanam", "tier": "sloka"}
ORDER = ("bhava", "hora", "ghati")
RATE = {"bhava": 6.0, "hora": 12.0, "ghati": 30.0}          # degrees a ghati
NAMES = {"bhava": ("Bhava Lagn", "भाव लग्न"), "hora": ("Hora Lagn", "होरा लग्न"),
         "ghati": ("Ghati Lagn", "घटी लग्न")}
CITATION = {"bhava": "BPHS Vol I ch.5 vv.2-3 (printed p.62)",
            "hora": "BPHS Vol I ch.5 vv.4-5 (printed p.63)",
            "ghati": "BPHS Vol I ch.5 vv.6-8 (printed pp.63-64)"}
USE = {"verses": "9", "citation": "BPHS Vol I ch.5 v.9 (printed p.64)",
       "text": ("Keeping the planets at birth as it is, prepare various Bhava charts with respect to "
                "each special ascendant and analyse as done for the natal ascendant.")}
GRAHAS = ("sun", "moon", "mars", "mercury", "jupiter", "venus", "saturn", "rahu", "ketu")


def longitudes(sun_at_sunrise: float, ghatis: float) -> dict[str, float]:
    """The three special Lagns for a Sun at sunrise and the ghatis elapsed since."""
    return {k: (sun_at_sunrise + ghatis * RATE[k]) % 360.0 for k in ORDER}


def _at(jd_ut: float, geopos, extra_flag: int = 0) -> dict[str, float]:
    sunrise, _sunset, _next = upagraha._sun_events(jd_ut, geopos, extra_flag)
    sun0 = swe.calc_ut(sunrise, swe.SUN, swe.FLG_SIDEREAL)[0][0]
    return longitudes(sun0, (jd_ut - sunrise) * 60.0)


def for_chart(chart: "vedic.VedicChart") -> dict:
    """Places of the three special Lagns and each planet's house from them.
    No clock time is returned: the result rides in `analysis`."""
    vedic._configure_thread()
    geopos = (chart.longitude, chart.latitude, 0.0)
    lons = _at(chart.jd_ut, geopos)
    try:
        alt = _at(chart.jd_ut, geopos, swe.BIT_NO_REFRACTION)
    except Exception:  # noqa: BLE001 — the cross-check must not cost the places
        alt = {}
    rasi_of = {g.key: g.rasi for g in chart.grahas if g.key in GRAHAS}
    points = []
    houses = {k: {"lagna": (r - chart.lagna_rasi) % 12 + 1} for k, r in rasi_of.items()}
    for k in ORDER:
        lon = lons[k]
        rasi = int(lon // 30.0) % 12
        pt = {"key": k, "name": NAMES[k][0], "name_hi": NAMES[k][1], "longitude": round(lon, 4),
              "rasi": rasi, "degree": round(lon % 30.0, 4), "citation": CITATION[k], "uncertain": False}
        if k in alt and int(alt[k] // 30.0) % 12 != rasi:
            pt.update(uncertain=True, alt_rasi=int(alt[k] // 30.0) % 12)
        points.append(pt)
        for g, r in rasi_of.items():
            houses[g][k] = None if pt["uncertain"] else (r - rasi) % 12 + 1
    return {"source": SOURCE, "points": points, "houses": houses, "use": USE}
