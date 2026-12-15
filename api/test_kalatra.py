"""Tests for kalatra.py / kalatra_rules.py (Phaladīpikā Adh.10, Jātaka Pārijāta Adh.14, the 7th house).
Run: cd api && PYTHONUTF8=1 ../.venv/Scripts/python.exe -c "import test_kalatra as T; [getattr(T,n)() for n in dir(T) if n.startswith('test_')]"
"""
import json
import random
import re

import kalatra as K
import kalatra_rules as R

ALL = ("sun", "moon", "mars", "mercury", "jupiter", "venus", "saturn", "rahu", "ketu")
DEFAULT = {"sun": 2, "moon": 2, "mars": 2, "mercury": 2, "jupiter": 2, "venus": 2, "saturn": 2, "rahu": 2, "ketu": 8}


def chart(lagna, deg=None, **signs):
    """Positions from {graha: sign}; every other graha is parked in Gemini (Ketu opposite Rahu)."""
    pos = {}
    for k in ALL:
        sg = signs.get(k, DEFAULT[k])
        lon = sg * 30 + (deg or {}).get(k, 15.0)
        pos[k] = {"longitude": lon, "rasi": sg, "vargas": {"D9": K.navamsa_of(lon)}}
    return pos, lagna


def run(lagna, deg=None, mw=True, up=None, **signs):
    pos, lg = chart(lagna, deg, **signs)
    return K.evaluate(pos, lg, moon_waxing=mw, upagrahas=up)


def verse(r, vid):
    return next((v for v in r["verses"] if v["id"] == vid), None)


def says(r, vid):
    v = verse(r, vid)
    return [c["says"] for c in v["clauses"]] if v else []


def style_break(text):
    for sent in re.split(r"(?<=[.?!])\s+", re.sub(r"\{[gs]:\w+\}", "X", text)):
        if len(sent.split()) > 25:
            return f"over 25 words: {sent}"
    if ";" in text or "—" in text or " - " in text or "–" in text:
        return f"semicolon or dash: {text}"
    return None


def test_register():
    assert len(R.VERSES) == 45
    for v in R.VERSES.values():
        assert v["citation"].startswith(("Phaladīpikā 10.", "Jātaka Pārijāta 14.")), v["id"]
        assert v["page"] and v["pdf_page"] and v["confidence"] == "page_image"
        for t in [v["gist"], v["left_out"]] + v["notes"]:
            assert not style_break(t), (v["id"], style_break(t))
    # the pages: Phaladīpikā printed + 35, Jātaka Pārijāta printed + 10
    assert R.VERSES["pd.1"]["pdf_page"] == 140 and R.VERSES["jp.1"]["pdf_page"] == 855
    for n in R.NOT_REGISTERED:
        assert n["citation"] and n["reason"]


def test_hindi_for_every_verse():
    import kalatra_rules_hi as H
    assert set(H.GIST_HI) == set(R.VERSES)
    assert set(H.LEFT_OUT_HI) == {k for k, v in R.VERSES.items() if v["left_out"]}
    assert set(H.NOTE_HI) == {n for v in R.VERSES.values() for n in v["notes"]}
    deva = re.compile(r"[\u0900-\u097F]")
    for v in R.VERSES.values():
        for t in [v["gist_hi"], v["left_out_hi"]] + v["notes_hi"]:
            if t:
                assert deva.search(t) and ";" not in t and "—" not in t and "–" not in t, v["id"]
                assert not re.search(r"[A-Za-z]{3,}", t), (v["id"], t)          # no English left inside
                assert not re.search(r"आपक|न्त|न्द|ङ्ग|ञ्च|म्ब", t), (v["id"], t)   # the reader is never addressed; common-Hindi nasals
        # one Hindi sentence for each English one: nothing added, nothing dropped
        assert len(re.findall(r"।", v["gist_hi"])) == len(re.findall(r"[.](?:\s|$)", v["gist"])), v["id"]
        assert len(v["notes_hi"]) == len(v["notes"])
    for n in R.NOT_REGISTERED:
        assert deva.search(n["reason_hi"])


