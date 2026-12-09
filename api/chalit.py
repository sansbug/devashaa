"""Bhāva Chalit by the Śrīpati method (owner's choice, 2026-12-08: "Sripati (standard)").

The chart itself stays whole-sign (rāśi = bhāva). Chalit is a SECOND reading of the houses that asks
where each planet's house RESULTS fall when the houses are measured from the degrees of the Lagn and
the midheaven, not from sign boundaries.

Method (Śrīpati Paddhati; the method Jagannatha Hora and most Indian software call "Sripati"):
  1. The middles (bhāva-madhya) of the 1st, 4th, 7th and 10th houses are the Lagn, the IC, the
     descendant and the midheaven (MC), all sidereal.
  2. Each quadrant between two of them is cut into three equal parts: those are the middles of the
     two houses in between (this is Porphyry's division, taken as MIDDLES, not as starts).
  3. A house begins (bhāva-sandhi) half-way between its middle and the previous house's middle.
  4. A planet belongs to the house whose span [sandhi of h, sandhi of h+1) holds its longitude.

Swiss Ephemeris's own house system b"S" is this same rule; `test_chalit.py` checks the two agree.
This module adds no reading: it says which house, and the reading layers decide what to say.
"""
from __future__ import annotations


def _n(x: float) -> float:
    return x % 360.0


def _arc(a: float, b: float) -> float:
    """Forward arc from a to b, in [0, 360)."""
    return (b - a) % 360.0


def madhyas(asc: float, mc: float) -> list[float]:
    """The 12 house middles (index 0 = the 1st house), sidereal degrees."""
    ic, dsc = _n(mc + 180.0), _n(asc + 180.0)
    anchors = [(0, asc, ic), (3, ic, dsc), (6, dsc, mc), (9, mc, asc)]
    out = [0.0] * 12
    for i, a, b in anchors:
        step = _arc(a, b) / 3.0
        out[i], out[i + 1], out[i + 2] = _n(a), _n(a + step), _n(a + 2 * step)
    return out


def sandhis(mid: list[float]) -> list[float]:
    """Where each house BEGINS: half-way from the previous house's middle to its own."""
    return [_n(mid[i - 1] + _arc(mid[i - 1], mid[i]) / 2.0) for i in range(12)]


def house_of(lon: float, start: list[float]) -> int:
    """1-based Chalit house of a longitude, given the 12 house starts."""
    for i in range(12):
        if _arc(start[i], lon) < _arc(start[i], start[(i + 1) % 12]):
            return i + 1
    return 12  # unreachable unless the spans are degenerate


def chalit(asc: float, mc: float, grahas: list[tuple[str, float, int]]) -> dict:
    """grahas: [(key, sidereal longitude, whole-sign house)]. Returns the payload's `chalit` block."""
    mid = madhyas(asc, mc)
    start = sandhis(mid)
    houses = {k: house_of(lon, start) for k, lon, _ in grahas}
    shifts = [{"graha": k, "rasi_house": h, "chalit_house": houses[k]} for k, _, h in grahas if houses[k] != h]
    return {
        "system": "Śrīpati",
        "mc": _n(mc),
        "madhya": [round(x, 4) for x in mid],
        "sandhi": [round(x, 4) for x in start],
        "houses": houses,
        "shifts": shifts,
    }
