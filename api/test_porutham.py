"""The ten Poruthams of Kalaprakasika ch.13 (porutham.py): the printed lists, the statuses, the style. Run by importing."""
import json
import re

import porutham as P

NAK = 360.0 / 27
A = {n: i for i, n in enumerate(
    "ashwini bharani krittika rohini mrigashira ardra punarvasu pushya ashlesha magha pphalguni uphalguni hasta chitra swati "
    "vishakha anuradha jyeshtha mula pashadha uashadha shravana dhanishta shatabhisha pbhadra ubhadra revati".split())}


def lon(star, pada=1):
    return A[star] * NAK + (pada - 1) * NAK / 4 + 0.4


def run(bride, groom, bp=1, gp=1):
    r = P.match(lon(bride, bp), lon(groom, gp))
    return r, {x["key"]: x for x in r["poruthams"]}


def style_break(text):
    bare = re.sub(r"\{[gsn]:\w+\}", "X", text)
    for sent in re.split(r"(?<=[.?!])\s+", bare):
        if len(sent.split()) > 25:
            return f"over 25 words: {sent}"
    if ";" in text or "—" in text or " - " in text or "–" in text:
        return f"semicolon or dash: {text}"
    return None


def test_printed_lists_are_whole():
    assert sorted(n for v in P.RAJJU.values() for n in v) == list(range(27))
    assert sorted(n for v in P.YONI.values() for n in v) == list(range(27))
    assert sorted(n for v in P.VEDHA for n in v) == list(range(27))
    assert sorted(n for v in P.COMMON.values() for n in v) == list(range(27))
    # the book's fault, pinned: Ganam lists 23 stars
    assert len(P.DEVA | P.MANUSHYA | P.RAKSHASA) == 23 and P.GANA_MISSING == set(range(27)) - (P.DEVA | P.MANUSHYA | P.RAKSHASA)
    assert P.GANA_MISSING == {A["uphalguni"], A["pashadha"], A["uashadha"], A["pbhadra"]}
    assert len(P.RAJJU["siro"]) == 3 and P.RAJJU["siro"] == [A["mrigashira"], A["chitra"], A["dhanishta"]]
    assert {A["mrigashira"], A["chitra"], A["dhanishta"]} in P.VEDHA
    assert P.SOURCE["pdf_offset"] == 37


def test_dinam_p69():
    assert run("ashwini", "bharani")[1]["dinam"]["status"] == "agrees"           # 2nd
    assert run("ashwini", "krittika")[1]["dinam"]["status"] == "not"             # 3rd, first round
    assert run("ashwini", "punarvasu")[1]["dinam"]["status"] == "not"            # 7th
    d = run("ashwini", "uphalguni", gp=1)[1]["dinam"]                            # 12th = 3rd of the second round
    assert d["count"] == 12 and d["round"] == 2 and d["place"] == 3 and d["status"] == "not"
    assert run("ashwini", "uphalguni", gp=2)[1]["dinam"]["status"] == "agrees"   # only quarter 1 is avoided
    assert run("ashwini", "chitra", gp=4)[1]["dinam"]["status"] == "not"         # 5th of the second round, quarter 4
    assert run("ashwini", "vishakha", gp=3)[1]["dinam"]["status"] == "not"       # 7th of the second round, quarter 3
    assert run("ashwini", "uashadha")[1]["dinam"]["status"] == "middling"        # 21st = 3rd of the third round
    assert run("ashwini", "shravana")[1]["dinam"]["status"] == "not"             # the 22nd
    assert run("ashwini", "revati")[1]["dinam"]["status"] == "not"               # the 27th
    assert run("ashwini", "ashlesha")[1]["dinam"]["status"] == "undetermined"    # 9th: named, but not in the "should be" list
    # one shared star: the lists of p.71
    assert run("rohini", "rohini")[1]["dinam"]["status"] == "agrees"
    assert run("ashwini", "ashwini")[1]["dinam"]["status"] == "middling"
    assert run("bharani", "bharani")[1]["dinam"]["status"] == "not"


