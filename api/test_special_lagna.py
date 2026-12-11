"""
Special Lagns (special_lagna.py): BPHS Vol I ch.5 vv.1-9.

Run:  PYTHONUTF8=1 ../.venv/Scripts/python.exe test_special_lagna.py
"""
import special_lagna as L


def test_book_example():
    # pp.62-64: birth at 12gh 30vi, the Sun at sunrise 4s 12° = 132°
    r = L.longitudes(132.0, 12.5)
    assert abs(r["bhava"] - 207.0) < 1e-9      # Libra 27°
    assert abs(r["hora"] - 282.0) < 1e-9       # Capricorn 12°
    assert abs(r["ghati"] - 147.0) < 1e-9      # 507° less 360° = Leo 27°


def test_rates_follow_the_verses():
    z = L.longitudes(0.0, 5.0)
    assert z["bhava"] == 30.0                   # one sign in 5 ghatis
    assert L.longitudes(0.0, 2.5)["hora"] == 30.0
    assert L.longitudes(0.0, 1.0)["ghati"] == 30.0
    assert L.longitudes(350.0, 0.0) == {"bhava": 350.0, "hora": 350.0, "ghati": 350.0}   # at sunrise: the Sun


def test_reference_chart():
    import test_reference_chart as T
    r = L.for_chart(T._chart())
    p = {x["key"]: x for x in r["points"]}
    # same signs as Parashara's Light prints for this birth (it uses the unrefracted sunrise)
    for k, (rasi, deg, tol) in {"bhava": (10, 26.53, 1.0), "hora": (7, 13.75, 2.0), "ghati": (9, 5.39, 4.0)}.items():
        assert p[k]["rasi"] == rasi and abs(p[k]["degree"] - deg) < tol and not p[k]["uncertain"], (k, p[k])
    h = r["houses"]
    assert set(h) == set(L.GRAHAS)
    for g in h:
        assert set(h[g]) == {"lagna", "bhava", "hora", "ghati"}
        assert all(1 <= v <= 12 for v in h[g].values())
    assert "varnada" not in str(r).lower() and "sunrise" not in str(r["points"])


def test_chart_route_carries_it():
    import app as A
    cl = A.app.test_client()
    d = cl.post("/api/chart", json={"date": "1990-01-15", "time": "06:10", "latitude": 28.6139,
                                    "longitude": 77.209, "timezone": "Asia/Kolkata"}).get_json()
    sl = d["analysis"]["special_lagnas"]
    assert [x["key"] for x in sl["points"]] == ["bhava", "hora", "ghati"]
    assert sl["use"]["citation"].startswith("BPHS")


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
