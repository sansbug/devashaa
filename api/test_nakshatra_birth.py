"""Birth-Nakshatr descriptions (Bṛhat Jātaka ch.16, Horā Sāra ch.28). Run: python test_nakshatra_birth.py"""
import re

import nakshatra_birth_rules as N


def test_every_nakshatra_has_hora_sara_and_its_own_verse():
    assert len(N.HORA_SARA) == 27 and len(N.BRIHAT_JATAKA) == 27 and len(N.NAMES) == 27
    for i, e in enumerate(N.HORA_SARA):
        assert e["citation"] == f"Horā Sāra 28.{i + 1}", e["citation"]
        assert e["confidence"] == "page_image" and e["gist"].endswith(".")


def test_brihat_jataka_gap_is_declared_not_filled():
    # printed p.186 (stanzas 1-4, Ashwini to Punarvasu) is missing from the registered scan
    assert N.BRIHAT_JATAKA[:7] == [None] * 7
    assert all(e is not None for e in N.BRIHAT_JATAKA[7:])
    for i in range(7):
        r = N.birth_nakshatra(i)
        assert [x["source"] for x in r["readings"]] == ["hora_sara"]
        assert r["missing"] and r["missing"][0]["source"] == "brihat_jataka"
    r = N.birth_nakshatra(20)
    assert [x["source"] for x in r["readings"]] == ["brihat_jataka", "hora_sara"] and not r["missing"]
    # two Nakshatrs share a stanza, in the printed order
    st = [int(e["citation"].split(".")[-1]) for e in N.BRIHAT_JATAKA[7:]]
    assert st == [5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13, 14, 14]


def test_page_readings_for_the_reference_chart():
    # Uttara Ashadha, as read from the page images
    r = N.birth_nakshatra(20)
    assert r["name"] == "Uttara Ashadha"
    bj, hs = r["readings"]
    assert bj["citation"] == "Bṛhat Jātaka 16.11" and "grateful" in bj["gist"] and "many friends" in bj["gist"]
    assert hs["citation"] == "Horā Sāra 28.21" and "Fond of fun" in hs["gist"] and "many enemies" in hs["gist"]


def test_sensitive_passages_are_marked_and_kept_whole():
    sens = [i for i, e in enumerate(N.HORA_SARA) if e["sensitive"]]
    assert sens == [3, 22, 23], sens
    assert "mother" in N.HORA_SARA[3]["gist"] and "spouse" in N.HORA_SARA[22]["gist"]
    # every line that names the loss of a loved one is marked
    for e in N.HORA_SARA + [x for x in N.BRIHAT_JATAKA if x]:
        if re.search(r"\bloss of (the spouse|children)|ominous", e["gist"]):
            assert e["sensitive"], e["citation"]


def test_policy_words():
    for e in N.HORA_SARA + [x for x in N.BRIHAT_JATAKA if x]:
        g = e["gist"]
        assert not re.search(r"\b(wife|wives|sons?|Brahmins?|king|he will|his)\b", g), (e["citation"], g)
        assert not re.search(r"\b(die|death|dies)\b", g, re.I), (e["citation"], g)
        assert "Horā Sāra" not in g and "Jātaka" not in g  # no book named inside a gist


def test_references_off_scrub_leaves_the_readings_whole():
    import prose
    for i in range(27):
        r = N.birth_nakshatra(i)
        out = prose.scrub_payload(r)
        assert out["source"] == r["source"], "author names must survive for the references view"
        for a, b in zip(r["readings"], out["readings"]):
            assert a["gist"] == b["gist"], (a["citation"], b["gist"])
        assert out["note"]["gist"] == r["note"]["gist"]


def test_reference_chart_moon_is_in_uttara_ashadha():
    import test_reference_chart as T
    ch = T._chart()
    moon = next(g for g in ch.grahas if g.key == "moon")
    nk = int((moon.longitude % 360.0) // (360.0 / 27.0))
    assert nk == 20 and N.birth_nakshatra(nk)["name"] == "Uttara Ashadha"


if __name__ == "__main__":
    for n, f in list(globals().items()):
        if n.startswith("test_"):
            f()
            print("ok", n)
    print("ALL PASS")
