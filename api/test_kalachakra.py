"""Kala Chakra Dasha — pinned to the edition's own charts and worked examples.

Run: cd api && PYTHONUTF8=1 ../.venv/Scripts/python.exe test_kalachakra.py
"""
import kalachakra as K

ARI, TAU, GEM, CAN, LEO, VIR, LIB, SCO, SAG, CAP, AQU, PIS = range(12)


def test_every_row_sums_to_the_total_the_chart_prints():
    # pp.539-540 print a "Dasa years" total beside each row. A misread cell
    # would break the sum, so this is the check on the whole transcription.
    for row, want in zip(K.SAVYA, K.PRINTED_TOTALS):
        assert sum(K.SIGN_YEARS[s] for s in row) == want, row
    for row, want in zip(K.APSAVYA, K.APSAVYA_PRINTED_TOTALS):
        assert sum(K.SIGN_YEARS[s] for s in row) == want, row
    assert all(len(r) == 9 for r in K.SAVYA + K.APSAVYA)


def test_sign_years_follow_the_lord():
    # v.84: Sun 5, Moon 21, Mars 7, Mercury 9, Jupiter 10, Venus 16, Saturn 4.
    by_lord = {"sun": 5, "moon": 21, "mars": 7, "mercury": 9,
               "jupiter": 10, "venus": 16, "saturn": 4}
    for s in range(12):
        assert K.SIGN_YEARS[s] == by_lord[K.SIGN_LORD[s]]


def test_savya_and_apsavya_go_in_threes():
    # vv.56-58 and the chart headings: Savya 1-2-3-7-8-9..., Apsavya 4-5-6-10-11-12...
    savya = [n + 1 for n in range(27) if K.row_for(n, 0)["chart"] == "savya"]
    assert savya == [1, 2, 3, 7, 8, 9, 13, 14, 15, 19, 20, 21, 25, 26, 27]


def test_deha_and_jeeva_of_the_verses():
    # vv.60-69 (Savya) and vv.73-81 (Apsavya), as far as the print is clean.
    want = {
        (0, 0): (ARI, SAG), (0, 1): (CAP, GEM), (0, 2): (TAU, GEM), (0, 3): (CAN, PIS),
        (1, 0): (SCO, PIS), (1, 1): (AQU, VIR), (1, 2): (LIB, VIR), (1, 3): (CAN, SAG),
        (3, 0): (CAN, SAG), (3, 1): (LIB, VIR), (3, 2): (AQU, VIR), (3, 3): (SCO, PIS),
        (4, 0): (CAN, PIS), (4, 1): (TAU, GEM), (4, 2): (CAP, GEM), (4, 3): (ARI, SAG),
    }
    for (nak, pada), (deha, jeeva) in want.items():
        r = K.row_for(nak, pada)
        assert (r["deha"], r["jeeva"]) == (deha, jeeva), (nak, pada)


def test_book_example_krittika():
    # p.542, v.93: Moon 1s 4d 50m. Expired 37y 4m 6d; balance of Capricorn
    # 3y 7m 24d; then Sag, Ari, Tau, Gem, Tau, Ari, Pis, Aqu.
    lon = 30 + 4 + 50 / 60
    nak, pada, frac = K.pada_of(lon)
    assert (nak, pada) == (2, 2)
    assert abs(frac * 200 - 90) < 1e-6
    d = K.build_kalachakra(lon, 2451545.0, year_days=360.0)
    assert d["total_years"] == 83
    assert d["starting_sign"] == CAP
    assert d["balance_at_birth"] == "3y 7m 24d"
    assert [m["sign"] for m in d["mahadashas"][:9]] == [
        CAP, SAG, ARI, TAU, GEM, TAU, ARI, PIS, AQU]
    assert [round(m["years"]) for m in d["mahadashas"][1:9]] == [10, 7, 16, 9, 16, 7, 10, 4]


def test_book_example_mrigasira():
    # p.541: Mrigasira pada 4, Apsavya, Deha Aries, Jeeva Sagittarius; 90y 9m
    # expired of 100 (by the fixed divisor of vv.90-91); balance of Taurus
    # 2y 3m; then Aries, and the row again from Sagittarius.
    r = K.row_for(4, 3)
    assert r["chart"] == "apsavya" and (r["deha"], r["jeeva"]) == (ARI, SAG)
    i, expired = K.position(r["signs"], 90.75 / 100)
    assert r["signs"][i] == TAU and abs(expired - 13.75) < 1e-9
    lon = 4 * (360 / 27) + 3 * K.PADA_DEG + 0.9075 * K.PADA_DEG
    d = K.build_kalachakra(lon, 2451545.0, year_days=360.0)
    assert d["balance_at_birth"] == "2y 3m 0d"
    assert [m["sign"] for m in d["mahadashas"][:9]] == [
        TAU, ARI, SAG, SCO, LIB, VIR, LEO, CAN, GEM]


