"""
Ashtakavarga reductions and Pinda (ashtaka_shodhana.py): BPHS Vol II chs 67-69.

Run:  PYTHONUTF8=1 ../.venv/Scripts/python.exe test_ashtaka_shodhana.py
"""
import ashtaka_shodhana as S

# The Sun's worked chart of the edition (pp.873, 879), signs from Aries.
BOOK_ROW = [4, 3, 4, 6, 5, 2, 3, 6, 5, 5, 3, 2]
BOOK_SIGNS = {"sun": 9, "mercury": 10, "jupiter": 10, "venus": 10, "mars": 1, "moon": 2, "saturn": 7}


def test_book_trikona():
    # p.873 prints 3 0 0 0 1 1 4 1 0 0 4 1 from Capricorn
    t = S.trikona(BOOK_ROW)
    assert t[9:] + t[:9] == [3, 0, 0, 0, 1, 1, 4, 1, 0, 0, 4, 1]


def test_book_ekadhipatya_and_pinda():
    t = S.trikona(BOOK_ROW)
    e, fired = S.ekadhipatya(t, set(BOOK_SIGNS.values()))
    assert e == t and fired == []                      # p.876: no shodhana needed
    assert S.pinda(e, BOOK_SIGNS) == {"rasi_pinda": 100, "graha_pinda": 48, "yoga_pinda": 148}


def test_the_six_rules():
    def run(x, y, occ):                                # the Mars pair: Aries, Scorpio
        row = [0] * 12
        row[0], row[7] = x, y
        out, fired = S.ekadhipatya(row, set(occ))
        return out[0], out[7], [f["rule"] for f in fired]
    assert run(3, 5, ()) == (3, 3, [1])
    assert run(3, 5, (0, 7)) == (3, 5, [])             # rule 2
    assert run(1, 3, (0,)) == (1, 2, [3])
    assert run(4, 2, (0,)) == (4, 0, [4])
    assert run(2, 2, ()) == (0, 0, [5])
    assert run(2, 2, (7,)) == (0, 2, [6])
    assert run(0, 4, ()) == (0, 4, [])                 # one sign bereft: nothing done
    row = [0, 0, 0, 3, 2] + [0] * 7                    # Cancer and Leo are never touched
    assert S.ekadhipatya(row, set())[0] == row


def test_measures_and_virgo_fork():
    assert S.RASI_MEASURE == (7, 10, 8, 4, 10, 6, 7, 8, 9, 5, 11, 12)
    assert S.GRAHA_MEASURE == {"sun": 5, "moon": 5, "mars": 8, "mercury": 5,
                               "jupiter": 10, "venus": 7, "saturn": 5}
    row = [0] * 12
    row[5] = 2
    p = S.pinda(row, {"moon": 5})
    assert p["rasi_pinda"] == 12 and p["virgo_5"] == {"rasi_pinda": 10, "yoga_pinda": 20}
    assert "virgo_5" not in S.pinda([1] + [0] * 11, {})


def test_reference_chart_and_the_lagna_fork():
    import prose
    import test_reference_chart as T
    d = S.for_chart(T._chart())
    assert d["order"] == list(S.PLANETS) and d["lagna_fork"]
    for p, r in d["rows"].items():
        assert sum(r["before"]) == {"sun": 48, "moon": 49, "mars": 39, "mercury": 54,
                                    "jupiter": 56, "venus": 52, "saturn": 39}[p]
        assert all(a >= b >= c >= 0 for a, b, c in zip(r["before"], r["trikona"], r["ekadhipatya"]))
        assert r["yoga_pinda"] == r["rasi_pinda"] + r["graha_pinda"]
    # with the Lagn's sign counted as occupied the sums are Parashara's Light's
    pl9 = {"sun": 197, "moon": 101, "mars": 93, "mercury": 143, "jupiter": 96, "venus": 157, "saturn": 115}
    for p, want in pl9.items():
        r = d["rows"][p]
        assert (r.get("with_lagna") or r)["yoga_pinda"] == want, p
    assert d["rows"]["sun"]["yoga_pinda"] == 186       # the seven planets only
    for note in (S.NOTE_LAGNA, S.NOTE_VIRGO):
        assert prose.scrub(note) == note


if __name__ == "__main__":
    n = 0
    for name, fn in sorted(globals().items()):
        if name.startswith("test_") and callable(fn):
            fn()
            n += 1
            print("  PASS ", name)
    print(f"\nALL PASS ({n} tests)")
