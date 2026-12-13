"""Chara Dasha (BPHS ch.46 vv.155-167, ch.51 vv.5-12) — pinned to the edition.

Run: cd api && PYTHONUTF8=1 ../.venv/Scripts/python.exe test_chara_parashara.py
"""
import chara_parashara as C

ARI, TAU, GEM, CAN, LEO, VIR, LIB, SCO, SAG, CAP, AQU, PIS = range(12)

# The example chart, from the longitudes printed on p.558 (signs elapsed).
BOOK = {"sun": CAP, "moon": GEM, "mars": TAU, "mercury": AQU, "jupiter": AQU,
        "venus": AQU, "saturn": SCO, "rahu": GEM, "ketu": SAG}
BOOK_LAGNA = AQU


def test_book_example_years():
    # Illustrative Table, p.556: Aqu 8, Pis 1, Ari 1, Tau 9, Gem 8, Can 1,
    # Leo 7, Vir 7, Lib 4, Sco 6, Sag 2, Cap 5.
    got = {r["sign"]: r["years"] for r in C.sign_years(BOOK)}
    printed = {AQU: 8, PIS: 1, ARI: 1, TAU: 9, GEM: 8, CAN: 1,
               LEO: 7, VIR: 7, LIB: 4, SCO: 6, SAG: 2, CAP: 5}
    differ = {s for s in range(12) if got[s] != printed[s]}
    # Ten cells reproduce. Two do not follow from the edition's own rules and
    # longitudes (see the module's docstring). They are pinned as they come out.
    assert differ == {SCO, CAP}, differ
    assert got[SCO] == 1 and got[CAP] == 2


def test_book_example_aquarius_counts_to_rahu():
    # p.556: "Rahu is associated with a planet. Therefore Rahu is more powerful
    # than Saturn ... counting from Aquarius up to Rahu in the reverse order".
    row = C.sign_years(BOOK)[AQU]
    assert row["lord"] == "rahu" and row["count_direction"] == "reverse" and row["years"] == 8


def test_book_example_order():
    # p.556: Libra, the 9th, is in an odd pada, so the Dashas run onwards from
    # Aquarius. After the twelve, Aquarius begins again.
    assert C.direction(BOOK_LAGNA) == "onwards"
    d = C.build_chara(BOOK, BOOK_LAGNA, 2451545.0, year_days=360.0)
    assert [m["sign"] for m in d["mahadashas"][:13]] == [
        AQU, PIS, ARI, TAU, GEM, CAN, LEO, VIR, LIB, SCO, SAG, CAP, AQU]


def test_direction_by_the_ninth():
    # 9th from the Lagn in Ari/Tau/Gem or Lib/Sco/Sag: onwards. Else reverse.
    want = {ARI: "onwards", TAU: "reverse", GEM: "reverse", CAN: "reverse",
            LEO: "onwards", VIR: "onwards", LIB: "onwards", SCO: "reverse",
            SAG: "reverse", CAP: "reverse", AQU: "onwards", PIS: "onwards"}
    assert {l: C.direction(l) for l in range(12)} == want
    d = C.build_chara(BOOK, TAU, 2451545.0)
    assert [m["sign"] for m in d["mahadashas"][:3]] == [TAU, ARI, PIS]


def test_antar_orders_of_the_edition():
    # ch.51 notes, pp.623-624. Aquarius (fixed, odd): every sixth sign onwards.
    aqu, begins = C.antar_order(AQU, BOOK)
    assert begins == "own"
    assert aqu == [AQU, CAN, SAG, TAU, LIB, PIS, LEO, CAP, GEM, SCO, ARI, VIR]
    # Pisces (dual, even): itself and its angles in reverse, then the 5th's, the 9th's.
    pis, _ = C.antar_order(PIS, BOOK)
    assert pis == [PIS, SAG, VIR, GEM, SCO, LEO, TAU, AQU, CAN, ARI, CAP, LIB]
    # Aries (movable, odd): the twelve signs onwards.
    ari, _ = C.antar_order(ARI, BOOK)
    assert ari == list(range(12))
    for s in range(12):
        assert sorted(C.antar_order(s, BOOK)[0]) == list(range(12))


def test_antar_dashas_are_twelve_equal_parts():
    # p.624: Aquarius is 8 years, so each Antar-Dasha is 8 months.
    d = C.build_chara(BOOK, BOOK_LAGNA, 2451545.0, year_days=360.0)
    aqu = d["mahadashas"][0]
    assert len(aqu["sub"]) == 12
    assert all(abs(s["years"] * 12 - 8) < 1e-9 for s in aqu["sub"])