def test_sensitive_set():
    """Every verse that names a death, a loss, childlessness, or a spouse's character or fidelity is held."""
    open_ = sorted(v["id"] for v in R.VERSES.values() if not v["sensitive"])
    assert open_ == sorted(["pd.6", "pd.10", "pd.11", "pd.12", "pd.13", "pd.14", "jp.2", "jp.10", "jp.15", "jp.19", "jp.22",
                            "jp.24", "jp.27", "jp.28", "jp.29", "jp.30", "jp.31", "jp.32", "jp.33", "jp.45"]), open_
    fear = re.compile(r"\b(dies|death|lost|loss|unfaithful|unchaste|adulter|no children|kills|widow|liaison|affairs|miscarr)", re.I)
    for v in R.VERSES.values():
        if not v["sensitive"]:
            assert not fear.search(v["gist"]), v["id"]
    # the timing and partner verses never hide behind a click, except 14.37 (childlessness)
    assert R.VERSES["jp.37"]["sensitive"]


def test_phaladipika_by_hand():
    # 10.3: Taurus rising, the 7th is Scorpio, Venus there
    r = run(1, venus=7)
    assert "The text says the spouse dies." in says(r, "pd.3")
    # 10.3: Capricorn rising, the 7th is Cancer, Saturn and Mars there: the verse's one favourable clause
    r = run(9, saturn=3, mars=3)
    assert says(r, "pd.3") == ["The text says the spouse is chaste, fortunate and beautiful."]
    # 10.2: Aries rising, the 7th lord Venus in Leo, the 5th
    r = run(0, venus=4)
    assert any("no children" in x for x in says(r, "pd.2"))
    # 10.5: Venus + Moon in Aries, Mars + Saturn in Libra
    r = run(5, venus=0, moon=0, mars=6, saturn=6)
    assert says(r, "pd.5")
    r = run(5, venus=0, moon=1, mars=6, saturn=6)
    assert not says(r, "pd.5")
    # 10.6: Aries rising, Jupiter (9th and 12th lord) in the 7th is excepted; Mercury (3rd, 6th) too
    r = run(0, jupiter=6, sun=0, mars=0, saturn=0, rahu=0, ketu=6, mercury=1, venus=1, moon=1)
    assert any("excepts" in x for x in says(r, "pd.6"))
    # 10.7 is tagged for each chart: the 2nd and 7th for a man, the 7th and 8th for a woman
    r = run(0, mars=1, saturn=6, sun=7, moon=11, mercury=11, jupiter=11, venus=11, rahu=11, ketu=5)
    who = {c["who"] for c in verse(r, "pd.7")["clauses"] if "lost" in c["says"]}
    assert who == {"man", "woman"}, who
    # 10.15 needs BOTH halves
    r = run(0, venus=5, mars=6, moon=11, mercury=11, jupiter=11, sun=11, saturn=11, rahu=11, ketu=5)   # Venus in its fall, Mars in the 7th
    assert says(r, "pd.15")
    r = run(0, venus=5, mars=1, moon=11, mercury=11, jupiter=11, sun=11, saturn=11, rahu=11, ketu=5)
    assert not says(r, "pd.15")


