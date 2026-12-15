"""Marriage Muhurta (vivaha.py): the register, the rules as the verses print them, and the page's promises."""
import datetime as _dt
import json
import re

import ashtakoota_rules as R
import vivaha as V

JAIPUR = (26.9124, 75.7873, "Asia/Kolkata")
BRIDE, GROOM = {"moon": 335.2, "lagna_sign": 0}, {"moon": 280.5, "lagna_sign": 11}


def _sentences(text):
    return [s for s in re.split(r"(?<=[.?!।])\s+", text.strip()) if s]


def _style(text, where):
    assert ";" not in text and "—" not in text and "–" not in text and " - " not in text, (where, text)
    for s in _sentences(text):
        n = len(re.sub(r"\{[a-z]:\w+\}", "X", s).split())
        assert n <= 25, (where, n, s)


def _all_checks(day):
    out = list(day["season"])
    for s in day["segments"]:
        out += s["checks"] + s["personal"]
    for lg in day["lagnas"]:
        out += lg["checks"] + lg["exceptions"]
    return out + day["godhuli"]["checks"]


def test_register_cites_verse_and_page():
    for key, v in V.VERSES.items():
        assert v["citation"].startswith(V.MC) and v["page"] and v["confidence"] == "page_image", key
        assert v["gist"]["en"] and v["gist"]["hi"], key
        assert v["kind"] in ("verse", "note", "speculum"), key
        _style(v["gist"]["en"], key)
    # what the translator adds is never passed off as the verse
    for key in ("5.27n", "6.12t", "6.55n", "6.56n", "6.66n"):
        assert V.VERSES[key]["kind"] != "verse"


def test_tables_as_printed():
    names = [R.NAKSHATRA[i] for i in sorted(V.MARRIAGE_NAK)]
    assert names == ["Rohini", "Mrigashira", "Magha", "Uttara Phalguni", "Hasta", "Swati", "Anuradha", "Moola",
                     "Uttara Ashadha", "Uttara Bhadrapada", "Revati"], names
    assert V.SUN_SIGNS == {0, 1, 2, 7, 9, 10}                      # 6.13
    assert all(V.VEDHA_PAIR[V.VEDHA_PAIR[k]] == k for k in V.VEDHA_PAIR) and len(V.VEDHA_PAIR) == 16
    assert V.VEDHA_PAIR[3] == V.ABHIJIT and V.VEDHA_PAIR[16] == 1 and V.VEDHA_PAIR[26] == 11
    assert V.DAGDHA[8] == V.DAGDHA[11] == 2 and V.DAGDHA[9] == V.DAGDHA[6] == 12 and len(V.DAGDHA) == 12
    assert V.LAGNA_CLASS[10] == ("lame", "day") and V.LAGNA_CLASS[11] == ("lame", "night") and len(V.LAGNA_CLASS) == 12
    assert V.GOOD_HOUSE["venus"] == {1, 2, 4, 5, 9, 10, 11} and V.GOOD_HOUSE["moon"] == {2, 3, 11}
    # 6.59: the note's own example. Rahu in Ashwini kicks the ninth behind it, Purva Ashadha.
    assert (0 + V.LATTA["rahu"]) % 27 == 19


def test_screen_shape_and_no_score():
    r = V.screen(_dt.date(2027, 1, 1), 180, *JAIPUR, BRIDE, GROOM)
    assert r["days"] == 180 and len(r["rows"]) == 180
    blob = json.dumps(r).lower()
    for word in ("score", "percent", "rank", "best", "rating"):
        assert f'"{word}' not in blob, word
    for row in r["rows"]:
        assert row["status"] in ("clear", "depends", "faults", "avoid")
        assert (row["status"] == "avoid") == (not row["windows"])
        if row["status"] == "clear":
            assert any(not w["faults"] for w in row["windows"])
        if row["status"] == "faults":
            assert all(w["faults"] for w in row["windows"])
        for w in row["windows"]:
            assert row["sunrise"] <= w["start"] < w["end"]
    assert sum(r["counts"].values()) == 180 and r["counts"]["clear"] > 0
    # the Sun in Pisces (mid March to mid April) is not in 6.13: no day of it is listed
    assert all(x["status"] == "avoid" for x in r["rows"] if "2027-03-17" <= x["date"] <= "2027-04-12")
    assert V.screen(_dt.date(2027, 1, 1), 5000, *JAIPUR)["days"] == V.MAX_DAYS


