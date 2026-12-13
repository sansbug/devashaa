"""
Checks added by the 2026-12-13 audit against Parashara's Light.

Run:  PYTHONUTF8=1 ../.venv/Scripts/python.exe test_audit_fixes.py
"""
import shadbala
import vargas


def test_cheshta_middle_is_taken_across_zero_aries():
    # mean 350, true 10: the middle is 0, not 180. Fast apex 20 gives kendra 20.
    out = shadbala.cheshta_bala({"mars": 10.0}, {"mars": 350.0}, {"mars": 20.0})
    assert abs(out["mars"] - 20.0 / 3.0) < 1e-9
    # the same three points turned by 90 degrees give the same strength
    turned = shadbala.cheshta_bala({"mars": 100.0}, {"mars": 80.0}, {"mars": 110.0})
    assert abs(turned["mars"] - out["mars"]) < 1e-9


def test_cheshta_still_reproduces_the_worked_example():
    import test_shadbala as T
    out = shadbala.cheshta_bala(T.CHESHTA_TRUE, T.CHESHTA_MEAN, T.CHESHTA_SIGHROCHA)
    for g, want in T.EXPECT_CHESHTA.items():
        assert abs(out[g] - want) < 0.01, g


def test_edge_sensitivity():
    # 9 deg 59 min 59.9 sec of Mithun: a hair below the 10-degree edge
    lon = 60.0 + 10.0 - 0.1 / 3600.0
    e = vargas.edge_sensitivity(lon)
    assert e and e["direction"] == 1 and {"D3", "D9", "D12"} <= set(e["changed"])
    assert "D1" not in e["changed"] and "D2" not in e["changed"]
    # the middle of a division of every chart used: nothing changes
    assert vargas.edge_sensitivity(60.0 + 10.0 + 0.2, ["D1", "D2", "D3", "D9", "D12", "D30"]) is None
    # just past a sign edge, the sign itself is in doubt
    e2 = vargas.edge_sensitivity(90.0 + 0.001)
    assert e2 and e2["direction"] == -1 and "D1" in e2["changed"]


def test_edge_note_on_the_reference_chart():
    import analysis
    import prose
    import app as A
    import test_reference_chart as T
    b = T.BIRTH
    req = {"date": b["local_dt"].strftime("%Y-%m-%d"), "time": b["local_dt"].strftime("%H:%M"),
           "latitude": b["latitude"], "longitude": b["longitude"],
           "timezone": b.get("timezone") or b.get("tz") or "Asia/Kolkata"}
    d = A.app.test_client().post("/api/chart", json=req).get_json()
    assert prose.scrub(analysis.EDGE_FLAG) == analysis.EDGE_FLAG
    sun = [x for x in d["analysis"]["grahas"]["sun"] if x["name"] == "vimsopaka"][0]
    assert analysis.EDGE_FLAG in sun["flags"] and "D9" in sun["detail"]["edge"]["changed"]
    # across the edge the four sums are the ones Parashara's Light prints: 12 13 12 11
    got = [round(r["points_across"]) for r in sun["detail"]["schemes"]]
    assert got == [12, 13, 12, 11], got
    moon = [x for x in d["analysis"]["grahas"]["moon"] if x["name"] == "vimsopaka"][0]
    assert analysis.EDGE_FLAG not in moon["flags"] and "edge" not in moon["detail"]


if __name__ == "__main__":
    n = 0
    for name, fn in sorted(globals().items()):
        if name.startswith("test_") and callable(fn):
            fn()
            n += 1
            print("  PASS ", name)
    print(f"\nALL PASS ({n} tests)")
