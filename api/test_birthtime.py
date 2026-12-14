"""Birth-time sensitivity (birthtime.py, /api/chart/sensitivity).

Run like the other tests (no pytest in the venv):
    cd api && PYTHONUTF8=1 ../.venv/Scripts/python.exe -c "import test_birthtime as T; [getattr(T, n)() for n in dir(T) if n.startswith('test_')]; print('ok')"
"""
from datetime import datetime

import swisseph as swe

import birthtime as B
from vargas import varga_sign
from vedic import compute_chart

DT, LAT, LON, TZ = datetime(1990, 5, 15, 10, 30), 28.6139, 77.2090, "Asia/Kolkata"
NOW = swe.julday(2026, 12, 14, 12.0, swe.GREG_CAL)   # fixed "today", so the test does not drift
_R = None


def _r():
    global _R
    if _R is None:
        _R = B.sensitivity(DT, LAT, LON, TZ, now_jd=NOW)
    return _R


def test_given_column_is_the_chart_itself():
    c = compute_chart(DT, LAT, LON, TZ)
    base = next(s for s in _r()["snapshots"] if s["offset"] == 0)
    assert base["lagna"]["rasi"] == c.lagna_rasi
    assert base["vargas"]["D9"] == c.lagna_vargas["D9"]
    assert base["lagna"]["nakshatra"]["index"] == c.lagna_nakshatra.index
    assert [s["offset"] for s in _r()["snapshots"]] == list(B.OFFSETS_MIN)


def test_each_column_is_a_recast_at_that_time():
    for s in _r()["snapshots"]:
        c = compute_chart(B._shift_local(DT, TZ, s["offset"]), LAT, LON, TZ)
        assert s["lagna"]["rasi"] == c.lagna_rasi and s["vargas"]["D60"] == c.lagna_vargas["D60"]
        assert s["local_time"] == c.local_time[:16]


def test_windows_are_real_edges():
    """Just inside a window the value is the given one; just outside it is not."""
    c = compute_chart(DT, LAT, LON, TZ)
    asc = lambda jd: swe.houses_ex(jd, LAT, LON, b"W", swe.FLG_SIDEREAL)[1][0] % 360.0
    for key, fn in (("lagna", lambda jd: int(asc(jd) // 30)),
                    ("d9", lambda jd: varga_sign("D9", asc(jd)))):
        w = _r()["windows"][key]
        here = fn(c.jd_ut)
        for side, sign in (("minutes_before", -1), ("minutes_after", +1)):
            m = w[side]
            assert m is not None and m > 0
            assert fn(c.jd_ut + sign * (m - 0.05) / 1440) == here
            assert fn(c.jd_ut + sign * (m + 0.05) / 1440) != here


def test_strip_agrees_with_windows():
    """A window shorter than 5 min on one side means the strip says 'changes at 5' on that side."""
    r = _r()
    for wkey, skey in (("lagna", "lagna"), ("d9", "D9"), ("d10", "D10")):
        w, s = r["windows"][wkey], r["strip"][skey]
        for side, mkey in (("earlier", "minutes_before"), ("later", "minutes_after")):
            m = w[mkey]
            first = next((o for o in (5, 10, 30) if m is not None and m < o), None)
            assert s[side] == first, (wkey, side, m, s)


def test_dasha_dates_move_with_the_moon():
    """A later birth puts the Moon further into its Nakshatr: every Dasha date comes earlier."""
    snaps = {s["offset"]: s for s in _r()["snapshots"]}
    assert snaps[0]["dasha"]["shift_days"] == 0
    assert snaps[30]["dasha"]["shift_days"] < 0 < snaps[-30]["dasha"]["shift_days"]
    assert abs(snaps[30]["dasha"]["shift_days"] + snaps[-30]["dasha"]["shift_days"]) < 1.0
    assert snaps[0]["dasha"]["maha"]["lord"] and snaps[0]["dasha"]["antar"]["lord"]


def test_endpoint():
    from app import app
    cl = app.test_client()
    assert cl.post("/api/chart/sensitivity", json={"date": "1990-05-15"}).status_code == 400
    r = cl.post("/api/chart/sensitivity", json={"date": "1990-05-15", "time": "10:30",
                                                "latitude": LAT, "longitude": LON, "timezone": TZ})
    assert r.status_code == 200
    j = r.get_json()
    assert set(j) >= {"snapshots", "strip", "windows", "offsets"}
    assert "name" not in j and all("name" not in s for s in j["snapshots"])
