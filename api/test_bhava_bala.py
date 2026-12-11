"""
Bhava Bala (bhava_bala.py): BPHS Vol I ch.27 vv.26-31.

Run:  PYTHONUTF8=1 ../.venv/Scripts/python.exe test_bhava_bala.py
"""
import bhava_bala as B

EQUAL = [i * 30.0 + 10.0 for i in range(12)]          # Aries 10 rising, equal middles
NO_PLANETS = {"sun": 0.0, "moon": 0.0}


def test_which_angle_is_deducted():
    # vv.26-27, sign by sign
    want = {B.VIRGO: 7, B.GEMINI: 7, B.LIBRA: 7, B.AQU: 7, B.ARIES: 4, B.TAURUS: 4, B.LEO: 4,
            B.CANCER: 1, B.SCORPIO: 1, B.PISCES: 10}
    for sign, angle in want.items():
        assert B.deducted_angle(sign, 3.0) == angle and B.deducted_angle(sign, 27.0) == angle
    assert B.deducted_angle(B.SAG, 14.9) == 7 and B.deducted_angle(B.SAG, 15.0) == 4
    assert B.deducted_angle(B.CAP, 14.9) == 4 and B.deducted_angle(B.CAP, 15.0) == 10


def test_direction_strength():
    # Aries middle less the 4th: 270 apart, taken from twelve signs = 90, a third = 30
    v, angle = B.direction_strength(EQUAL[0], EQUAL)
    assert angle == 4 and abs(v - 30.0) < 1e-9
    # Cancer in the 4th less the Ascendant: 90 apart = 30
    assert abs(B.direction_strength(EQUAL[3], EQUAL)[0] - 30.0) < 1e-9
    # Libra in the 7th less the 7th itself = 0. Never above 60.
    assert B.direction_strength(EQUAL[6], EQUAL)[0] == 0.0
    assert all(0.0 <= B.direction_strength(m, EQUAL)[0] <= 60.0 for m in EQUAL)


def test_occupants_and_lord():
    pos = {"sun": 40.0, "moon": 100.0, "mars": 45.0, "mercury": 70.0, "jupiter": 75.0,
           "venus": 130.0, "saturn": 200.0}
    lord = {g: 300.0 for g in B.GRAHAS}
    rows = {r["house"]: r for r in B.compute(EQUAL, pos, lord, True, 0)}
    assert rows[2]["occupants"] == -120.0          # the Sun and Mars
    assert rows[3]["occupants"] == 120.0           # Mercury and Jupiter
    assert rows[7]["occupants"] == -60.0           # Saturn
    assert rows[4]["occupants"] == 0.0 and rows[5]["occupants"] == 0.0   # the Moon, Venus: not named
    for r in rows.values():
        parts = r["direction"] + r["aspects"] + r["occupants"] + (r["day_night"] or 0.0)
        assert abs(r["total"] - (300.0 + parts)) < 0.02
        assert "verdict" not in r and "strong" not in r


def test_day_and_night():
    lord = {g: 0.0 for g in B.GRAHAS}
    pos = {"sun": 5.0, "moon": 6.0}
    day = {r["rasi"]: r["day_night"] for r in B.compute(EQUAL, pos, lord, True, 0)}
    night = {r["rasi"]: r["day_night"] for r in B.compute(EQUAL, pos, lord, False, 0)}
    unsure = {r["rasi"]: r["day_night"] for r in B.compute(EQUAL, pos, lord, None, 0)}
    for s in (B.GEMINI, B.LEO, B.VIRGO, B.LIBRA, B.SAG, B.AQU):      # head-rising in this edition
        assert day[s] == 15.0 and night[s] == 0.0
    for s in (B.ARIES, B.TAURUS, B.CANCER, B.CAP):                    # back-rising
        assert day[s] == 0.0 and night[s] == 15.0
    assert day[B.PISCES] == 0.0 and night[B.PISCES] == 0.0            # both: the twilight clause, not applied
    assert day[B.SCORPIO] is None and night[B.SCORPIO] is None        # the edition does not say
    assert all(v is None for v in unsure.values())


def test_aspects_follow_the_verse():
    # Jupiter opposite the middle: its whole aspect. Saturn opposite: a quarter taken away.
    mid = 190.0
    j, _ = B.aspect_strength(mid, {"sun": mid, "moon": mid, "jupiter": 10.0})
    s, _ = B.aspect_strength(mid, {"sun": mid, "moon": mid, "saturn": 10.0})
    v, _ = B.aspect_strength(mid, {"sun": mid, "moon": mid, "venus": 10.0})
    assert abs(j - 60.0) < 1e-9 and abs(s + 15.0) < 1e-9 and abs(v - 15.0) < 1e-9


def test_reference_chart():
    import shadbala_context
    import test_reference_chart as T
    ch = T._chart()
    r = B.for_chart(ch, shadbala_context.shadbala_for_chart(ch)["grahas"])
    assert len(r["houses"]) == 12 and r["birth"] == "night"
    assert "twilight" in r["not_applied"]
    # the direction part, beside Parashara's Light's row for this birth (within 4 virupa)
    pl9 = [60, 39, 10, 0, 20, 50, 30, 10, 20, 29, 40, 39]
    for row, want in zip(r["houses"], pl9):
        assert abs(row["direction"] - want) <= 4.0, (row["house"], row["direction"], want)
    assert [row["occupants"] for row in r["houses"]] == [0, 60, -60, 60, -120, 0, 0, 0, 0, 0, 0, 0]


if __name__ == "__main__":
    n = 0
    for name, fn in sorted(globals().items()):
        if name.startswith("test_") and callable(fn):
            fn()
            n += 1
            print("  PASS ", name)
    print(f"\nALL PASS ({n} tests)")
