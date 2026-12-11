"""Bhava Bala: the strength of each of the twelve houses.

BPHS Vol I ch.27 vv.26-31 (R. Santhanam's translation, printed pp.285-286,
read from the PAGE IMAGES). The text builds a house's strength from five
parts and v.29 names their sum "the net strength of that Bhava". Each part is
returned on its own beside the sum, in virupa (60 virupa = 1 rupa).

  1. direction  vv.26-28  The house's middle, less one of the four angles
                          chosen by the SIGN the middle falls in. Over six
                          signs: taken from twelve. Divided by 3.
  2. aspects    vv.28-29  A quarter of each benefic's aspect added, a quarter
                          of each malefic's taken away. For Jupiter and
                          Mercury "add that planet's aspectual strength also".
  3. lord       v.29      "superadd the strength acquired by the lord".
  4. occupants  v.30      Jupiter or Mercury in the house: +1 rupa each.
                          Saturn, Mars or the Sun in it: -1 rupa each.
  5. day/night  v.31      15 virupa to a house in a sign that rises with its
                          head for a day birth, or with its back for a night
                          birth.

What is ours, and said so in the payload:
  * The house middles are the Sripati ones the site already uses (chalit.py).
    The verses name the Nadir and the Meridian, so equal houses cannot serve.
  * A planet "occupies" a house by SIGN, as everywhere else on the site.
    When the Sripati span puts it in another house the row says so.
  * The aspect value is ch.26 vv.6-12 (drishti.drishti_virupa) cast on the
    house's middle. Benefic and malefic are the natural classes (ch.3 v.11);
    the waning Moon counts as a malefic.
  * The lord's strength is the site's Shadbala total, which follows Raman's
    working of Parashara's rules.

What is NOT done:
  * v.31's twilight clause. The verse gives twilight no length, so no house
    gets that addition and the payload says so.
  * A house in Scorpio gets no day/night addition: this edition's ch.4 does
    not say how Scorpio rises.
  * No pass mark and no verdict. The text gives the houses neither.

Rising types: ch.4 vv.6-24 as registered in rasis.py. Taurus is read from the
page image of v.8 (printed p.50): "Taurus rises with its back". This edition
prints Sagittarius as rising with its head (v.17-18, printed p.52); many other
books count it with the back-rising signs.
"""

from __future__ import annotations

import swisseph as swe

import chalit as chalit_mod
import drishti
import upagraha
import vedic

SOURCE = "BPHS Vol I ch.27 vv.26-31 (tr. R. Santhanam), printed pp.285-286"
GRAHAS = ("sun", "moon", "mars", "mercury", "jupiter", "venus", "saturn")
LORD = ("mars", "venus", "mercury", "moon", "sun", "mercury",
        "venus", "mars", "jupiter", "saturn", "saturn", "jupiter")

ARIES, TAURUS, GEMINI, CANCER, LEO, VIRGO, LIBRA, SCORPIO, SAG, CAP, AQU, PISCES = range(12)

# ch.4: how each sign rises. None = this edition does not say.
HEAD, BACK, BOTH = "head", "back", "both"
RISING = {
    ARIES: BACK, TAURUS: BACK, GEMINI: HEAD, CANCER: BACK, LEO: HEAD, VIRGO: HEAD,
    LIBRA: HEAD, SCORPIO: None, SAG: HEAD, CAP: BACK, AQU: HEAD, PISCES: BOTH,
}

OCCUPANT = {"jupiter": 60.0, "mercury": 60.0, "saturn": -60.0, "mars": -60.0, "sun": -60.0}
DAY_NIGHT = 15.0


def deducted_angle(sign: int, degree: float) -> int:
    """Which angle (house 1, 4, 7 or 10) vv.26-27 take away for a house middle
    at `degree` of `sign`."""
    first_half = degree < 15.0
    if sign in (VIRGO, GEMINI, LIBRA, AQU) or (sign == SAG and first_half):
        return 7
    if sign in (ARIES, TAURUS, LEO) or (sign == CAP and first_half) or (sign == SAG and not first_half):
        return 4
    if sign in (CANCER, SCORPIO):
        return 1
    return 10  # Pisces, and the second half of Capricorn


