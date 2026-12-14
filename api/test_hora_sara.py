"""Horā Sāra ch.29 (the Moon's sign) and ch.21 (a graha in a house): the registered corpus."""
import re

import classical
import hora_sara_rules as hs
import prose

SEVEN = ["sun", "moon", "mars", "mercury", "jupiter", "venus", "saturn"]


def test_moon_sign_coverage_and_citations():
    m = hs.IN_SIGN["moon"]
    assert sorted(m) == list(range(12))
    for s, e in m.items():
        assert e["citation"] == f"Horā Sāra 29.{s + 1}"
        assert e["confidence"] == "page_image" and e["gist"].endswith(".")


def test_house_coverage_and_the_declared_gap():
    assert sorted(hs.IN_HOUSE) == sorted(SEVEN)          # the chapter has no Rahu / Ketu results
    for g in SEVEN:
        want = [h for h in range(1, 13) if not (g == "mars" and h == 3)]
        assert sorted(hs.IN_HOUSE[g]) == want, g
    assert 3 not in hs.IN_HOUSE["mars"]                   # 21.18: translation and Sanskrit disagree on the house
    for g, row in hs.IN_HOUSE.items():
        for h, e in row.items():
            assert re.fullmatch(r"Horā Sāra 21\.\d+(-\d+)?", e["citation"]), (g, h)


def test_verse_order_runs_with_the_chapter():
    # each graha's verses rise with the house, and the grahas follow one another in the chapter
    last = 0
    for g in SEVEN:
        for h in sorted(hs.IN_HOUSE[g]):
            v = int(str(hs.IN_HOUSE[g][h]["citation"]).split(".")[-1].split("-")[0])
            assert v >= last, (g, h)
            last = v
    assert last == 46


def test_page_readings():
    assert hs.IN_SIGN["moon"][9]["gist"].startswith("Short in stature; expert; very valorous")
    assert hs.IN_HOUSE["sun"][5]["gist"] == "A fast speaker, a sharp memory, few children, not wealthy."
    assert hs.IN_HOUSE["jupiter"][2]["gist"].startswith("Wealthy, a good speaker, kind")
    assert "own or exaltation sign" in hs.IN_HOUSE["moon"][12]["gist"]     # the verse's own exception is kept
    assert "own or exaltation sign" in hs.IN_HOUSE["venus"][12]["gist"]
    assert "sign of fall" in hs.IN_HOUSE["jupiter"][1]["gist"]


def test_sensitive_entries_are_marked():
    S = {("sun", 3), ("mars", 1), ("mars", 8), ("mars", 9), ("jupiter", 3), ("venus", 6), ("saturn", 7)}
    got = {(g, h) for g, row in hs.IN_HOUSE.items() for h, e in row.items() if e["sensitive"]}
    assert got == S, got
    assert {s for s, e in hs.IN_SIGN["moon"].items() if e["sensitive"]} == {5, 6, 7, 8}
    # no unmarked entry names a death, a short life or a loss
    bad = re.compile(r"\b(death|dies?|short-lived|kill\w*|loss of|forsaken|no sons|without spouse|end to life|peaceless end)\b", re.I)
    for table in (hs.IN_SIGN, hs.IN_HOUSE):
        for g, row in table.items():
            for k, e in row.items():
                if not e["sensitive"]:
                    assert not bad.search(e["gist"]), (g, k)


def test_policy_words():
    for table in (hs.IN_SIGN, hs.IN_HOUSE):
        for g, row in table.items():
            for k, e in row.items():
                t = e["gist"]
                assert not re.search(r"\b(wife|wives|king|kings|caste|brahmin\w*|servants?|he|his|him)\b", t, re.I), (g, k, t)
                assert "—" not in t and "–" not in t
    # house gists carry no semicolon: they are quoted inside our own sentences
    for g, row in hs.IN_HOUSE.items():
        for h, e in row.items():
            assert ";" not in e["gist"], (g, h)
            for sent in re.split(r"(?<=[.:])\s+", e["gist"]):
                assert len(sent.split()) <= 25, (g, h, sent)


def test_concordance_carries_it():
    # reference chart: Lagn Kumbh (10); Sun in Mithun (5th), Moon in Makar (12th), Mars in Mesh (3rd)
    pos = {"sun": {"rasi": 2}, "moon": {"rasi": 9}, "mars": {"rasi": 0}, "saturn": {"rasi": 2}}
    c = classical.build(pos, lagna=10)
    moon = next(r for r in c["readings"] if r["graha"] == "moon")
    assert [s["source"]["id"] for s in moon["sources"]][-1] == "hora_sara"
    ids = lambda g: [s["source"]["id"] for r in c["house_readings"] if r["graha"] == g for s in r["sources"]]
    assert "hora_sara" in ids("sun") and "hora_sara" in ids("moon") and "hora_sara" in ids("saturn")
    assert "hora_sara" not in ids("mars")                # Mars in the 3rd: not registered
    assert c["moon_sign_note"]["citation"] == "Horā Sāra 29.13"
    assert c["house_caveat"]["citation"] == "Horā Sāra 21.47"


def test_single_cell_door_leaves_sensitive_out():
    assert not any(r["source"]["id"] == "hora_sara" for r in classical.readings_for("mars", house=1))
    assert any(r["source"]["id"] == "hora_sara" for r in classical.readings_for("mars", house=4))
    got = classical.build({"mars": {"rasi": 0}}, lagna=0)["house_readings"][0]["sources"]
    assert [s for s in got if s["source"]["id"] == "hora_sara"][0]["sensitive"] is True


def test_references_off_scrub_leaves_the_readings_whole():
    c = classical.build({"moon": {"rasi": 9}, "sun": {"rasi": 2}}, lagna=10)
    before = [s["gist"] for r in c["readings"] + c["house_readings"] for s in r["sources"] if s["source"]["id"] == "hora_sara"]
    out = prose.scrub_payload({"classical": c})["classical"]
    after = [s["gist"] for r in out["readings"] + out["house_readings"] for s in r["sources"] if s["source"]["id"] == "hora_sara"]
    assert before == after and len(before) == 3
    assert out["moon_sign_note"]["citation"] == "Horā Sāra 29.13"


if __name__ == "__main__":
    n = 0
    for name, fn in sorted(globals().items()):
        if name.startswith("test_") and callable(fn):
            fn(); n += 1
    print(f"ALL PASS ({n})")
