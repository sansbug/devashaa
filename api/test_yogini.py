"""
Yogini Dasha (dashas.SYSTEMS["yogini"]): BPHS Vol II ch.46 vv.195-199.

Run:  PYTHONUTF8=1 ../.venv/Scripts/python.exe test_yogini.py
"""
import dashas as D

Y = D.SYSTEMS["yogini"]


def test_the_eight_and_their_years():
    assert [nm for _, nm, _ in Y.lords] == ["Mangala", "Pingala", "Dhanya", "Bhramari", "Bhadrika",
                                            "Ulka", "Siddha", "Sankata"]
    assert Y.order() == ["moon", "sun", "jupiter", "mars", "mercury", "saturn", "venus", "rahu"]
    assert [y for _, _, y in Y.lords] == [1, 2, 3, 4, 5, 6, 7, 8] and Y.total_years == 36


def test_start_rule_and_the_book_example():
    # "Add 3 to the Janma nakshatra and divide it by 8": Mrigasira 5 -> remainder 0 -> Sankata
    assert Y.starting_lord(D.NAK["mrigasira"]) == "rahu"
    assert Y.starting_lord(D.NAK["pushya"]) == "jupiter"      # 8 + 3 = 11, remainder 3: Dhanya
    assert Y.starting_lord(D.NAK["ardra"]) == "moon"          # 6 + 3 = 9, remainder 1: Mangala
    assert Y.starting_lord(D.NAK["revati"]) == "saturn"       # 27 + 3 = 30, remainder 6: Ulka
    assert "yogini" in D.validated_systems()


def test_other_systems_untouched():
    assert D.SYSTEMS["vimshottari"].starting_lord(D.NAK["mrigasira"]) == "mars"
    assert D.SYSTEMS["shattrimsha"].add_then_divide is None


def test_reference_chart():
    import swisseph as swe
    import test_reference_chart as T
    ch = T._chart()
    nk = [g for g in ch.grahas if g.key == "moon"][0].nakshatra
    tree = D.build_dasha_system(Y, ch.jd_ut, nk.index, nk.fraction, depth=2,
                                tz_name="Asia/Kolkata", year_days=365.25)
    # Parashara's Light for this birth: Sankata at birth, 3y 10m 3d left; Mangala from 28-04-1979
    assert tree["starting_lord"] == "rahu" and tree["starting_lord_name"] == "Sankata"
    assert abs(tree["balance_years"] - (3 + 10 / 12 + 3 / 365.25)) < 0.02
    second = tree["mahadashas"][1]
    assert second["lord_name"] == "Mangala" and second["start"].startswith("1979-04-2")
    assert [m["lord_name"] for m in tree["mahadashas"][:4]] == ["Sankata", "Mangala", "Pingala", "Dhanya"]
    assert [s["lord_name"] for s in second["sub"]][:3] == ["Mangala", "Pingala", "Dhanya"]


if __name__ == "__main__":
    n = 0
    for name, fn in sorted(globals().items()):
        if name.startswith("test_") and callable(fn):
            fn()
            n += 1
            print("  PASS ", name)
    print(f"\nALL PASS ({n} tests)")