def direction_strength(middle: float, mids: list[float]) -> tuple[float, int]:
    """v.28: (middle - angle), over six signs taken from twelve, divided by 3."""
    angle = deducted_angle(int(middle // 30.0) % 12, middle % 30.0)
    d = (middle - mids[angle - 1]) % 360.0
    if d > 180.0:
        d = 360.0 - d
    return d / 3.0, angle


def natures(positions: dict[str, float]) -> dict[str, str]:
    """Natural benefic / malefic (ch.3 v.11). Mercury is returned as 'named':
    v.28-29 adds its aspect by name."""
    waxing = ((positions["moon"] - positions["sun"]) % 360.0) < 180.0
    return {"sun": "malefic", "mars": "malefic", "saturn": "malefic",
            "jupiter": "benefic", "venus": "benefic",
            "moon": "benefic" if waxing else "malefic", "mercury": "named"}


def aspect_strength(middle: float, positions: dict[str, float]) -> tuple[float, list[dict]]:
    """vv.28-29. Returns the signed sum and the working, planet by planet."""
    nat = natures(positions)
    total, rows = 0.0, []
    for g in GRAHAS:
        if g not in positions:
            continue
        v = drishti.drishti_virupa(positions[g], middle, g)
        if v <= 0.0:
            continue
        if g in ("jupiter", "mercury"):
            part = v              # the planet's aspect, whole
        elif nat[g] == "benefic":
            part = v / 4.0
        else:
            part = -v / 4.0
        total += part
        rows.append({"graha": g, "aspect": round(v, 2), "counted": round(part, 2)})
    return total, rows


def compute(mids: list[float], positions: dict[str, float], lord_strength: dict[str, float],
            is_day: bool | None, lagna_rasi: int) -> list[dict]:
    """The twelve houses. `is_day` None = the birth is too close to sunrise or
    sunset to say, and the day/night part is left out."""
    starts = chalit_mod.sandhis(mids)
    inside: dict[int, list[str]] = {}
    moved: dict[int, list[dict]] = {}
    for g in GRAHAS:
        if g not in positions:
            continue
        h = (int(positions[g] // 30.0) - lagna_rasi) % 12 + 1
        inside.setdefault(h, []).append(g)
        ch = chalit_mod.house_of(positions[g], starts)
        if ch != h and g in OCCUPANT:
            moved.setdefault(h, []).append({"graha": g, "chalit_house": ch})
    out = []
    for h in range(1, 13):
        mid = mids[h - 1]
        sign = int(mid // 30.0) % 12
        dig, angle = direction_strength(mid, mids)
        asp, asp_rows = aspect_strength(mid, positions)
        lord = LORD[sign]
        lord_v = lord_strength.get(lord)
        occ = sum(OCCUPANT.get(g, 0.0) for g in inside.get(h, []))
        rising = RISING[sign]
        if is_day is None or rising is None:
            dn = None
        else:
            dn = DAY_NIGHT if (is_day and rising == HEAD) or (not is_day and rising == BACK) else 0.0
        parts = [dig, asp, occ] + ([dn] if dn is not None else [])
        total = None if lord_v is None else lord_v + sum(parts)
        out.append({
            "house": h, "rasi": sign, "degree": round(mid % 30.0, 4), "lord": lord,
            "deducted_angle": angle,
            "direction": round(dig, 2), "aspects": round(asp, 2), "aspect_rows": asp_rows,
            "lord_strength": None if lord_v is None else round(lord_v, 2),
            "occupants": round(occ, 2),
            "occupant_grahas": [g for g in inside.get(h, []) if g in OCCUPANT],
            "occupant_moved": moved.get(h, []),
            "day_night": dn, "rising": rising,
            "total": None if total is None else round(total, 2),
            "rupa": None if total is None else round(total / 60.0, 2),
        })
    return out


def _is_day(jd_ut: float, geopos, extra_flag: int = 0) -> bool:
    sunrise, sunset, _next = upagraha._sun_events(jd_ut, geopos, extra_flag)
    return sunrise <= jd_ut < sunset


def for_chart(chart: "vedic.VedicChart", shadbala_grahas: dict | None) -> dict:
    """The payload block `analysis.bhava_bala`. `shadbala_grahas` is the
    `grahas` table of the Shadbala payload (total_virupa per planet)."""
    vedic._configure_thread()
    mids = list(chart.chalit["madhya"])
    positions = {g.key: g.longitude for g in chart.grahas if g.key in GRAHAS}
    lord_strength = {g: row["total_virupa"] for g, row in (shadbala_grahas or {}).items()
                     if isinstance(row, dict) and "total_virupa" in row}
    geopos = (chart.longitude, chart.latitude, 0.0)
    is_day = _is_day(chart.jd_ut, geopos)
    try:
        if _is_day(chart.jd_ut, geopos, swe.BIT_NO_REFRACTION) != is_day:
            is_day = None
    except Exception:  # noqa: BLE001 - the cross-check must not cost the table
        pass
    houses = compute(mids, positions, lord_strength, is_day, chart.lagna_rasi)
    ranked = sorted((r for r in houses if r["total"] is not None), key=lambda r: -r["total"])
    for i, r in enumerate(ranked):
        r["rank"] = i + 1
    return {
        "source": SOURCE,
        "unit": "virupa",
        "birth": "uncertain" if is_day is None else ("day" if is_day else "night"),
        "houses": houses,
        "not_applied": ["twilight"] + (["scorpio_rising"] if any(r["rasi"] == SCORPIO for r in houses) else []),
    }
