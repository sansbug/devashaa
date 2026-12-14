"""Sārāvalī chs 22-29, the aspect verses: the registered corpus and its chart test."""
import re

import classical
import prose
import saravali_aspect_rules as sva

SEVEN = ["sun", "moon", "mars", "mercury", "jupiter", "venus", "saturn"]
CHAPTER = {"sun": 22, "moon": 23, "mars": 25, "mercury": 26, "jupiter": 27, "venus": 28, "saturn": 29}


def _all():
    for g, groups in sva.ASPECTS.items():
        for signs, block in groups.items():
            for asp, e in block.items():
                yield g, signs, asp, e


def test_every_graha_every_sign_six_aspectors():
    assert sorted(sva.ASPECTS) == sorted(SEVEN)           # the chapters name no Rahu / Ketu
    for g in SEVEN:
        covered = sorted(s for signs in sva.ASPECTS[g] for s in signs)
        assert covered == list(range(12)), g              # each sign in exactly one block
        for signs, block in sva.ASPECTS[g].items():
            assert sorted(block) == sorted(x for x in SEVEN if x != g), (g, signs)
    assert sum(1 for _ in _all()) == 6 * 7 * 6 + 6 * 12   # six graha x 7 blocks, the Moon x 12


def test_citations_run_in_the_chapters_order():
    for g in SEVEN:
        last = 0
        for signs, block in sva.ASPECTS[g].items():
            order = [x for x in SEVEN if x != g]
            nums = []
            for asp in order:
                m = re.fullmatch(rf"Sārāvalī {CHAPTER[g]}\.(\d+)", block[asp]["citation"])
                assert m, (g, signs, asp)
                nums.append(int(m.group(1)))
            assert nums == list(range(nums[0], nums[0] + 6)), (g, signs)   # six verses in a row
            assert nums[0] > last, (g, signs)
            last = nums[-1]
    # the blocks checked against the page headings
    assert sva.entry_for("sun", 4, "moon")["citation"] == "Sārāvalī 22.36"
    assert sva.entry_for("moon", 0, "sun")["citation"] == "Sārāvalī 23.2"
    assert sva.entry_for("moon", 9, "venus")["citation"] == "Sārāvalī 23.70"
    assert sva.entry_for("moon", 11, "saturn")["citation"] == "Sārāvalī 23.85"
    assert sva.entry_for("mars", 10, "saturn")["citation"] == "Sārāvalī 25.66"
    assert sva.entry_for("mercury", 3, "sun")["citation"] == "Sārāvalī 26.43"
    assert sva.entry_for("jupiter", 11, "saturn")["citation"] == "Sārāvalī 27.60"
    assert sva.entry_for("venus", 3, "moon")["citation"] == "Sārāvalī 28.44"
    assert sva.entry_for("saturn", 9, "venus")["citation"] == "Sārāvalī 29.66"


def test_gists_are_whole_plain_and_name_no_text():
    for g, signs, asp, e in _all():
        gist = e["gist"]
        assert gist.endswith(".") and ";" not in gist and "—" not in gist, (g, signs, asp)
        assert e["confidence"] == "page_image"
        # the policy renderings: no gendered or archaic word of the translation is carried
        # (28.44 sets a daughter against sons: there the word is the verse's own point and stays)
        words = r"wife|wives|husband|king|kings|prostitutes?|whore|servants?|castemen|Sastras?"
        if "daughter" not in gist:
            words += r"|sons?"
        assert not re.search(rf"\b({words})\b", gist, re.I), (g, signs, asp, gist)
        assert not re.search(r"Saravali|Sārāvalī|Kalyana|Santhanam", gist), (g, signs, asp)


def test_sensitive_entries_say_why_and_none_slips_through():
    hard = re.compile(r"(bereft of the (mother|spouse)|los(es|s of) the (spouse|father)|loses children|childless|"
                      r"without (a )?spouse|no lasting children|spouses of others|funeral|adulterous|"
                      r"(harm|ominous|inauspicious|unfavourable|adverse) (to|for) the mother)", re.I)
    n = 0
    for g, signs, asp, e in _all():
        if e["sensitive"]:
            n += 1
            assert e["adaptation"]["note"].endswith("shown only on request."), (g, signs, asp)
        else:
            assert not hard.search(e["gist"]), (g, signs, asp, e["gist"])
    assert n >= 40


def _pos(**kw):
    return {k: {"rasi": v} for k, v in kw.items()}


def test_only_a_full_aspect_by_sign_counts():
    # Moon in Capricorn (9). Venus in Cancer (3) is 7th from it: full. Jupiter in Pisces (11) is not.
    hits = sva.aspects_for(_pos(moon=9, venus=3, jupiter=11))
    got = {(h["graha"], h["aspector"]): h["entry"]["citation"] for h in hits}
    assert got[("moon", "venus")] == "Sārāvalī 23.70"
    assert got[("venus", "moon")] == "Sārāvalī 28.44"
    assert ("moon", "jupiter") not in got
    # Jupiter's 5th aspect from Pisces falls on Cancer; Venus casts none back on Pisces
    assert got[("venus", "jupiter")] == "Sārāvalī 28.47"
    assert ("jupiter", "venus") not in got
    # special aspects: Saturn's 3rd and 10th, Mars's 4th and 8th
    hits = sva.aspects_for(_pos(saturn=9, jupiter=11, mars=0, venus=3, sun=3))
    got = {(h["graha"], h["aspector"]): h["entry"]["citation"] for h in hits}
    assert got[("jupiter", "saturn")] == "Sārāvalī 27.60"       # Saturn's 3rd
    assert got[("venus", "mars")] == "Sārāvalī 28.45"           # Mars's 4th
    assert got[("venus", "saturn")] == "Sārāvalī 28.48"         # Saturn's 7th
    # a conjunction is not an aspect
    assert ("venus", "sun") not in got and ("sun", "venus") not in got
    # the nodes are in neither role
    assert sva.aspects_for(_pos(rahu=0, ketu=6, moon=6)) == []


def test_the_concordance_carries_them_and_holds_the_sensitive_ones():
    out = classical.build(_pos(sun=1, moon=9, mars=0, mercury=2, jupiter=11, venus=3, saturn=9), lagna=5)
    rows = out["aspect_readings"]
    assert rows and out["aspect_note"] and out["moon_aspect_note"]["citation"] == "Sārāvalī 23.86"
    for r in rows:
        assert len(r["sources"]) == 1 and r["sources"][0]["source"]["id"] == "saravali"
        assert r["graha"] != r["aspector"] and r["house_from"] in (3, 4, 5, 7, 8, 9, 10)
    held = [r for r in rows if r["sources"][0].get("sensitive")]
    assert any(r["graha"] == "moon" and r["aspector"] == "venus" for r in held)     # 23.70


def test_references_off_leaves_gists_readable():
    out = classical.build(_pos(sun=1, moon=9, mars=0, mercury=2, jupiter=11, venus=3, saturn=9), lagna=5)
    scrubbed = prose.scrub_payload(out)
    for a, b in zip(out["aspect_readings"], scrubbed["aspect_readings"]):
        assert b["sources"][0]["citation"] == a["sources"][0]["citation"]
        assert b["sources"][0]["gist"].strip()
    assert "Sārāvalī" not in scrubbed["aspect_note"]


if __name__ == "__main__":
    for n, f in list(globals().items()):
        if n.startswith("test_"):
            f()
            print("ok", n)
    print("ALL PASS")
