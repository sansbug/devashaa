"""
Deeptadi and Lajjitadi states (lajjitadi.py): BPHS Vol I ch.45 vv.7-29.

Run:  PYTHONUTF8=1 ../.venv/Scripts/python.exe test_lajjitadi.py
"""
import lajjitadi as L


def _states(rows, graha):
    return [s["key"] for r in rows if r["graha"] == graha for s in r["states"]]


def _chart(**signs_deg):
    """graha=(sign, degree) -> longitudes. Unnamed planets are parked apart."""
    base = {"sun": (4, 5), "moon": (1, 20), "mars": (0, 5), "mercury": (5, 20), "jupiter": (8, 5),
            "venus": (6, 5), "saturn": (10, 5), "rahu": (2, 10), "ketu": (8, 10)}
    base.update(signs_deg)
    return {g: s * 30.0 + d for g, (s, d) in base.items()}


def test_deeptadi_by_sign():
    ev = L.evaluate(_chart(), 0)["deeptadi"]
    assert "swastha" in _states(ev, "sun")          # Leo
    assert "swastha" in _states(ev, "mars")         # Aries
    assert "deepta" in _states(ev, "moon")          # Taurus, its exaltation sign
    assert _states(ev, "mercury")[:2] == ["deepta", "swastha"]   # Virgo: exalted and own, both listed
    for row in ev:
        assert set(s["key"] for s in row["states"]) <= set(L.DEEPTADI_ORDER)   # never Kopa or Dukkhita


def test_vikala_needs_a_malefic_in_the_sign():
    ev = L.evaluate(_chart(venus=(10, 9)), 0)["deeptadi"]       # Venus with Saturn in Aquarius
    assert "vikala" in _states(ev, "venus")
    ev = L.evaluate(_chart(), 0)["deeptadi"]
    assert "vikala" not in _states(ev, "venus")
    assert "vikala" in _states(ev, "jupiter")                    # Ketu in its sign


def test_lajjita_only_in_the_fifth():
    lons = _chart(mercury=(4, 9))                                # Mercury with the Sun in Leo
    assert "lajjita" in _states(L.evaluate(lons, 0)["lajjitadi"], "mercury")       # Leo = 5th from Aries
    assert "lajjita" not in _states(L.evaluate(lons, 1)["lajjitadi"], "mercury")   # Leo = 4th from Taurus


def test_garvita_and_trushita():
    ev = L.evaluate(_chart(), 0)["lajjitadi"]
    assert "garvita" in _states(ev, "moon") and "garvita" in _states(ev, "mars")
    # Jupiter in Cancer: Saturn in Aquarius casts no full aspect there; Mars in Aries does (its 4th)
    lons = _chart(jupiter=(3, 5), ketu=(8, 10))
    ev = L.evaluate(lons, 0)["lajjitadi"]
    assert "trushita" in _states(ev, "jupiter")
    # a benefic's full aspect on Cancer removes it: Venus in Capricorn
    lons = _chart(jupiter=(3, 5), venus=(9, 5))
    assert "trushita" not in _states(L.evaluate(lons, 0)["lajjitadi"], "jupiter")


def test_kshobhita_needs_the_sun():
    lons = _chart(venus=(4, 9), saturn=(10, 5))                  # Venus with the Sun; Saturn opposite Leo
    ev = L.evaluate(lons, 0)["lajjitadi"]
    assert "kshobhita" in _states(ev, "venus")
    assert "kshobhita" not in _states(ev, "sun")
    assert "kshobhita" not in _states(L.evaluate(_chart(), 0)["lajjitadi"], "venus")


def test_payload_keeps_the_sensitive_verses_out():
    import test_reference_chart as T
    r = L.for_chart(T._chart())
    lj = r["lajjitadi"]
    assert set(lj["effects"]) <= {"garvita", "mudita", "kshobhita", "kshudita"}
    for w in list(lj["withheld"].values()) + lj["withheld_rules"]:
        assert "text" not in w and w["reason"] in ("child", "conduct", "spouse")
    flat = repr(lj["effects"]) + repr(lj["house_rules"])
    for word in ("loss of child", "destruction of progeny", "wife of the native will die", "association with females"):
        assert word not in flat
    assert lj["caution"]["verses"] == "19-20"
    import prose
    scrubbed = prose.scrub_payload(r)["lajjitadi"]
    assert scrubbed["caution"]["rule"] == lj["caution"]["rule"]          # the quotation survives with references off
    assert scrubbed["text"] == lj["text"] and scrubbed["effects"] == lj["effects"]
    assert all(row["graha"] not in ("rahu", "ketu") for row in lj["rows"] + r["deeptadi"]["rows"])
    # the same states Parashara's Light prints for this birth
    assert _states(lj["rows"], "sun") == ["lajjita", "kshudita", "mudita"]
    assert _states(lj["rows"], "moon") == ["kshudita", "mudita"]
    assert _states(lj["rows"], "mars") == ["garvita"]
    assert _states(lj["rows"], "jupiter") == ["trushita"]
    assert _states(lj["rows"], "venus") == ["kshudita", "mudita"]


if __name__ == "__main__":
    n = 0
    for name, fn in sorted(globals().items()):
        if name.startswith("test_") and callable(fn):
            fn()
            n += 1
            print("  PASS ", name)
    print(f"\nALL PASS ({n} tests)")
