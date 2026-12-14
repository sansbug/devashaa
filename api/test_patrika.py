"""patrika.py: the Vikram year and the Sun's sidereal place at a Dasha start."""
import patrika as P


def test_mark_reference():
    m = P.mark("1990-02-09 02:54", "Asia/Kolkata")
    assert m["vikram"] == 2046 and m["saka"] == 1911      # Magh: before Chaitra
    assert m["sun"]["sign"] == 9 and m["sun"]["degree"] == 26   # Makar, 26°


def test_year_turns_at_chaitra():
    assert P.mark("1990-03-01 12:00", "Asia/Kolkata")["vikram"] == 2046
    assert P.mark("1990-05-01 12:00", "Asia/Kolkata")["vikram"] == 2047


def test_dms_in_range():
    for t in ("2000-01-01 00:00", "2030-07-15 18:30", "1975-11-20 05:10"):
        s = P.mark(t, "Asia/Kolkata")["sun"]
        assert 0 <= s["sign"] < 12 and 0 <= s["degree"] < 30 and 0 <= s["minute"] < 60 and 0 <= s["second"] < 60


if __name__ == "__main__":
    for n, f in list(globals().items()):
        if n.startswith("test_"):
            f()
    print("ok")