def test_antar_begins_from_the_seventh_only_when_it_holds_more():
    pos = dict(BOOK)
    assert C.antar_order(LEO, pos)[1] == "seventh"       # Aquarius holds three, Leo none
    assert C.antar_order(LEO, pos)[0][0] == AQU
    assert C.antar_order(TAU, pos)[1] == "own"           # Taurus 1, Scorpio 1


def test_two_lord_cases():
    base = {"sun": ARI, "moon": ARI, "mercury": ARI, "jupiter": ARI, "venus": ARI}
    # both lords in the sign: 12
    p = dict(base, mars=SCO, ketu=SCO, saturn=LEO, rahu=TAU)
    assert C.sign_years(p)[SCO]["years"] == 12
    # one in the sign: count to the other (Ketu in Capricorn, onwards: 3, less 1)
    p = dict(base, mars=SCO, ketu=CAP, saturn=LEO, rahu=CAN)
    assert C.sign_years(p)[SCO]["lord"] == "ketu" and C.sign_years(p)[SCO]["years"] == 2
    # both elsewhere and alone: the dual sign beats the fixed one
    p = dict(base, mars=LEO, ketu=GEM, saturn=CAN, rahu=SAG)
    assert C.sign_years(p)[SCO]["lord"] == "ketu"
    # one exalted: Mars in Capricorn is counted to
    p = dict(base, mars=CAP, ketu=GEM, saturn=CAN, rahu=SAG)
    assert C.sign_years(p)[SCO]["lord"] == "mars"


def test_own_sign_is_flagged_and_exaltation_is_listed_not_applied():
    p = {"sun": ARI, "moon": CAN, "mars": TAU, "mercury": AQU, "jupiter": AQU,
         "venus": AQU, "saturn": SCO, "rahu": GEM, "ketu": SAG}
    d = C.build_chara(p, AQU, 2451545.0)
    assert CAN in d["chara"]["own_sign_carried"]
    rows = d["chara"]["rows"]
    assert rows[CAN]["years"] == 12
    # Sun exalted in Aries: Leo's years stay the plain count, the clause lists it.
    assert rows[LEO]["years"] == C._count(LEO, ARI) - 1
    assert {"sign": LEO, "lord": "sun", "change": 1} in d["chara"]["exaltation_clause"]


def test_owner_chart_against_parasharas_light():
    # Parashara's Light 9, "Jaimini Chara Dasha", for the reference chart:
    # Aqu 8, Pis 12, Ari 12, Tau 2, Gem 11, Can 6, Leo 2, Vir 4, Lib 9, Sco 6,
    # Sag 3, Cap 7, onwards from the Lagn, in calendar years from birth.
    from datetime import date
    import test_reference_chart as T
    chart = T._chart()
    pos = {g.key: g.rasi for g in chart.grahas}
    d = C.build_chara(pos, chart.lagna_rasi, chart.jd_ut, tz_name="Asia/Kolkata",
                      year_days=365.25)
    ms = d["mahadashas"]
    assert [(m["sign"], round(m["years"])) for m in ms[:12]] == [
        (AQU, 8), (PIS, 12), (ARI, 12), (TAU, 2), (GEM, 11), (CAN, 6),
        (LEO, 2), (VIR, 4), (LIB, 9), (SCO, 6), (SAG, 3), (CAP, 7)]
    assert d["chara"]["exaltation_clause"] == []
    for m, want in zip(ms, [date(1983, 6, 25), date(1995, 6, 25)]):
        assert abs((date.fromisoformat(m["end"][:10]) - want).days) <= 1
    # PL9 orders the Antar-Dashas its own way (from the next sign, in plain
    # order). The edition's ch.51 order is the one built here: Aquarius is a
    # fixed odd sign, so every sixth sign onwards.
    assert [s["sign"] for s in ms[0]["sub"]][:4] == [AQU, CAN, SAG, TAU]


def test_agrees_with_the_rao_engine_on_the_reference_chart():
    # A cross-check only: the two engines stay separate tiers.
    import charadasha, test_reference_chart as T
    chart = T._chart()
    pos = {g.key: g.rasi for g in chart.grahas}
    deg = {g.key: g.longitude % 30 for g in chart.grahas}
    rao = [x["years"] for x in charadasha.sign_lengths(pos, deg)]
    assert [r["years"] for r in C.sign_years(pos)] == rao


if __name__ == "__main__":
    n = 0
    for name, fn in sorted(globals().items()):
        if name.startswith("test_") and callable(fn):
            fn(); n += 1
    print(f"ALL PASS ({n})")