def test_antar_dashas_of_the_edition_tables():
    # ch.64 p.800, Aries Amsa: Aries (7y) holds Ari 0y 5m 26d 24gh ... Sag 0y 8m 12d;
    # Taurus (16y) runs Tau, Gem, ... Sag, Ari, with Tau 2y 6m 21d 36gh.
    d = K.build_kalachakra(0.0, 2451545.0, year_days=360.0)
    aries, taurus = d["mahadashas"][0], d["mahadashas"][1]
    assert [s["sign"] for s in aries["sub"]] == [ARI, TAU, GEM, CAN, LEO, VIR, LIB, SCO, SAG]
    assert abs(aries["sub"][0]["years"] * 360 - (5 * 30 + 26 + 24 / 60)) < 1e-6
    assert abs(aries["sub"][8]["years"] * 360 - (8 * 30 + 12)) < 1e-6
    assert [s["sign"] for s in taurus["sub"]] == [TAU, GEM, CAN, LEO, VIR, LIB, SCO, SAG, ARI]
    assert abs(taurus["sub"][0]["years"] * 360 - (2 * 360 + 6 * 30 + 21 + 36 / 60)) < 1e-6
    for m in d["mahadashas"]:
        assert abs(sum(s["years"] for s in m["sub"]) - m["years"]) < 1e-9


def test_a_sign_met_twice_in_a_row_keeps_its_place():
    # Savya pada 3 runs Tau, Ari, Pis, Aqu, Cap, Sag, Ari, Tau, Gem. The second
    # Aries is followed by Tau, Gem and then the row's start (ch.64 p.822).
    d = K.build_kalachakra(2 * K.PADA_DEG, 2451545.0, year_days=360.0)
    second_aries = d["mahadashas"][6]
    assert second_aries["sign"] == ARI
    assert [s["sign"] for s in second_aries["sub"]] == [ARI, TAU, GEM, TAU, ARI, PIS, AQU, CAP, SAG]


def test_owner_chart_against_parasharas_light():
    # Parashara's Light 9 for the reference chart: Deha Taurus, Jeeva Gemini,
    # balance Taurus 9y 4m 14d, then Ari 7, Pis 10, Aqu 4, Cap 4, Sag 10, Ari 7,
    # ending 09-11-1984, 10-11-1991, 09-11-2001, 09-11-2005, 09-11-2009, 10-11-2019.
    #
    # Ours ends each period 8 to 20 hours later (so three of the six fall on the
    # next calendar day). Cause, traced 2026-12-13: this Dasha gives 83 years to
    # one pada (200 minutes of arc), so ONE SECOND of arc in the Moon moves every
    # date by 2.5 days. A gap of 8 to 20 hours is 0.13 to 0.32 seconds of arc,
    # below what either program prints for the Moon. Sequence, Deha, Jeeva and
    # the years are identical. PL9 also words the balance in calendar months
    # (14d); we word it in twelfths of the year (16d) as for every other Dasha.
    from datetime import date
    import test_reference_chart as T
    chart = T._chart()
    moon = next(g for g in chart.grahas if g.key == "moon")
    d = K.build_kalachakra(moon.longitude, chart.jd_ut, tz_name="Asia/Kolkata",
                           year_days=365.25)
    assert d["kalachakra"]["deha"] == TAU and d["kalachakra"]["jeeva"] == GEM
    assert d["starting_sign"] == TAU
    ms = d["mahadashas"]
    assert [m["sign"] for m in ms[:7]] == [TAU, ARI, PIS, AQU, CAP, SAG, ARI]
    pl9 = [date(1984, 11, 9), date(1991, 11, 10), date(2001, 11, 9),
           date(2005, 11, 9), date(2009, 11, 9), date(2019, 11, 10)]
    for m, want in zip(ms, pl9):
        got = date.fromisoformat(m["end"][:10])
        assert 0 <= (got - want).days <= 1, (m["end"], want)
    # One second of arc more in the Moon is 2.5 days: the stated sensitivity.
    later = K.build_kalachakra(moon.longitude + 1 / 3600, chart.jd_ut, year_days=365.25)
    assert abs((d["balance_years"] - later["balance_years"]) * 365.25 - 2.526) < 0.01


def test_runs_past_the_first_row_and_names_where_it_repeats():
    d = K.build_kalachakra(123.456, 2451545.0, year_days=360.0)
    span = sum(m["years"] for m in d["mahadashas"])
    assert span >= K.HORIZON_YEARS
    assert d["kalachakra"]["row_repeats_from"]


def test_every_pada_builds_and_balances():
    for q in range(108):
        for f in (0.0, 0.37, 0.999999):
            d = K.build_kalachakra((q + f) * K.PADA_DEG, 2451545.0)
            first = d["mahadashas"][0]
            assert 0 < d["balance_years"] <= K.SIGN_YEARS[first["sign"]] + 1e-9
            for a, b in zip(d["mahadashas"], d["mahadashas"][1:]):
                assert a["end"] == b["start"]


if __name__ == "__main__":
    n = 0
    for name, fn in sorted(globals().items()):
        if name.startswith("test_") and callable(fn):
            fn(); n += 1
    print(f"ALL PASS ({n})")
