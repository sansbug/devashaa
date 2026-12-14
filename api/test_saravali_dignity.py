"""Sārāvalī ch.45, the dignity verses: the registered corpus and its chart test."""
import re

import classical
import dignity
import prose
import relationships as rel
import saravali_dignity_rules as svd

SEVEN = ["sun", "moon", "mars", "mercury", "jupiter", "venus", "saturn"]


def _all():
    for st, rows in svd.DIGNITY.items():
        for g, e in rows.items():
            yield "planet", st, g, e
    for st, rows in svd.COUNTS.items():
        for n, e in rows.items():
            yield "count", st, n, e


def test_every_place_every_graha_every_count():
    assert sorted(svd.DIGNITY) == sorted(svd.STATES) == sorted(svd.COUNTS)
    for st in svd.STATES:
        assert sorted(svd.DIGNITY[st]) == sorted(SEVEN), st        # the chapter names no Rahu / Ketu
        assert sorted(svd.COUNTS[st]) == [2, 3, 4, 5, 6, 7], st
    assert sum(1 for _ in _all()) == 6 * 7 + 6 * 6


def test_citations_are_the_groups_as_printed():
    want = {"exalted": "1-4", "moolatrikona": "5-7½", "own": "8-11", "friend": "12-14½",
            "debilitated": "15-18", "enemy": "19-21½"}
    wantc = {"exalted": "23-26", "moolatrikona": "27-31", "own": "32-34½", "friend": "35-37½",
             "debilitated": "38-41", "enemy": "42-45"}
    for kind, st, key, e in _all():
        assert e["citation"] == f"Sārāvalī 45.{(want if kind == 'planet' else wantc)[st]}", (kind, st, key)
    assert svd.NAVAMSA_NOTE["citation"] == "Sārāvalī 45.22"


def test_gists_are_whole_plain_and_name_no_text():
    for kind, st, key, e in _all():
        gist = e["gist"]
        assert gist.endswith(".") and ";" not in gist and "—" not in gist, (st, key)
        assert e["confidence"] == "page_image"
        words = r"wife|wives|husband|king|kings|kingly|royal|females?|servants?|his|him|he|men|Sastras?"
        assert not re.search(rf"\b({words})\b", gist, re.I), (st, key, gist)
        assert not re.search(r"Saravali|Sārāvalī|Kalyana|Santhanam", gist), (st, key)


def test_sensitive_entries_say_why_and_none_slips_through():
    hard = re.compile(r"(loss of the spouse|without a spouse|near and dear|mean partners|childless|death|short life)", re.I)
    held = []
    for kind, st, key, e in _all():
        if e["sensitive"]:
            held.append((kind, st, key))
            assert e["adaptation"]["note"].endswith("shown only on request."), (st, key)
        else:
            assert not hard.search(e["gist"]), (st, key, e["gist"])
    assert sorted(held) == sorted([("planet", "exalted", "saturn"), ("planet", "debilitated", "venus"),
                                   ("count", "debilitated", 5), ("count", "enemy", 4)])


def test_the_texts_own_tables():
    # 3.35-36 and 3.34 as printed; the same signs the engine holds from BPHS ch.3
    assert svd.EXALTATION == {g: s for g, (s, _) in dignity.EXALTATION.items()}
    assert svd.MOOLATRIKONA == {g: s for g, (s, _, _) in dignity.MOOLATRIKONA.items()}
    assert svd.RASI_LORD == dignity.RASI_LORD
    # 4.28-29 as printed gives the same natural table the engine derives from BPHS 3.55
    for a in SEVEN:
        for b in SEVEN:
            if a != b:
                assert svd.natural_relation(a, b) == dignity.NATURAL_RELATIONS[a][b], (a, b)
    # 4.30-31: the same five grades as the engine's five-fold relation, for every pair of signs
    grade = {"great_friend": rel.ADHIMITRA, "friend": rel.MITRA, "neutral": rel.SAMA,
             "enemy": rel.SATRU, "great_enemy": rel.ADHISATRU}
    for a in SEVEN:
        for b in SEVEN:
            if a == b:
                continue
            for sa in range(12):
                for sb in range(12):
                    assert grade[svd.fivefold(a, b, sa, sb)] == rel.compound_relation(a, b, sa, sb), (a, b, sa, sb)


def _pos(**kw):
    return {k: {"rasi": v} for k, v in kw.items()}


def _states(g, **kw):
    return [s["state"] for s in svd.states_of(g, _pos(**kw))]


