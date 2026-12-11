"""
Shayanadi avasthas (shayanadi.py): BPHS Vol I ch.45 vv.30-155.

Run:  PYTHONUTF8=1 ../.venv/Scripts/python.exe test_shayanadi.py
"""
import re

import shayanadi as S


def test_book_example():
    # pp.454-455: Sun in Krittika (3), 3rd Navamsa, birth star Krittika (3), 30gh 33vigh = 31, Scorpio (8)
    assert S.state_number(3, 1, 3, 3, 31, 8) == 3 and S.STATES[2] == "netrapani"
    # the same through the longitudes: the Sun at Taurus 7°12′, the Moon in Krittika, Scorpio rising
    rows = S.states_for({"sun": 37.2, "moon": 30.0}, 30.0, 7, 31)
    assert rows[0]["key"] == "sun" and rows[0]["state"] == "netrapani"


def test_remainder_zero_is_nidra():
    assert S.state_number(1, 1, 1, 1, 9, 1) == 12       # 1 + 11 = 12, remainder 0
    assert S.STATES[11] == "nidra" and len(S.STATES) == 12


def test_every_state_has_a_verse_and_a_page():
    seen = set()
    for g in S.GRAHAS:
        for n in range(1, 13):
            v = S.verse_for(g, n)
            assert v in S.TEXT and v in S.PAGE, (g, n, v)
            seen.add(v)
    assert seen == set(range(40, 147)) == set(S.TEXT)
    assert S.verse_for("mercury", 5) == S.verse_for("mercury", 6) == 80     # one verse, two states
    assert S.verse_for("mercury", 12) == 86 and S.verse_for("ketu", 12) == 146
    for v in S.GENERAL:
        assert v in S.PAGE
    # each verse names its own planet and its own state
    stem = {"sayana": "Sayan", "upavesana": "Upavesan", "netrapani": "Netrapani", "prakasana": "Prakas",
            "gamana": "Gamana", "aagamana": "Agamana", "sabha": "Sabha", "aagama": "gamavastha",
            "bhojana": "Bhojana", "nrityalipsa": "Nrityalips", "kautuka": "Kautuka", "nidra": "Nidra"}
    en = {"sun": "Sun", "moon": "Moon", "mars": "Mars", "mercury": "Mercury", "jupiter": "Jupiter",
          "venus": "Venus", "saturn": "Saturn", "rahu": "Rahu", "ketu": "Ketu"}
    for g in S.GRAHAS:
        for n in range(1, 13):
            t = S.TEXT[S.verse_for(g, n)]
            assert en[g] in t and stem[S.STATES[n - 1]] in t, (g, n)


def test_withheld_verses_are_never_quoted():
    bad = re.compile(r"others' (wives|females)|sexual|licentious|libidinous|harlot|prostitut|courtezan|two wives|"
                     r"harm to wife|loss of children|childlessness|separation from children|long living mother", re.I)
    for v, text in S.TEXT.items():
        assert bool(bad.search(text)) == (v in S.WITHHELD), v
    for t in list(S.GENERAL.values()) + [c["text"] for c in S.CAUTION]:
        assert not re.search(r"death|destroy", t, re.I)
    names = {g: g for g in S.GRAHAS}
    for g in S.GRAHAS:
        for n in range(1, 13):
            row = {"key": g, "number": n, "state": S.STATES[n - 1], "name": "x", "name_hi": "x", "uncertain": None}
            out = S.effects([row], {}, names)
            v = S.verse_for(g, n)
            if v in S.WITHHELD:
                assert not out["matches"] and out["withheld"][0]["verse"] == v and "text" not in out["withheld"][0]
            else:
                assert out["matches"][0]["text"] == S.TEXT[v] and not out["withheld"]


def test_uncertain_states_no_result():
    # two sunrises, two ghatis: every planet is uncertain
    rows = S.states_for({"sun": 37.2, "moon": 30.0, "mars": 100.0}, 30.0, 7, 31, 32)
    assert all(r["uncertain"] == "ghati" for r in rows)
    out = S.effects(rows, {}, {})
    assert not out["matches"] and not out["withheld"] and len(out["uncertain"]) == 3
    # a planet on a Navamsa boundary (70°00′00.02″)
    rows = S.states_for({"sun": 70.0 + 0.02 / 3600, "moon": 31.0}, 31.0, 7, 31, 31)
    assert rows[0]["uncertain"] == "boundary" and rows[1]["uncertain"] is None
    assert S.states_for({"sun": 71.0, "moon": 31.0}, 31.0, 7, 31, 31)[0]["uncertain"] is None


def test_general_verses():
    def row(k, st):
        return {"key": k, "number": S.STATES.index(st) + 1, "state": st, "name": "x", "name_hi": "x", "uncertain": None}
    names = {g: g for g in S.GRAHAS}
    g = S.effects([row("jupiter", "sayana"), row("saturn", "nidra"), row("mars", "bhojana"), row("moon", "kautuka")],
                  {"jupiter": 3, "saturn": 5, "mars": 10, "moon": 10}, names)["general"]
    assert sorted(x["verse"] for x in g) == [147, 150, 153, 154]
    g = S.effects([row("mercury", "sayana"), row("saturn", "nidra"), row("moon", "kautuka")],
                  {"mercury": 3, "saturn": 4, "moon": 9}, names)["general"]
    assert g == []


def test_reference_chart():
    import test_reference_chart as T
    r = S.for_chart(T._chart())
    st = {x["key"]: x for x in r["states"]}
    # as Parashara's Light prints them for this birth (its 6th state is this file's Aagaman)
    for k, want in {"moon": "netrapani", "mars": "aagamana", "mercury": "sabha", "jupiter": "aagamana",
                    "venus": "netrapani", "saturn": "kautuka"}.items():
        assert st[k]["state"] == want and st[k]["uncertain"] is None, (k, st[k])
    # the Sun sits on the 10°00′ Mithun line: its Navamsa, and so its state, is not settled
    assert st["sun"]["uncertain"] == "boundary"
    fx = r["effects"]
    assert [m["verse"] for m in fx["matches"]] == [54, 69, 81, 92, 101, 121] + [
        S.verse_for(k, st[k]["number"]) for k in ("rahu", "ketu")
        if S.verse_for(k, st[k]["number"]) not in S.WITHHELD]
    assert "ghati" not in str(r["states"]) and "sunrise" not in str(r["states"])


def test_chart_route_carries_it():
    import app as A
    cl = A.app.test_client()
    d = cl.post("/api/chart", json={"date": "1990-01-15", "time": "06:10", "latitude": 28.6139,
                                    "longitude": 77.209, "timezone": "Asia/Kolkata"}).get_json()
    sh = d["analysis"]["shayanadi"]
    assert len(sh["states"]) == 9 and len(sh["effects"]["caution"]) == 2
    for row in sh["states"]:
        assert 1 <= row["number"] <= 12 and row["state"] in S.STATES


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
