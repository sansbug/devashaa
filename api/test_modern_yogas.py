"""Modern-author Yogs (own tier). Run: cd api && PYTHONUTF8=1 ../.venv/Scripts/python.exe test_modern_yogas.py"""
import modern_yogas as M

ARI, TAU, GEM, CAN, LEO, VIR, LIB, SCO, SAG, CAP, AQU, PIS = range(12)
BASE = {"sun": GEM, "moon": CAP, "mars": ARI, "mercury": TAU, "jupiter": PIS,
        "venus": CAN, "saturn": GEM, "rahu": SCO, "ketu": TAU}


def test_only_ramans_four_lagnas_can_form_it():
    # Raman: possible only for Kumbha, Simha, Vrishabha or Vrischika.
    can = [l for l in range(12) if M.akhanda_samrajya(BASE, l)["jupiter_rules"]]
    assert can == [TAU, LEO, SCO, AQU]


def test_ramans_example_shape():
    # His Chart No. 130: the 11th lord Mercury in a kendra from the Moon, Jupiter
    # owning the 2nd and the 5th. That is Lagn Scorpio.
    y = M.akhanda_samrajya({**BASE, "moon": GEM, "mercury": VIR}, SCO)
    assert y["jupiter_rules"] == [2, 5] and y["present"]
    assert next(r for r in y["lords"] if r["planet"] == "mercury")["from_moon"] == 4


def test_absent_when_no_lord_is_in_a_kendra_from_the_moon():
    y = M.akhanda_samrajya({**BASE, "venus": LEO}, AQU)      # Venus 8th, Jupiter 3rd from the Moon
    assert y["jupiter_rules"] == [2, 11] and not y["present"]
    assert not M.akhanda_samrajya(BASE, ARI)["present"]      # Jupiter rules the 9th and 12th


def test_the_moon_never_counts_against_itself():
    # Lagn Scorpio: the 9th lord is the Moon. With no other lord in a kendra, no Yog.
    y = M.akhanda_samrajya({**BASE, "moon": CAN, "mercury": LEO, "jupiter": SAG}, SCO)
    assert y["moon_is_a_lord"] and not y["present"]
    assert next(r for r in y["lords"] if r["planet"] == "moon")["from_moon"] is None


def test_owner_chart_meets_it_as_parasharas_light_says():
    # Lagn Aquarius: Jupiter rules the 2nd and 11th. Venus, the 9th lord, in Cancer is
    # the 7th from the Moon in Capricorn. Jupiter itself is the 3rd from the Moon.
    import test_reference_chart as T
    chart = T._chart()
    d = M.build({g.key: {"rasi": g.rasi} for g in chart.grahas}, chart.lagna_rasi)
    y = d["yogas"][0]
    assert y["present"] and y["tier"] == "modern" and y["jupiter_rules"] == [2, 11]
    rows = {r["planet"]: r for r in y["lords"]}
    assert rows["venus"]["from_moon"] == 7 and rows["venus"]["in_kendra"]
    assert rows["jupiter"]["houses"] == [11, 2] and not rows["jupiter"]["in_kendra"]


if __name__ == "__main__":
    n = 0
    for name, fn in sorted(globals().items()):
        if name.startswith("test_") and callable(fn):
            fn(); n += 1
    print(f"ALL PASS ({n})")