def test_jataka_parijata_by_hand():
    r = run(0, mars=6, moon=11, mercury=11, jupiter=11, venus=11, sun=11, saturn=11, rahu=11, ketu=5)
    assert "The text says the spouse dies." in says(r, "jp.12")
    assert r["mangal"]["mars_34"] and r["mangal"]["mars_house"] == 7
    # 14.34's houses are 2, 12, 7, 4, 8: the 1st is NOT in this text's list
    assert not run(0, mars=0)["mangal"]["mars_34"]
    for sg, h in ((1, 2), (11, 12), (3, 4), (7, 8)):
        assert run(0, mars=sg)["mangal"]["mars_34"], h
    # 14.15: Mercury and Jupiter in the 7th; the Venus clause needs strength and is not asserted
    r = run(0, mercury=6, jupiter=6, sun=5, venus=5, moon=5, mars=5, saturn=5, rahu=5, ketu=11)
    assert len(says(r, "jp.15")) == 2
    # 14.19: Aries rising, Mars with Venus
    assert says(run(0, mars=9, venus=9), "jp.19")
    # 14.1 and its exception: Venus in the 7th; then Libra (a benefic sign) with Jupiter there too
    r = run(0, venus=6, jupiter=2, moon=11, mercury=11, sun=11, mars=11, saturn=11, rahu=11, ketu=5)   # Jupiter in Gemini: its 5th aspect falls on Libra
    assert says(r, "jp.1") == ["The verse says its result does not follow here."]
    r = run(0, venus=6, jupiter=1, moon=11, mercury=11, sun=11, mars=11, saturn=11, rahu=11, ketu=5)
    assert says(r, "jp.1") == ["The text says the native is unfaithful."]
    # 14.13-14: the sub-planets come from the caller, and are never guessed
    r = run(0, up={"dhooma": 7, "kala": 7})
    assert "The text says there is no marriage." in says(r, "jp.13") and "The text says there is no spouse." in says(r, "jp.14")
    assert not says(run(0), "jp.13")


def test_14_41_reads_the_5th_house():
    """The scan's text layer prints "in the 6th"; the page image and its Sanskrit (पञ्चमे) have the 5th."""
    # Aries rising: Mars in Libra (the 7th) at 15° is in the Navamsha of Aquarius: move it to a Venus Navamsha
    deg = {"mars": 1.0}            # Libra 0°-3°20′ is the Navamsha of Libra
    assert K.navamsa_of(6 * 30 + 1.0) == 6
    r = run(0, deg=deg, mars=6, venus=4)       # the 7th lord Venus in Leo, the 5th
    assert "The text says the wife dies." in says(r, "jp.41")
    r = run(0, deg=deg, mars=6, venus=5)       # in the 6th: not the verse
    assert "The text says the wife dies." not in says(r, "jp.41")
    assert "5th" in R.VERSES["jp.41"]["gist"]


def test_timing_and_partner():
    pos, lg = chart(0, deg={"mars": 10.0, "venus": 25.0}, mars=3, venus=8)
    r = K.evaluate(pos, lg, True, None)
    t = {x["id"]: x for x in r["timing"]}
    # 14.27: Mars 100° + Venus 265° = 5° → Aries
    assert 0 in t["jp.27"]["signs"]
    # 10.13: the 7th lord is always a Dasha candidate
    assert any(p["g"] == "venus" for p in t["pd.13"]["planets"])
    assert t["jp.30"]["kind"] == "rule"
    # the 14.30 phase is never laid on a Phaladīpikā verse, and 14.29 names a planet once
    assert all(p["phase"] is None for vid in ("pd.13", "pd.14") for p in t[vid]["planets"] + t[vid].get("or_planets", []))
    gs = [p["g"] for p in t["jp.29"]["planets"]]
    assert len(gs) == len(set(gs))
    p = {x["id"]: x for x in r["partner"]}
    assert p["jp.32"]["signs"] == [0] and p["jp.32"]["navamsa"] == K.navamsa_of(5.0)
    # 10.11 names its groups, so the page can say WHICH rule a partner's Moon meets
    assert all(g["why"] and g["signs"] for g in p["pd.11"]["groups"])
    # 14.37's triad for Venus as the 7th lord: Pisces, Virgo and the 7th sign Libra
    assert p["jp.37"]["groups"][0]["signs"] == [5, 6, 11] and p["jp.37"]["sensitive"]


def test_dasha_phase_14_30():
    c = K.K(chart(0, jupiter=8, sun=0, mercury=5, moon=5, mars=9, venus=0, saturn=9, rahu=4, ketu=10)[0], 0, True)
    assert K.dasha_phase(c, "jupiter") == "start"      # a benefic in a benefic sign
    assert K.dasha_phase(c, "venus") == "middle"       # a benefic in a malefic sign (Aries)
    assert K.dasha_phase(c, "saturn") == "end"         # a malefic in a malefic sign
    assert K.dasha_phase(c, "mercury") == "whole"      # in a benefic sign with a benefic (the waxing Moon)