def test_ganam_p72():
    assert run("ashwini", "revati")[1]["ganam"]["status"] == "agrees"
    assert run("ashwini", "rohini")[1]["ganam"]["status"] == "middling"
    assert run("ashwini", "magha")[1]["ganam"]["status"] == "not"
    assert run("rohini", "magha")[1]["ganam"]["status"] == "not"
    g = run("ashwini", "uphalguni")[1]["ganam"]
    assert g["status"] == "undetermined" and g["flags"]                           # the star is in no printed list


def test_counts_p72():
    assert run("ashwini", "rohini")[1]["mahendram"]["status"] == "agrees"        # 4th
    assert run("ashwini", "mrigashira")[1]["mahendram"]["status"] == "not"
    assert run("ashwini", "swati")[1]["stree_deergham"]["status"] == "agrees"    # 15th
    s = run("ashwini", "magha")[1]["stree_deergham"]                             # 10th
    assert s["status"] == "not" and s["some_writers"]
    assert run("ashwini", "rohini")[1]["stree_deergham"]["status"] == "not"


def test_yoni_rajju_vedhai():
    assert run("ashwini", "shatabhisha")[1]["yoni"]["status"] == "agrees"        # Horse, Horse
    assert run("ashwini", "hasta")[1]["yoni"]["status"] == "not"                 # Horse and Buffalo
    assert run("ashwini", "bharani")[1]["yoni"]["status"] == "middling"
    assert run("rohini", "magha")[1]["yoni"]["flags"]                            # a Serpent star: the Mongoose note
    assert run("ashwini", "magha")[1]["rajju"]["status"] == "not"                # both Padha
    assert run("ashwini", "bharani")[1]["rajju"]["status"] == "agrees"
    assert run("ashwini", "jyeshtha")[1]["vedhai"]["status"] == "not"
    assert run("mrigashira", "dhanishta")[1]["vedhai"]["status"] == "not"
    assert run("ashwini", "bharani")[1]["vedhai"]["status"] == "agrees"
    r = run("rohini", "rohini")[1]
    assert r["rajju"]["status"] == "undetermined" and r["vedhai"]["status"] == "undetermined"


def test_rasi_lords_vasyam():
    r, p = run("ashwini", "rohini")                 # Aries, Taurus: the groom's sign is the 2nd
    assert p["rasi"]["distance"] == 2 and p["rasi"]["status"] == "not"
    ex = [e for e in r["exceptions"] if e["applies_to"] == ["rasi"]]
    assert ex and ex[0]["status"] == "met"          # Taurus is an even sign
    r, p = run("rohini", "ashwini")                 # the groom's sign is the 12th
    assert p["rasi"]["distance"] == 12 and p["rasi"]["status"] == "agrees"
    r, p = run("ashwini", "hasta")                  # Aries bride, Virgo groom: 6th, a named pair
    assert p["rasi"]["distance"] == 6 and [e for e in r["exceptions"] if e["applies_to"] == ["rasi"]][0]["status"] == "met"
    assert run("ashwini", "swati")[1]["rasi"]["status"] == "agrees"              # opposite signs
    assert run("ashwini", "bharani")[1]["rasi"]["status"] == "undetermined"      # one sign
    assert run("ashwini", "rohini")[1]["rasi_lord"]["status"] == "agrees"        # Mars and Venus: each a friend
    assert run("ashwini", "magha")[1]["rasi_lord"]["status"] == "not"            # Mars and the Sun
    assert run("pushya", "ashwini")[1]["rasi_lord"]["status"] == "not"           # the Moon and Mars
    assert run("pushya", "hasta")[1]["rasi_lord"]["status"] == "agrees"          # the Moon and Mercury
    assert run("magha", "hasta")[1]["rasi_lord"]["status"] == "not"              # the Sun and Mercury: neither names the other
    assert run("ashwini", "shravana")[1]["rasi_lord"]["status"] == "undetermined"  # Mars is in Saturn's list, not the reverse
    assert run("ashwini", "magha")[1]["vasyam"]["status"] == "agrees"            # Leo is concordant to Aries
    assert run("ashwini", "rohini")[1]["vasyam"]["status"] == "not"


def test_exception_p76_never_changes_a_status():
    r, p = run("rohini", "swati", 2, 1)             # Taurus and Libra: one lord
    assert p["rajju"]["status"] == "not" and p["vedhai"]["status"] == "not"
    cases = [e for e in r["exceptions"] if e["page"] == "76"]
    assert [e["status"] for e in cases] == ["met", "not_met", "not_met"]
    assert r["agree_count"] == len([x for x in r["poruthams"] if x["status"] == "agrees"])
    assert r["five_rule"]["met"] == (r["agree_count"] >= 5)