def test_day_reads_as_the_verses_print():
    d = V.day(_dt.date(2027, 4, 28), *JAIPUR, BRIDE, GROOM)
    assert d["weekday"] == 3 and d["season_status"] == "ok"
    seg = d["segments"][0]
    assert seg["nakshatra"] == 20 and seg["status"] == "ok"          # Uttara Ashadha, a Wednesday
    assert d["day_clear"] and d["day_clear"][0]["start"] == d["sunrise"]
    for lg in d["lagnas"]:
        assert lg["status"] in ("ok", "lifted", "avoid")
        bad = [c for c in lg["checks"] if c["status"] == "avoid"]
        assert (lg["status"] == "ok") == (not bad)
        if lg["status"] == "lifted":                                 # the fault stays reported beside the removal verse
            assert bad and lg["lifted_by"] and all(k in V.VERSES for k in lg["lifted_by"])
        if lg["status"] == "avoid":
            assert not lg["clear"]
        for n in lg["navamshas"]:
            assert n["sign"] in (8, 6, 5, 2, 11) and lg["start"] <= n["start"] < n["end"] <= lg["end"]
            if n["last"] and not n["vargottam"]:
                assert not n["taken"]                                # 6.85
    aries_day = next(lg for lg in d["lagnas"] if lg["sign"] == 0 and lg["part"] == "day")
    assert any(c["key"] == "lagna_class" and c["status"] == "avoid" for c in aries_day["checks"])   # 6.81: blind by day
    for w in d["windows"]:
        assert w["minutes"] >= 5 and isinstance(w["lifted"], bool)
    # every check names verses that are in the register
    for c in _all_checks(d):
        assert c["cite"] and all(k in V.VERSES for k in c["cite"]), c
        assert c["status"] in ("ok", "avoid", "fault", "regional", "depends", "note", "middle", "met", "not_met", "not_determined"), c


def test_regional_and_fault_never_close_a_stretch():
    seen = set()
    for i in range(0, 120, 3):
        d = V.day(_dt.date(2027, 1, 20) + _dt.timedelta(days=i), *JAIPUR, BRIDE, GROOM)
        for s in d["segments"]:
            st = {c["status"] for c in s["checks"]}
            seen |= st
            assert s["status"] == ("avoid" if "avoid" in st else "fault" if "fault" in st else "depends" if "depends" in st else "ok")
            for c in s["checks"]:
                if c["key"] in ("latta", "upagraha", "dagdha"):
                    assert c["status"] in ("ok", "regional")
                if c["key"] in ("kranti", "dasha_yoga", "moon_company", "jamitra"):
                    assert c["status"] in ("ok", "fault", "note")
    assert {"ok", "avoid", "fault", "regional"} <= seen


def test_sun_entry_closes_the_rest_of_the_day():
    r = V.screen(_dt.date(2027, 3, 14), 3, *JAIPUR)
    assert all(x["status"] == "avoid" for x in r["rows"])
    assert "sun_sign" in r["rows"][1]["blocked"] and "sankranti" in r["rows"][1]["blocked"]


def test_personal_rows_follow_the_table():
    d = V.day(_dt.date(2027, 4, 28), *JAIPUR, BRIDE, GROOM)
    p = {c["key"]: c for c in d["segments"][0]["personal"]}
    assert set(p) == {"guru", "sun", "moon_bride", "moon_groom"}
    for c in p.values():
        g = "jupiter" if c["key"] == "guru" else "sun" if c["key"] == "sun" else "moon"
        good, mid = V.SHUDDHI[g]
        assert c["status"] == ("ok" if c["house"] in good else "middle" if c["house"] in mid else "avoid")
        assert c["cite"] == ["6.12", "6.12t"]
    assert V.day(_dt.date(2027, 4, 28), *JAIPUR)["segments"][0]["personal"] == []      # no charts given: nothing personal


def test_wording_style_and_no_fear():
    fear = re.compile(r"\b(death|dies?|dead|widow\w*|kill\w*|destroy\w*|penury|sterile|barren)\b", re.I)
    fear_hi = re.compile("मृत्यु|मरण|विधवा|वैधव्य|नाश|दरिद्र")
    texts = []
    for dt in (_dt.date(2027, 4, 28), _dt.date(2027, 3, 1), _dt.date(2027, 5, 20), _dt.date(2027, 6, 30)):
        d = V.day(dt, *JAIPUR, BRIDE, GROOM)
        texts += [(c["en"], c["hi"]) for c in _all_checks(d)]
        texts += [(x["en"], x["hi"]) for x in d["not_checked"] + d["readings"]]
    texts += [(v["gist"]["en"], v["gist"]["hi"]) for v in V.VERSES.values()]
    texts += [(v[0], v[1]) for v in V.LEGEND.values()]
    assert len(texts) > 400
    for en, hi in texts:
        _style(en, "check")
        assert en and hi and not fear.search(en) and not fear_hi.search(hi), (en, hi)
        assert sorted(re.findall(r"\{[a-z]:\w+\}", en)) == sorted(re.findall(r"\{[a-z]:\w+\}", hi)), (en, hi)
        for old in ("Mangala", "Budha", "Shukra", "Lagna ", "Nakshatra", "Bhava"):
            assert old not in en, (old, en)


if __name__ == "__main__":
    for n, f in sorted(globals().items()):
        if n.startswith("test_"):
            f()
            print("ok", n)
    print("ALL PASS")
