"""
Sub-planets (upagraha.py): BPHS Vol I ch.3 vv.61-74 and ch.25.

Run:  PYTHONUTF8=1 ../.venv/Scripts/python.exe test_upagraha.py
"""
import re

import upagraha as U


def _close(a, b, tol=1e-6):
    assert abs(((a - b + 180.0) % 360.0) - 180.0) <= tol, (a, b)


def test_dhooma_group_follows_the_verse():
    # vv.61-64, Sun at Taurus 10° (the book's own example Sun, p.43)
    g = U.dhooma_group(40.0)
    _close(g["dhooma"], 173 + 20 / 60)            # Sun + 4s 13°20′
    _close(g["vyatipata"], 360 - (173 + 20 / 60))  # 12 signs − Dhooma
    _close(g["paridhi"], g["vyatipata"] + 180)     # + 6 signs
    _close(g["chapa"], 360 - g["paridhi"])         # 12 signs − Parivesha
    _close(g["dhwaja"], g["chapa"] + 16 + 40 / 60)
    _close(g["dhwaja"] + 30, 40.0)                 # "By adding a sign to Upaketu, you get … the Sun"
    for sun in (0.0, 69.99, 123.4, 359.9):         # the closing identity holds for any Sun
        _close(U.dhooma_group(sun)["dhwaja"] + 30, sun)


def test_portion_lords():
    # Wednesday = 3. By day the weekday lord opens; by night the 5th weekday lord (vv.66-69).
    assert U.portion_lords(3, True) == ["mercury", "jupiter", "venus", "saturn", "sun", "moon", "mars", None]
    assert U.portion_lords(3, False) == ["sun", "moon", "mars", "mercury", "jupiter", "venus", "saturn", None]
    assert U.portion_lords(6, True)[0] == "saturn" and U.portion_lords(6, False)[0] == "mercury"
    s = U.portion_starts(0.0, 8.0, 3, True)
    assert s == {"ardhaprahara": 0.0, "yamaghantaka": 1.0, "gulika": 3.0, "kala": 4.0, "mrityu": 6.0}
    for wd in range(7):                            # Gulika is never in the lordless eighth part
        for day in (True, False):
            assert 0.0 <= U.portion_starts(0.0, 8.0, wd, day)["gulika"] <= 6.0


def test_pranapada_book_examples():
    # p.47: 16 gh 25 vi = 985 vighatikas = 394 minutes → 5s 20° = 170°
    m = 985 * 24 / 60.0
    _close(U.pranapada(15.0, m), 185.0)            # Sun Aries 15° (movable): Libra 5°
    _close(U.pranapada(45.0, m), 95.0)             # Sun Taurus 15° (fixed, + 240°): Cancer 5°
    _close(U.pranapada(75.0, m), 5.0)              # Sun Gemini 15° (dual, + 120°): Aries 5°


def test_every_house_has_its_verse_and_page():
    assert set(U.TEXT) == set(range(2, 86))
    for key, first in U.FIRST_VERSE.items():
        for h in range(1, 13):
            v = U.verse_for(key, h)
            assert v == first + h - 1 and v in U.PAGE
            want = ("ascendant" if h == 1 else U._EN_ORD[h])
            assert want in U.TEXT[v], (v, want)
            word = {"dhooma": "Dhuma", "vyatipata": "Vyatipata", "paridhi": "Paridhi", "chapa": "Chapa",
                    "dhwaja": "Dhwaja", "gulika": "Gulika", "pranapada": "Pranapada"}[key]
            assert word in U.TEXT[v], (v, word)


def test_withheld_verses_are_never_quoted():
    bad = re.compile(r"short-?lived|eunuch|others?'s? (wives|females)|other's (wives|females)|prostitut|given up by|bereft of wealth, wife", re.I)
    for v, text in U.TEXT.items():
        assert bool(bad.search(text)) == (v in U.WITHHELD), v
    for key in U.FIRST_VERSE:
        for h in range(1, 13):
            pt = {"key": key, "house": h, "name": key, "name_hi": key}
            out = U.effects([pt])
            v = U.verse_for(key, h)
            if v in U.WITHHELD:
                assert not out["matches"] and out["withheld"][0]["verse"] == v
                assert "text" not in out["withheld"][0]
            else:
                assert out["matches"][0]["text"] == U.TEXT[v] and not out["withheld"]


def test_uncertain_point_states_no_result():
    pt = {"key": "pranapada", "house": 1, "name": "Pranapada", "name_hi": "प्राणपद",
          "uncertain": True, "alt_house": 12}
    out = U.effects([pt])
    assert not out["matches"] and not out["withheld"]
    assert out["uncertain"][0]["alt_house"] == 12


def test_reference_chart():
    import test_reference_chart as T
    r = U.for_chart(T._chart())
    p = {x["key"]: x for x in r["points"]}
    # Dhooma's group, to the minute, as Parashara's Light prints it for this birth
    for k, (rasi, deg) in {"dhooma": (6, 23 + 20 / 60), "vyatipata": (5, 6 + 40 / 60), "paridhi": (11, 6 + 40 / 60),
                           "chapa": (0, 23 + 20 / 60), "dhwaja": (1, 10.0)}.items():
        assert p[k]["rasi"] == rasi and abs(p[k]["degree"] - deg) < 0.01, (k, p[k])
    # Gulika's group: same signs as that program (it uses the unrefracted sunrise; ours is within 1°)
    for k, (rasi, deg) in {"gulika": (1, 1.52), "kala": (8, 9.86), "mrityu": (9, 20.48),
                           "yamaghantaka": (11, 11.91), "ardhaprahara": (10, 15.15)}.items():
        assert p[k]["rasi"] == rasi and abs(p[k]["degree"] - deg) < 1.0, (k, p[k])
        assert p[k]["uncertain"] is False
    # Pranapada: Aquarius by one sunrise, Capricorn by the other → no verse
    assert p["pranapada"]["uncertain"] and {p["pranapada"]["rasi"], p["pranapada"]["alt_rasi"]} == {9, 10}
    fx = r["effects"]
    assert [m["verse"] for m in fx["matches"]] == [10, 21, 27, 40, 53, 65]
    assert [u["key"] for u in fx["uncertain"]] == ["pranapada"]
    assert "clock" not in str(r) and "sunrise_jd" not in str(r)


def test_chart_route_carries_it():
    import app as A
    cl = A.app.test_client()
    d = cl.post("/api/chart", json={"date": "1990-01-15", "time": "06:10", "latitude": 28.6139,
                                    "longitude": 77.209, "timezone": "Asia/Kolkata"}).get_json()
    up = d["analysis"]["upagrahas"]
    assert len(up["points"]) == 11 and up["effects"]["caution"]["citation"].startswith("BPHS")
    for pt in up["points"]:
        assert 1 <= pt["house"] <= 12 and 0 <= pt["degree"] < 30


if __name__ == "__main__":
    failed = 0
    for n, f in list(globals().items()):
        if n.startswith("test_"):
            try:
                f(); print("ok  ", n)
            except AssertionError as e:
                failed += 1; print("FAIL", n, e)
    print("ALL PASS" if not failed else f"{failed} FAILED")
    raise SystemExit(1 if failed else 0)
