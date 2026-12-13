"""The neecha-bhanga list: the registered Phaladipika conditions, planet by planet.

Run: cd api && PYTHONUTF8=1 ../.venv/Scripts/python.exe test_neecha_bhanga.py
"""
import neecha_bhanga as N
import yogas as Y

ARI, TAU, GEM, CAN, LEO, VIR, LIB, SCO, SAG, CAP, AQU, PIS = range(12)


def _pos(**signs):
    base = {"sun": LEO, "moon": TAU, "mars": CAP, "mercury": VIR, "jupiter": CAN,
            "venus": PIS, "saturn": LIB, "rahu": GEM, "ketu": SAG}
    base.update(signs)
    return {g: {"rasi": s, "longitude": s * 30 + 15.0, "vargas": {}} for g, s in base.items()}


def _checks(d, planet):
    row = next(r for r in d["planets"] if r["planet"] == planet)
    return {k["id"]: k for k in row["checks"]}, row


def test_no_debilitated_planet_gives_an_empty_list():
    d = N.build(_pos(), ARI)
    assert d["planets"] == [] and d["nodes_listed"] is False


def test_sun_in_libra_every_condition():
    # Sun debilitated in Libra. Sign lord Venus; lord of its exaltation sign (Aries) Mars;
    # the planet exalted in Libra is Saturn. Lagn Aries, Moon in Taurus.
    d = N.build(_pos(sun=LIB, venus=CAN, mars=ARI, saturn=GEM), ARI)
    k, row = _checks(d, "sun")
    assert (row["sign_lord"], row["exaltation_lord"], row["exalted_there"]) == ("venus", "mars", "saturn")
    assert k["lord_kendra"]["holds"] and k["lord_kendra"]["from"] == "lagna"     # Venus in the 4th
    assert k["exalt_lord_kendra"]["holds"] and k["exalt_lord_kendra"]["house"] == 1
    assert not k["exalted_there_kendra"]["holds"]                                 # Saturn 3rd; 2nd from the Moon
    assert k["lords_mutual"]["holds"] and k["lords_mutual"]["apart"] == 10        # Mars 10th from Venus
    assert not k["lords_mutual_note"]["holds"]                                    # Saturn 12th from Venus
    assert k["lord_aspect"]["holds"] is False                                     # Venus in Cancer does not aspect Libra
    assert row["holding"] == 3


def test_kendra_from_the_moon_counts_and_aspect_holds():
    # Jupiter debilitated in Capricorn, Saturn (its sign lord) in Cancer: the 7th aspect.
    d = N.build(_pos(jupiter=CAP, saturn=CAN, moon=CAN, mars=VIR), GEM)
    k, row = _checks(d, "jupiter")
    assert k["lord_kendra"]["from"] == "moon"            # Saturn 2nd from the Lagn, 1st from the Moon
    assert k["lord_aspect"]["holds"] and k["lord_aspect"]["outside_6_8_12"] is False   # Jupiter in the 8th
    # the Moon is the lord of Jupiter's exaltation sign: it never qualifies against itself
    assert k["exalt_lord_kendra"]["by"] == "moon" and k["exalt_lord_kendra"]["from_moon"] is None


def test_the_list_agrees_with_the_yoga_engine():
    # Each registered yoga fires exactly when a check of its kind holds.
    for lagna in range(12):
        for sun in (LIB, LEO):
            for venus in range(12):
                pos = _pos(sun=sun, venus=venus)
                c = Y._build(pos, lagna, None)
                d = N.build(pos, lagna)
                ids = {k["id"] for r in d["planets"] for k in r["checks"] if k["holds"]}
                assert bool(Y._nb_kendra(c)) == bool(ids & {"lord_kendra", "exalt_lord_kendra", "exalted_there_kendra"})
                assert bool(Y._nb_mutual(c)) == bool(ids & {"lords_mutual", "lords_mutual_note"})
                assert bool(Y._nb_aspect(c)) == ("lord_aspect" in ids)


def test_owner_chart_against_parasharas_light():
    # None of the seven planets is debilitated in the reference chart, so the list is empty.
    # Parashara's Light 9 lists cancellations for Rahu (Scorpio) and Ketu (Taurus) only:
    # it gives the nodes a debilitation sign, which the registered texts here do not.
    import test_reference_chart as T
    chart = T._chart()
    pos = {g.key: {"rasi": g.rasi, "longitude": g.longitude, "vargas": {}} for g in chart.grahas}
    d = N.build(pos, chart.lagna_rasi)
    assert d["planets"] == [] and d["nodes_listed"] is False


if __name__ == "__main__":
    n = 0
    for name, fn in sorted(globals().items()):
        if name.startswith("test_") and callable(fn):
            fn(); n += 1
    print(f"ALL PASS ({n})")
