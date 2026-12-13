"""Cancellation of debilitation, planet by planet (the "neecha-bhanga list").

Every condition here is one already registered for the yoga engine: Phaladipika
(V. Subrahmanya Sastri tr., 2nd ed. 1950) Adh.7 vv.26-29, with Sastri's note to
v.26 on the second reading of "the lord of the exaltation sign". This module adds
no rule. It lays the same conditions out for each debilitated planet and says
which hold and which do not, so a reader can check another program's list.

Not here, and why
-----------------
* Adh.7 v.30: not read (the scan's page is a JBIG2 image this toolchain cannot
  decode and the verse's English is missing from the text layer).
* Rahu and Ketu: the registered texts give this site no sign of debilitation for
  the nodes, so they are never listed. Parashara's Light 9 treats Rahu in
  Scorpio and Ketu in Taurus as debilitated and lists cancellations for them
  (traced on the reference chart, 2026-12-13). A different convention.
* Conditions other programs list with no registered verse behind them here: the
  planet in its own sign in the Navamsa, its sign lord in its own or Mul-Trikon
  sign, and a kendra counted from the sign lord. Named in the payload's
  `not_registered` so the page can say they were not checked.
"""
from __future__ import annotations

import yogas as Y

CITATION = "Phaladīpikā (V. Subrahmanya Sastri tr., 2nd ed. 1950), Adh.7 vv.26-29"
NOT_REGISTERED = ("own_navamsa", "lord_own_sign", "kendra_from_lord")


def build(positions: dict, lagna: int, lagna_d9=None) -> dict:
    c = Y._build(positions, lagna, lagna_d9)
    out = []
    for p in (g for g in c.g7 if c.state.get(g) == "debilitated"):
        dl, el, ex = Y._nb_lords(c, p)
        checks = []
        # vv.26 and 29: one of the lords in a kendra from the Lagn or the Moon.
        for cid, g, reading in (("lord_kendra", dl, "text and note"),
                                ("exalt_lord_kendra", el, "text"),
                                ("exalted_there_kendra", ex, "note")):
            if g is None or g not in c.rasi:
                continue
            frm = Y._kendra_lagna_or_moon(c, g)
            checks.append({"id": cid, "verse": "26, 29", "by": g, "reading": reading,
                           "holds": bool(frm), "from": frm,
                           "house": c.house.get(g),
                           "from_moon": Y._house(c.rasi[g], c.rasi["moon"]) if g != "moon" else None})
        # v.27: the two lords in kendras from each other.
        for cid, other, reading in (("lords_mutual", el, "text"), ("lords_mutual_note", ex, "note")):
            if other is None or other == dl or other not in c.rasi:
                continue
            apart = Y._house(c.rasi[other], c.rasi[dl])
            checks.append({"id": cid, "verse": "27", "by": dl, "with": other, "reading": reading,
                           "holds": apart in Y.KENDRA, "apart": apart})
        # v.28: aspected by the lord of its sign.
        asp = bool(Y._aspects_full(c, dl, c.rasi[p]))
        checks.append({"id": "lord_aspect", "verse": "28", "by": dl, "reading": "text",
                       "holds": asp, "outside_6_8_12": c.house[p] not in Y.DUSTHANA})
        out.append({"planet": p, "sign": c.rasi[p], "house": c.house[p],
                    "sign_lord": dl, "exaltation_lord": el, "exalted_there": ex,
                    "checks": checks, "holding": sum(1 for k in checks if k["holds"])})
    return {"citation": CITATION, "planets": out, "not_registered": list(NOT_REGISTERED),
            "nodes_listed": False}