def test_no_score_and_style_on_many_charts():
    rnd = random.Random(7)
    for _ in range(400):
        signs = {k: rnd.randrange(12) for k in ALL if k != "ketu"}
        signs["ketu"] = (signs["rahu"] + 6) % 12
        deg = {k: rnd.random() * 30 for k in ALL}
        r = run(rnd.randrange(12), deg=deg, mw=rnd.random() < .5, up={"dhooma": rnd.randrange(1, 13), "kala": rnd.randrange(1, 13)}, **signs)
        assert not r["errors"], r["errors"]
        blob = json.dumps(r)
        for bad in ('"score"', '"net"', '"total"', '"verdict"', '"percent"'):
            assert bad not in blob
        for v in r["verses"]:
            assert v["clauses"]
            for c in v["clauses"]:
                assert c["who"] in (None, "man", "woman")
                for t in (c["says"], c["why"]):
                    assert not style_break(t), style_break(t)
        for x in r["timing"] + r["partner"]:
            for t in [x.get("why", ""), (x.get("also") or {}).get("why", "")] + [g["why"] for g in x.get("groups", [])] + [p["why"] for p in x.get("planets", [])]:
                assert not style_break(t), style_break(t)
            assert all(0 <= sg < 12 for sg in x.get("signs", []))


def test_references_off_keeps_the_attribution():
    """prose.scrub removes "The text says": a verse's result would then read as our statement about the person."""
    import prose
    r = run(0, mars=6, moon=11, mercury=11, jupiter=11, venus=11, sun=11, saturn=11, rahu=11, ketu=5)
    out = prose.scrub_payload({"analysis": {"kalatra": r}})
    assert out["analysis"]["kalatra"] == r
    assert prose.scrub("The text says the spouse dies.") != "The text says the spouse dies."   # why the key is exempt


def test_hindi_reason_lines():
    """Every per-chart reason line has our Hindi, one sentence for each English one, with names left as placeholders."""
    rnd, seen = random.Random(11), set()

    def check(en, hi):
        assert hi, en
        bare = re.sub(r"\{[gs]:\w+\}", "", hi)
        assert re.search(r"[ऀ-ॿ]", bare) and not re.search(r"[A-Za-z]", bare), hi
        assert ";" not in hi and "—" not in hi and "–" not in hi, hi
        assert not re.search(r"आपक|न्त|न्द|ङ्ग|ञ्च|म्ब", hi), hi
        assert sorted(re.findall(r"\{[gs]:\w+\}", en)) == sorted(re.findall(r"\{[gs]:\w+\}", hi)), (en, hi)   # the same names, none dropped
        assert len(re.findall(r"।", hi)) == len(re.findall(r"[.](?:\s|$)", en)), (en, hi)
        seen.add(re.sub(r"\{[gs]:\w+\}", "X", en))

    for _ in range(600):
        signs = {k: rnd.randrange(12) for k in ALL if k != "ketu"}
        signs["ketu"] = (signs["rahu"] + 6) % 12
        up = {k: rnd.randrange(1, 13) for k in ("dhooma", "chapa", "paridhi", "kala")}
        r = run(rnd.randrange(12), deg={k: rnd.random() * 30 for k in ALL}, mw=rnd.random() < .5, up=up, **signs)
        assert not r["errors"], r["errors"]
        for v in r["verses"]:
            for c in v["clauses"]:
                check(c["says"], c["says_hi"])
                check(c["why"], c["why_hi"])
        for x in r["timing"] + r["partner"]:
            for d in [x, x.get("also") or {}] + x.get("groups", []) + x.get("planets", []) + x.get("or_planets", []):
                if "why" in d:
                    check(d["why"], d["why_hi"])
        for m in r["mangal"]["malefic_8"]:
            check(m["why"], m["why_hi"])
    assert len(seen) > 120, len(seen)
