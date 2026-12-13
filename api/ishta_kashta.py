"""Ishta and Kashta: each planet's good and bad share.

BPHS Vol I ch.28 vv.2-6 (R. Santhanam's translation, printed pp.289-290, read
from the PAGE IMAGES).

  v.2   Exaltation rays: the planet less its debilitation point, over six
        signs taken from twelve, plus one sign. One sign = one ray, so 1 to 7.
  v.3-4 Motion rays, the same way from the Cheshta Kendra. The Sun's Cheshta
        Kendra is the Sun with ayanamsa plus three signs. The Moon's is the
        Moon less the Sun.
  v.5   Good rays = half the sum of the two. Bad rays = 8 less the good rays.
  v.6   Ishta = half of ((exaltation rays - 1) x 10 + (motion rays - 1) x 10).
        Kashta = 60 less Ishta.

For Mars to Saturn the verse says their Cheshta Kendras "have already been
explained" (ch.27 vv.24-25). That rule needs each planet's fast apex, which
the text never tabulates. The site's Shadbala already works it by Raman's
method, so for those five the Cheshta Kendra is three times that Cheshta Bala
and the row carries a flag saying so. The Sun and the Moon need no flag.

No verdict is drawn. v.1 gives the use: "the Dasa effects, good or bad, can
be decided". Rahu and Ketu have no debilitation point and get no row.
"""

from __future__ import annotations

import dignity

GRAHAS = ("sun", "moon", "mars", "mercury", "jupiter", "venus", "saturn")
CITATION = "BPHS Vol I ch.28 vv.2-6"
FLAG_RAMAN = ("The motion part uses the Cheshta Bala shown on this site. Its rule needs each planet's fast apex, "
              "and the book gives no table of it. So this part follows a modern working of that rule.")


def _fold(x: float) -> float:
    x %= 360.0
    return 360.0 - x if x > 180.0 else x


def rays(arc: float) -> float:
    """vv.2-4: an arc of 0-180 degrees as rays, 1 to 7."""
    return arc / 30.0 + 1.0


def ishta(uchcha_rays: float, cheshta_rays: float) -> float:
    """v.6."""
    return ((uchcha_rays - 1.0) * 10.0 + (cheshta_rays - 1.0) * 10.0) / 2.0


def cheshta_kendra_sun(sun_sidereal: float, ayanamsa: float) -> float:
    return _fold(sun_sidereal + ayanamsa + 90.0)


def cheshta_kendra_moon(moon: float, sun: float) -> float:
    return _fold(moon - sun)


def compute(longitudes: dict[str, float], ayanamsa: float, cheshta_bala: dict[str, float | None]) -> dict[str, dict]:
    """graha -> the working. `cheshta_bala`: virupa (0-60) for Mars to Saturn."""
    out = {}
    for g in GRAHAS:
        if g not in longitudes:
            continue
        d = dignity.dignity_of(g, longitudes[g])
        if not d or not d.get("debilitation"):
            continue
        deb = d["debilitation"]["sign"] * 30.0 + d["debilitation"]["degree"]
        u_arc = _fold(longitudes[g] - deb)
        if g == "sun":
            c_arc, flagged = cheshta_kendra_sun(longitudes["sun"], ayanamsa), False
        elif g == "moon":
            c_arc, flagged = cheshta_kendra_moon(longitudes["moon"], longitudes["sun"]), False
        else:
            cb = cheshta_bala.get(g)
            if cb is None:
                continue
            c_arc, flagged = cb * 3.0, True
        ur, cr = rays(u_arc), rays(c_arc)
        good = (ur + cr) / 2.0
        i = ishta(ur, cr)
        out[g] = {"uchcha_rays": round(ur, 3), "cheshta_rays": round(cr, 3),
                  "good_rays": round(good, 3), "bad_rays": round(8.0 - good, 3),
                  "ishta": round(i, 2), "kashta": round(60.0 - i, 2), "raman_cheshta": flagged}
    return out


def signal(row: dict) -> dict:
    """One row of the signal stack (analysis._signal's shape)."""
    return {
        "name": "ishta_kashta", "citation": CITATION, "value": row["ishta"], "scale": "0-60",
        "label": (f"Ishta {row['ishta']:.2f} and Kashta {row['kashta']:.2f}, of 60. "
                  f"Good rays {row['good_rays']:.2f} and bad rays {row['bad_rays']:.2f}, of 8."),
        "available": True, "reason": None,
        "flags": [FLAG_RAMAN] if row["raman_cheshta"] else [],
        "detail": {"ishta_kashta": row},
    }


def apply(analysis: dict, chart, shadbala_grahas: dict | None) -> None:
    """Replace each planet's unavailable Ishta/Kashta row in `analysis.grahas`."""
    stacks = analysis.get("grahas")
    if not isinstance(stacks, dict):
        return
    lons = {g.key: g.longitude for g in chart.grahas if g.key in GRAHAS}
    cb = {g: (row or {}).get("cheshta") for g, row in (shadbala_grahas or {}).items() if isinstance(row, dict)}
    rows = compute(lons, chart.ayanamsa_value, cb)
    for g, row in rows.items():
        stack = stacks.get(g)
        if not isinstance(stack, list):
            continue
        for i, s in enumerate(stack):
            if isinstance(s, dict) and s.get("name") == "ishta_kashta":
                stack[i] = signal(row)
                break
