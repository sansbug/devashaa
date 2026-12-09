"""Bhāva Chalit (Śrīpati): our trisection must agree with Swiss Ephemeris's own b"S" houses, and the
reference chart's shifts are pinned. Run: cd api && ../.venv/Scripts/python.exe -c "import test_chalit as T; [getattr(T,n)() for n in dir(T) if n.startswith('test_')]"
"""
from datetime import datetime

import swisseph as swe

import chalit
import vedic

CHARTS = [
    (datetime(1975, 6, 25, 23, 45), 28.6519, 77.2315, "Asia/Kolkata"),
    (datetime(1960, 8, 15, 10, 0), 28.6519, 77.2315, "Asia/Kolkata"),
    (datetime(1990, 1, 1, 12, 0), 28.6519, 77.2315, "Asia/Kolkata"),
    (datetime(1985, 8, 15, 6, 30), 19.076, 72.8777, "Asia/Kolkata"),
    (datetime(2001, 3, 21, 18, 45), 51.5074, -0.1278, "Europe/London"),
    (datetime(1990, 4, 14, 6, 30), 28.6519, 77.2315, "Asia/Kolkata"),
]


def _close(a, b, tol=1e-6):
    return abs((a - b + 180.0) % 360.0 - 180.0) < tol


def test_sandhis_match_swiss_ephemeris_sripati():
    for dt, lat, lon, tz in CHARTS:
        c = vedic.compute_chart(dt, lat, lon, tz)
        cusps, ascmc = swe.houses_ex(c.jd_ut, lat, lon, b"S", swe.FLG_SIDEREAL)
        ours = c.chalit["sandhi"]
        assert all(_close(ours[i], cusps[i], 1e-3) for i in range(12)), (dt, ours, list(cusps[:12]))


def test_madhyas_of_the_angles():
    c = vedic.compute_chart(*CHARTS[0])
    m = c.chalit["madhya"]
    assert _close(m[0], c.lagna_longitude, 1e-3) and _close(m[9], c.chalit["mc"], 1e-3)
    assert _close(m[6], c.lagna_longitude + 180, 1e-3) and _close(m[3], c.chalit["mc"] + 180, 1e-3)


def test_reference_chart_shifts():
    # Kumbh Lagn at 28°17': by the Lagn's degree several planets fall a house back
    c = vedic.compute_chart(*CHARTS[0])
    h = c.chalit["houses"]
    assert h["jupiter"] == 2 and h["venus"] == 6, h
    shifted = {s["graha"] for s in c.chalit["shifts"]}
    assert shifted == {k for k, v in h.items() if v != next(g.bhava for g in c.grahas if g.key == k)}
    assert all(s["rasi_house"] != s["chalit_house"] for s in c.chalit["shifts"])


def test_house_of_wraps_zero_aries():
    start = chalit.sandhis(chalit.madhyas(350.0, 260.0))
    # middles 320 / 350 / 20: the 1st house runs 335 to 5
    assert chalit.house_of(336.0, start) == 1 and chalit.house_of(4.0, start) == 1 and chalit.house_of(6.0, start) == 2