def test_the_chart_test_follows_this_texts_whole_signs():
    # Mars in Aries: its Mul-Trikon AND its own sign (3.34 gives no degrees)
    assert _states("mars", mars=0) == ["moolatrikona", "own"]
    # Mars in Scorpio: own only. Jupiter in Pisces: own only (its Mul-Trikon is Sagittarius)
    assert _states("mars", mars=7) == ["own"] and _states("jupiter", jupiter=11) == ["own"]
    # the Moon in Taurus: exaltation and Mul-Trikon. Mercury in Virgo: all three
    assert _states("moon", moon=1, venus=1) == ["exalted", "moolatrikona"]
    assert _states("mercury", mercury=5) == ["exalted", "moolatrikona", "own"]
    # exaltation or fall in another's sign: the friend / enemy verse is not added (our declared reading)
    assert _states("sun", sun=0, mars=1) == ["exalted"]            # Mars would be a great friend
    assert _states("sun", sun=6, venus=6) == ["debilitated"]       # Venus would be a great enemy


def test_friend_and_enemy_are_the_fivefold_relation_to_the_sign_lord():
    # the Sun in Gemini: Mercury is naturally neutral. A temporary friend makes the sign a friend's
    assert _states("sun", sun=2, mercury=1) == ["friend"]
    assert _states("sun", sun=2, mercury=2) == ["enemy"]           # joined = a temporary enemy
    # the Moon in Capricorn: Saturn is naturally neutral
    assert _states("moon", moon=9, saturn=2) == ["enemy"]          # Saturn 6th from the Moon
    assert _states("moon", moon=9, saturn=10) == ["friend"]
    # Venus in Cancer: the Moon is a natural enemy. A temporary friend only brings it to neutral: no verse
    assert _states("venus", venus=3, moon=4) == []
    assert _states("venus", venus=3, moon=9) == ["enemy"]
    s = svd.states_of("venus", _pos(venus=3, moon=9))[0]
    assert s["lord"] == "moon" and s["relation"] == "great_enemy"
    # the lord's place unknown: no relation is guessed
    assert _states("sun", sun=2) == []
    # the nodes meet nothing
    assert svd.states_of("rahu", _pos(rahu=1, venus=1)) == []


def test_counts_use_the_same_tests():
    pos = _pos(sun=2, moon=9, mars=0, mercury=1, jupiter=11, venus=3, saturn=2)
    out = svd.dignities_for(pos)
    got = {(p["graha"], p["state"]) for p in out["planets"]}
    assert got == {("sun", "friend"), ("moon", "enemy"), ("mars", "moolatrikona"), ("mars", "own"),
                   ("mercury", "friend"), ("jupiter", "own"), ("venus", "enemy"), ("saturn", "friend")}
    counts = {c["state"]: (c["count"], c["grahas"]) for c in out["counts"]}
    assert counts == {"own": (2, ["mars", "jupiter"]), "friend": (3, ["sun", "mercury", "saturn"]),
                      "enemy": (2, ["moon", "venus"])}            # one planet in Mul-Trikon: no count verse
    # all seven exalted
    out = svd.dignities_for(_pos(sun=0, moon=1, mars=9, mercury=5, jupiter=3, venus=11, saturn=6))
    c = {x["state"]: x for x in out["counts"]}
    assert c["exalted"]["count"] == 7 and "emperor" in c["exalted"]["entry"]["gist"]
    assert c["moolatrikona"]["grahas"] == ["moon", "mercury"]


def test_the_concordance_carries_them_and_holds_the_sensitive_ones():
    out = classical.build(_pos(sun=2, moon=9, mars=0, mercury=1, jupiter=11, venus=5, saturn=6), lagna=10)
    rows = out["dignity_readings"]
    assert rows and out["dignity_note"] and out["navamsa_note"]["citation"] == "Sārāvalī 45.22"
    for r in rows + out["dignity_counts"]:
        assert len(r["sources"]) == 1 and r["sources"][0]["source"]["id"] == "saravali"
    held = {(r["graha"], r["state"]) for r in rows if r["sources"][0].get("sensitive")}
    assert held == {("venus", "debilitated"), ("saturn", "exalted")}
    assert classical.build(_pos(sun=2, moon=9, mars=0, mercury=1, jupiter=11, venus=5, saturn=6),
                           lagna=10, lang="hi")["dignity_note"] != out["dignity_note"]


def test_references_off_leaves_gists_and_keys_readable():
    out = classical.build(_pos(sun=2, moon=9, mars=0, mercury=1, jupiter=11, venus=3, saturn=2), lagna=10)
    scrubbed = prose.scrub_payload(out)
    for key in ("dignity_readings", "dignity_counts"):
        for a, b in zip(out[key], scrubbed[key]):
            assert b["state"] == a["state"] and b["sources"][0]["citation"] == a["sources"][0]["citation"]
            assert b["sources"][0]["gist"].strip()
            assert b.get("lord") == a.get("lord") and b.get("relation") == a.get("relation")
            assert b.get("grahas") == a.get("grahas")
    assert "Sārāvalī" not in scrubbed["dignity_note"]


if __name__ == "__main__":
    for n, f in list(globals().items()):
        if n.startswith("test_"):
            f()
            print("ok", n)
    print("ALL PASS")