def test_star_rules_p70_p71():
    r, _ = run("krittika", "ashlesha")
    assert [s["tone"] for s in r["star_rules"] if s["key"] == "named_pair"] == ["bad"]
    r, _ = run("magha", "rohini")                   # groom Rohini, bride Magha
    assert [s for s in r["star_rules"] if s["key"] == "named_pair"]
    r, _ = run("rohini", "magha")                   # the other way round is not named
    assert not [s for s in r["star_rules"] if s["key"] == "named_pair"]
    r, _ = run("mrigashira", "ubhadra")             # groom Uttara Bhadra, bride Mrigashira: widowhood, held
    assert [s["sensitive"] for s in r["star_rules"] if s["key"] == "named_pair"] == [True]
    r, _ = run("bharani", "ashwini")                # one sign, the groom's star first
    assert [s["status"] for s in r["star_rules"] if s["key"] == "same_sign"] == ["met"]
    r, _ = run("ashwini", "bharani")                # the groom's star is the next, allowed after Ashwini
    assert [s["status"] for s in r["star_rules"] if s["key"] == "same_sign"] == ["met"]
    r, _ = run("bharani", "krittika", 1, 1)         # left out of the rule
    assert [s["status"] for s in r["star_rules"] if s["key"] == "same_sign"] == ["left_out"]
    r, _ = run("krittika", "krittika", 1, 3)        # a shared star in two signs: both statements, flagged
    keys = [s["key"] for s in r["star_rules"]]
    assert keys == ["shared_two_signs_a", "shared_two_signs_b"] and r["star_rules"][1]["flag"]
    assert [s["status"] for s in r["star_rules"]] == ["not_met", "met"]
    r, _ = run("rohini", "rohini")                  # a shared star inside one sign: neither statement
    assert not r["star_rules"]


def test_every_pair_no_score_style_and_hindi():
    deva = re.compile(r"[ऀ-ॿ]")

    def check(t):
        assert not style_break(t["en"]), style_break(t["en"])
        bare = re.sub(r"\{[gsn]:\w+\}", "", t["hi"])
        assert deva.search(bare) and not re.search(r"[A-Za-z]", bare), t["hi"]
        assert ";" not in t["hi"] and "—" not in t["hi"] and "–" not in t["hi"]
        assert not re.search(r"आपक|न्त|न्द|ङ्ग|ञ्च|म्ब", t["hi"]), t["hi"]
        assert sorted(re.findall(r"\{[gsn]:\w+\}", t["en"])) == sorted(re.findall(r"\{[gsn]:\w+\}", t["hi"])), t
        assert len(re.findall(r"।", t["hi"])) == len(re.findall(r"[.](?:\s|$)", t["en"])), t

    for t in list(P.GIST.values()) + list(P.HELD.values()) + [P.READINGS, P.NOT_REGISTERED, P.FIVE_RULE, P.CHIEF_RULE, P.NO_POINTS]:
        check(t)
    for b in range(27):
        for g in range(27):
            for bp, gp in ((1, 1), (2, 4), (4, 3)):
                r = P.match(b * NAK + (bp - 1) * NAK / 4 + 0.4, g * NAK + (gp - 1) * NAK / 4 + 0.4)
                blob = json.dumps(r)
                for bad in ('"score"', '"points"', '"total"', '"percent"', '"verdict"', '"net"'):
                    assert bad not in blob
                assert len(r["poruthams"]) == 10
                for x in r["poruthams"]:
                    assert x["status"] in ("agrees", "middling", "not", "undetermined") and x["page"]
                    check(x["why"])
                    for f in x["flags"]:
                        check(f)
                for e in r["exceptions"]:
                    assert e["status"] in ("met", "not_met")
                    check(e["condition"]); check(e["why"])
                for s in r["star_rules"]:
                    check(s["says"]); check(s["why"])


def test_references_off_keeps_the_attribution():
    import prose
    r = P.match(lon("rohini", 2), lon("swati"))
    assert prose.scrub_payload({"porutham": r})["porutham"] == r
