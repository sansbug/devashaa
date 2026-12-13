"""Birth particulars and the Hindu calendar at birth, pinned to Parashara's Light 9.

Run: cd api && PYTHONUTF8=1 ../.venv/Scripts/python.exe test_birth_particulars.py
"""
import birth_particulars as B
import test_reference_chart as T


def _d():
    return B.for_chart(T._chart())


def _secs(stamp):
    h, m, s = (int(x) for x in stamp[-8:].split(":"))
    return h * 3600 + m * 60 + s


def test_clock_lines_agree_with_parasharas_light():
    # PL9: GMT 17:00:00, LMT correction -00:08:36, local mean time 22:21:24,
    # sidereal time 16:34:15, Western sun sign Cancer, Wednesday.
    d = _d()
    assert d["utc"].endswith("17:00:00") and d["zone_offset"] == "+05:30:00"
    assert d["lmt_correction"] == "-00:08:36" and d["local_mean_time"] == "22:21:24"
    assert d["sidereal_time"] == "16:34:15"
    assert d["western_sun_sign_name"] == "Cancer" and d["weekday"] == 3


def test_calendar_lines_agree_with_parasharas_light():
    # PL9: Vikram 2032 (Chaitradi, Ashadha) and 2031 (Kartikadi, Jyeshtha), Saka 1897,
    # Dakshinayan / Uttar, Varsha, Krishna.
    d = _d()
    assert d["years"] == {"saka": 1897, "vikram_chaitradi": 2032, "vikram_kartikadi": 2031}
    assert d["month"]["amanta"]["index"] == 2 and d["month"]["purnimanta"]["index"] == 3
    assert (d["ayana"], d["gola"], d["season"], d["paksha"]) == ("dakshinayan", "north", "varsha", "krishna")


def test_five_limbs_agree_with_parasharas_light_to_two_seconds():
    # PL9: Krishna Dwitiya to 23:20:00; Purvashadha to 09:15:10, Uttarashadha at birth;
    # Indra to 03:59:01 next day; Taitila to 10:54:49, Gara at birth.
    d = _d()
    t, n, y, k = d["tithi"], d["nakshatra"], d["yoga"], d["karana"]
    assert t["at_sunrise"]["number_in_paksha"] == 2 == t["at_birth"]["number_in_paksha"]
    assert abs(_secs(t["at_sunrise"]["ends"]) - _secs("23:20:00")) <= 2
    assert (n["at_sunrise"]["index"], n["at_birth"]["index"]) == (20, 21)
    assert abs(_secs(n["at_sunrise"]["ends"]) - _secs("09:15:10")) <= 2
    assert y["at_sunrise"]["name"] == "Indra" == y["at_birth"]["name"]
    assert y["at_sunrise"]["ends"].startswith("1975-06-26") and abs(_secs(y["at_sunrise"]["ends"]) - _secs("03:59:01")) <= 2
    assert (k["at_sunrise"]["name"], k["at_birth"]["name"]) == ("Taitila", "Gara")
    assert abs(_secs(k["at_sunrise"]["ends"]) - _secs("10:54:49")) <= 2


def test_sunrise_difference_is_refraction():
    # PL9: sunrise 05:21:09, sunset 19:00:49, Ishtkaal 42:52:08 ghatis. That is the Sun's
    # centre on the true horizon. Ours, with refraction, is about three minutes earlier.
    d = _d()
    g = d["geometric"]
    assert abs(_secs(g["sunrise"]) - _secs("05:21:09")) <= 2
    assert abs(_secs(g["sunset"]) - _secs("19:00:49")) <= 2
    assert (g["ishtkaal"]["ghati"], g["ishtkaal"]["pala"]) == (42, 52) and abs(g["ishtkaal"]["vipala"] - 8) <= 5
    assert 150 <= _secs(g["sunrise"]) - _secs(d["sunrise"]) <= 240
    assert d["ishtkaal"]["ghati"] == 42 and d["is_day"] is False


def test_year_rules():
    # January, in Pausha: before Chaitra and before the next Kartika.
    assert B.years(1990, 1, 9) == {"saka": 1911, "vikram_chaitradi": 2046, "vikram_kartikadi": 2046}
    # April, already in Chaitra: the Chaitra-first years have turned.
    assert B.years(1990, 4, 0) == {"saka": 1912, "vikram_chaitradi": 2047, "vikram_kartikadi": 2046}
    # March, still in Phalgun: not yet.
    assert B.years(1990, 3, 11)["saka"] == 1911
    # November, in Kartika: the Kartika-first year has turned too.
    assert B.years(1990, 11, 7) == {"saka": 1912, "vikram_chaitradi": 2047, "vikram_kartikadi": 2047}
    # October, still in Ashwin: not yet.
    assert B.years(1990, 10, 6)["vikram_kartikadi"] == 2046


def test_limb_ends_after_the_moment_and_ghatis_add_up():
    d = _d()
    for kind in ("tithi", "nakshatra", "yoga", "karana"):
        assert d[kind]["at_birth"]["ends"] > "1975-06-25 22:30:00"
        assert d[kind]["at_sunrise"]["ends"] > d["sunrise"]
    assert B.ghatis(1.0) == {"ghati": 60, "pala": 0, "vipala": 0}
    assert B.ghatis(0.5 / 60) == {"ghati": 0, "pala": 30, "vipala": 0}


if __name__ == "__main__":
    n = 0
    for name, fn in sorted(globals().items()):
        if name.startswith("test_") and callable(fn):
            fn(); n += 1
    print(f"ALL PASS ({n})")
