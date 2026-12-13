"""
Ishta and Kashta (ishta_kashta.py): BPHS Vol I ch.28 vv.2-6.

Run:  PYTHONUTF8=1 ../.venv/Scripts/python.exe test_ishta_kashta.py
"""
import ishta_kashta as K


def test_rays_and_ishta():
    assert K.rays(0.0) == 1.0 and K.rays(180.0) == 7.0          # v.2: one sign added, a sign a ray
    assert K.ishta(7.0, 7.0) == 60.0 and K.ishta(1.0, 1.0) == 0.0
    assert K.ishta(7.0, 1.0) == 30.0                             # v.6: half the sum


def test_sun_and_moon_kendras():
    # vv.3-4: the Sun with ayanamsa plus three signs; the Moon less the Sun
    assert K.cheshta_kendra_sun(66.0, 24.0) == 180.0
    assert K.cheshta_kendra_sun(246.0, 24.0) == 0.0
    assert K.cheshta_kendra_moon(100.0, 280.0) == 180.0          # full Moon
    assert K.cheshta_kendra_moon(10.0, 350.0) == 20.0


def test_exalted_full_moon():
    # the Moon at its exaltation point and full: both parts whole
    r = K.compute({"sun": 213.0, "moon": 33.0}, 24.0, {})
    assert r["moon"]["ishta"] == 60.0 and r["moon"]["kashta"] == 0.0
    assert r["moon"]["good_rays"] == 7.0 and r["moon"]["bad_rays"] == 1.0
    assert not r["moon"]["raman_cheshta"]


def test_five_planets_are_flagged_and_need_cheshta():
    lons = {"sun": 10.0, "moon": 50.0, "mars": 298.0}
    assert "mars" not in K.compute(lons, 24.0, {})               # no Cheshta Bala, no row
    r = K.compute(lons, 24.0, {"mars": 60.0})
    assert r["mars"]["ishta"] == 60.0 and r["mars"]["raman_cheshta"]
    assert K.signal(r["mars"])["flags"] and not K.signal(K.compute(lons, 24.0, {})["sun"])["flags"]


def test_reference_chart():
    import shadbala_context
    import test_reference_chart as T
    ch = T._chart()
    sb = shadbala_context.shadbala_for_chart(ch)["grahas"]
    analysis = {"grahas": {g: [{"name": "vimsopaka"}, {"name": "ishta_kashta", "available": False}] for g in K.GRAHAS}}
    K.apply(analysis, ch, sb)
    got = {g: analysis["grahas"][g][1] for g in K.GRAHAS}
    assert all(s["available"] for s in got.values())
    # the Sun and the Moon to the hundredth, as Parashara's Light prints them for this birth
    assert abs(got["sun"]["value"] - 49.41) < 0.02 and abs(got["moon"]["value"] - 36.17) < 0.02
    for s in got.values():
        row = s["detail"]["ishta_kashta"]
        assert abs(row["ishta"] + row["kashta"] - 60.0) < 0.011
        assert abs(row["good_rays"] + row["bad_rays"] - 8.0) < 0.002


if __name__ == "__main__":
    n = 0
    for name, fn in sorted(globals().items()):
        if name.startswith("test_") and callable(fn):
            fn()
            n += 1
            print("  PASS ", name)
    print(f"\nALL PASS ({n} tests)")
