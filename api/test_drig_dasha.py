"""Drig Dasha (BPHS ch.46 vv.185-187) — pinned to the edition's worked example.

Run: cd api && PYTHONUTF8=1 ../.venv/Scripts/python.exe test_drig_dasha.py
"""
import drig_dasha as D

ARI, TAU, GEM, CAN, LEO, VIR, LIB, SCO, SAG, CAP, AQU, PIS = range(12)
BOOK = {"sun": CAP, "moon": GEM, "mars": TAU, "mercury": AQU, "jupiter": AQU,
        "venus": AQU, "saturn": SCO, "rahu": GEM, "ketu": SAG}


def test_book_example_order_and_years():
    # p.568, Lagn Aquarius: Libra 7, Leo 8, Taurus 8, Aquarius 8, Scorpio 8,
    # Capricorn 7, Aries 7, Cancer 7, Sagittarius 9, Pisces 9, Gemini 9, Virgo 9.
    seq = D.order(AQU)
    assert seq == [LIB, LEO, TAU, AQU, SCO, CAP, ARI, CAN, SAG, PIS, GEM, VIR]
    assert [D.years_of(s) for s in seq] == [7, 8, 8, 8, 8, 7, 7, 7, 9, 9, 9, 9]


def test_aspects_of_signs():
    # movable: the fixed signs bar the next; fixed: the movable bar the one
    # before; dual: the other duals. Odd dual onwards, even dual backwards.
    assert D.aspected(LIB) == [LEO, TAU, AQU]
    assert D.aspected(SCO) == [CAP, ARI, CAN]
    assert D.aspected(SAG) == [PIS, GEM, VIR]
    assert D.aspected(PIS) == [SAG, VIR, GEM]
    assert D.aspected(ARI) == [AQU, SCO, LEO]
    assert D.aspected(TAU) == [CAN, LIB, CAP]
    for s in range(12):
        a = D.aspected(s)
        assert len(set(a)) == 3 and s not in a


def test_only_a_dual_lagna_repeats_signs():
    # Movable and fixed Lagns: each sign once, 96 years. A dual Lagn puts a
    # fixed and a movable sign in the 9th and 11th that aspect each other, so
    # the stated rule names two signs twice and leaves two out.
    for l in range(12):
        seq = D.order(l)
        assert len(seq) == 12
        if l % 3 == 2:
            assert len(set(seq)) == 10
        else:
            assert sorted(seq) == list(range(12))
            assert sum(D.years_of(s) for s in seq) == 96
    d = D.build_drig(BOOK, GEM, 2451545.0)
    assert d["drig"]["repeated"] == [ARI, AQU] and d["drig"]["missing"] == [TAU, CAP]
    assert D.build_drig(BOOK, AQU, 2451545.0)["drig"]["repeated"] == []


def test_dates_and_antar_dashas():
    d = D.build_drig(BOOK, AQU, 2451545.0, year_days=360.0)
    ms = d["mahadashas"]
    assert [m["sign"] for m in ms[:13]] == D.order(AQU) + [LIB]
    for a, b in zip(ms, ms[1:]):
        assert a["end"] == b["start"]
    for m in ms:
        assert len(m["sub"]) == 12 and sorted(s["sign"] for s in m["sub"]) == list(range(12))
        assert abs(sum(s["years"] for s in m["sub"]) - m["years"]) < 1e-9
    assert sum(m["years"] for m in ms) >= D.HORIZON_YEARS


def test_owner_chart_against_parasharas_light():
    # Parashara's Light 9 for the reference chart (Lagn Aquarius): Libra 9,
    # Aquarius 8, Taurus 2, Leo 2, Scorpio 5, Capricorn 7, Aries 12, Cancer 6,
    # Sagittarius 3, Pisces 12, Gemini 11, Virgo 4.
    # Same twelve signs in the same three groups. Two differences, both on
    # points the edition states outright (see the module): PL9 takes Chara-style
    # years where the edition gives 7 / 8 / 9, and lists a movable sign's
    # aspected signs onwards where the edition takes them backwards.
    import test_reference_chart as T
    chart = T._chart()
    pos = {g.key: g.rasi for g in chart.grahas}
    d = D.build_drig(pos, chart.lagna_rasi, chart.jd_ut, tz_name="Asia/Kolkata",
                     year_days=365.25)
    ours = [m["sign"] for m in d["mahadashas"][:12]]
    pl9 = [LIB, AQU, TAU, LEO, SCO, CAP, ARI, CAN, SAG, PIS, GEM, VIR]
    assert ours[0] == pl9[0] and ours[4:] == pl9[4:]
    assert ours[1:4] == pl9[1:4][::-1]
    assert d["mahadashas"][0]["start"][:10] == "1975-06-25"


if __name__ == "__main__":
    n = 0
    for name, fn in sorted(globals().items()):
        if name.startswith("test_") and callable(fn):
            fn(); n += 1
    print(f"ALL PASS ({n})")
