"""Hindi mode is all Hindi (owner, 2026-12-16): the registered passages the simple view shows
have Hindi, and the swap touches nothing else.

Run: cd api && PYTHONUTF8=1 ../.venv/Scripts/python.exe -c "import test_hi_passages as T; [getattr(T, n)() for n in dir(T) if n.startswith('test_')]; print('ok')"
"""
import copy
import re

import hi_passages as P

DEV = re.compile(r"[ऀ-ॿ]")


def _gists(data):
    out = []
    for cells in data.values():
        for e in cells.values():
            out.append(e["gist"])
    return out


def test_every_table_is_hindi():
    assert P.HI, "no Hindi tables loaded"
    for en, hi in P.HI.items():
        assert en == P.norm(en), f"key not normalised: {en[:60]}"
        assert DEV.search(hi), f"no Hindi for: {en[:60]}"
        assert not DEV.search(en), f"key is not English: {en[:60]}"


def test_nakshatra_passages_covered():
    import nakshatra_birth_rules as N
    for lst in (N.BRIHAT_JATAKA, N.HORA_SARA):
        for e in lst:
            if e:
                assert P.hi_of(e["gist"]), e["citation"]
    assert P.hi_of(N.STRENGTH_NOTE["gist"]) and P.hi_of(N.MISSING_BJ)


def test_hora_sara_covered():
    import hora_sara_rules as H
    for g in _gists(H.IN_SIGN) + _gists(H.IN_HOUSE):
        assert P.hi_of(g), g[:60]
    assert P.hi_of(H.MOON_SIGN_NOTE["text"]) and P.hi_of(H.HOUSE_NOTE["text"])


def test_phaladipika_nodes_covered_and_from_ojha():
    import phaladipika_nodes_rules as R
    for g in _gists(R.IN_HOUSE):
        assert P.hi_of(g), g[:60]
        assert P.ORIGIN[P.norm(g)] == "ojha"


def test_moon_sign_clauses_keep_their_count():
    """The nature list numbers a passage clause by clause: the Hindi must split the same way."""
    import hora_sara_rules as H
    for e in H.IN_SIGN["moon"].values():
        assert len(P.hi_of(e["gist"]).split("; ")) == len(e["gist"].split("; ")), e["citation"]


def test_swap_labels_and_leaves_the_rest():
    import hora_sara_rules as H
    e = next(iter(H.IN_SIGN["moon"].values()))
    payload = {"readings": [{"graha": "moon", "sources": [
        {"citation": e["citation"], "gist": e["gist"], "source": {"translator": "R. Santhanam"}}]}],
        "why": {"en": e["gist"], "hi": "x"}, "label": "favourable"}
    before = copy.deepcopy(payload)
    P.swap(payload)
    s = payload["readings"][0]["sources"][0]
    assert s["gist"] == P.hi_of(e["gist"]) and s["hi_by"] == "devashaa"
    assert s["citation"] == e["citation"] and s["source"] == before["readings"][0]["sources"][0]["source"]
    assert payload["why"]["en"] == e["gist"], "the English half of a pair is never swapped"
    assert payload["label"] == "favourable"


def test_phaladipika_ch9_hindi_is_ojha():
    import phaladipika_lagna_rules as R
    for lagna in range(12):
        c = R.character(lagna, (lagna + 3) % 12, lang="hi")
        assert DEV.search(c["lagna"]["gist"]) and DEV.search(c["moon"]["gist"])
        assert c["source"]["translator_lang"] == "hi" and "ओझा" in c["source"]["translator"]
        assert c["lagna"]["citation"] == f"फलदीपिका 9.{lagna + 1}"
    e = R.character(0, 1)
    assert not DEV.search(e["lagna"]["gist"]), "English mode stays English"


def test_every_yog_has_a_hindi_name():
    """web/src/yogaHi.js names every Yog of the catalogue in Hindi."""
    import os
    import yoga_rules as Y
    js = open(os.path.join(os.path.dirname(__file__), "..", "web", "src", "yogaHi.js"), encoding="utf-8").read()
    missing = [k for k in Y.YOGAS if f"'{k}':" not in js and f'"{k}":' not in js and f"  {k}:" not in js and f" {k}: " not in js]
    assert not missing, missing
