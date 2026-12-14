"""
The eight Kootas (Aṣṭakūṭa, "36 Guna") of Muhūrta Cintāmaṇi ch.6, from two Moon longitudes.

Every number says where it comes from (`ashtakoota_rules.py` holds the extracts and the faults of
the printed book). The 36-point total is the plain sum of the eight Kootas and is NEVER changed by
an exception: each exception the text states is listed beside it, with its condition and whether
this pair meets it. Nothing here is blended with any other method, and there is no percentage.

Inputs are sidereal Moon longitudes (the chart's `grahas[moon].longitude`). The text's method is
written for a bride and a groom and is not symmetric: Varna, Vashya, Tara, Yoni and Bhakoot are
counted from the bride's side. The roles are kept as the text has them.

OURS, declared in `readings`: "friendship" of two lords is read as each naming the other a friend
in vv.27-28 (or one planet ruling both). The strength the text asks of the Navamsha lords (v.32) is
not assessed, so that way is reported as not determined.
"""
import ashtakoota_rules as R

NAK = 360.0 / 27
PADA = NAK / 4
NAV = 30.0 / 9

KOOTA_MAX = {k: m for k, m, _ in R.KOOTAS}


def _cls(key):
    en, hi = R.CLASS_NAMES[key]
    return {"key": key, "en": en, "hi": hi}


def moon_facts(lon):
    """Sign, Nakshatr, Pada and Navamsha of a sidereal Moon longitude (0-based sign and Nakshatr)."""
    lon = float(lon) % 360.0
    sign = int(lon // 30)
    nak = int(lon // NAK)
    return {
        "longitude": round(lon, 4), "sign": sign, "degree_in_sign": round(lon - sign * 30, 4),
        "nakshatra": nak, "nakshatra_name": R.NAKSHATRA[nak], "pada": int((lon - nak * NAK) // PADA) + 1,
        "navamsa": int(lon // NAV) % 12, "sign_lord": R.SIGN_LORD[sign],
        "navamsa_lord": R.SIGN_LORD[int(lon // NAV) % 12],
    }


def _relation(a, b):
    """How planet a counts planet b in vv.27-28: F, N or E."""
    f = R.FRIENDSHIP[a]
    return "F" if b in f["F"] else "E" if b in f["E"] else "N"


def friends(a, b):
    """OURS: 'friendship' of two lords = one planet, or each names the other a friend (vv.27-28)."""
    return a == b or (_relation(a, b) == "F" and _relation(b, a) == "F")


def _vashya_class(m):
    if m["sign"] in R.VASHYA_HALVES:
        first, second = R.VASHYA_HALVES[m["sign"]]
        return first if m["degree_in_sign"] < 15 else second
    return R.VASHYA_OF_SIGN[m["sign"]]


def _v23_vashya(bride, groom):
    """v.23 as translated: is the bride's sign Vashya to the groom's? (and is it his food?)"""
    gs, bs = groom["sign"], bride["sign"]
    g_nara = gs in R.V23_NARA or (gs == 8 and groom["degree_in_sign"] >= 15)
    if gs == 4:
        return bs != 7, False
    if g_nara:
        return bs != 4, bs in R.V23_WATERY
    return False, False


def _tara_ok(count):
    r = count % 9 or 9
    return r not in (3, 5, 7), r


def _flag(en, hi, page=None):
    return {"en": en, "hi": hi, "page": page}


def _src(kind, page, verses):
    return {"kind": kind, "page": page, "verses": [R.VERSES[v]["citation"] for v in verses]}


def kootas(bride, groom):
    """The eight Kootas for two moon_facts() dicts, in the text's order."""
    out = {}
    b, g = bride, groom

    # 1. Varna (v.22; points: speculum p.158, note p.157)
    bv, gv = R.VARNA_OF_SIGN[b["sign"]], R.VARNA_OF_SIGN[g["sign"]]
    pts = 1 if R.VARNA_RANK[gv] >= R.VARNA_RANK[bv] else 0
    out["varna"] = {"points": pts, "bride": _cls(bv), "groom": _cls(gv), "defect": pts == 0,
                    "source": _src("speculum", 158, (22,)), "note": R.NOTES["varna"], "flags": []}

    # 2. Vashya (v.23; points: the five-class speculum p.161, "another book")
    bc, gc = _vashya_class(b), _vashya_class(g)
    pts = R.VASHYA_POINTS[R.VASHYA_ORDER.index(bc)][R.VASHYA_ORDER.index(gc)]
    flags = []
    if any(m["sign"] == 9 and m["degree_in_sign"] >= 15 for m in (b, g)):
        flags.append(_flag("The book prints the first half of Capricorn as watery too. The second half is taken as watery here.",
                           "ग्रंथ मकर के पहले आधे को जलचर भी छापता है। यहाँ दूसरा आधा जलचर लिया गया है।", 160))
    if any(m["sign"] == 8 for m in (b, g)):
        flags.append(_flag("The verse's translation makes the latter half of Sagittarius human. The point table makes the first half human. The table is used for the points.",
                           "श्लोक का अनुवाद धनु के उत्तर आधे को नर कहता है। गुण सारणी पहले आधे को नर कहती है। गुण सारणी से गिने गए हैं।", 159))
    out["vashya"] = {"points": pts, "bride": _cls(bc), "groom": _cls(gc), "defect": pts < 1,
                     "source": _src("speculum", 161, (23,)), "note": R.NOTES["vashya"], "flags": flags}

    # 3. Tara (v.24; points: note and speculum p.162)
    c1 = (g["nakshatra"] - b["nakshatra"]) % 27 + 1
    c2 = (b["nakshatra"] - g["nakshatra"]) % 27 + 1
    ok1, r1 = _tara_ok(c1)
    ok2, r2 = _tara_ok(c2)
    pts = {2: 3, 1: 1.5, 0: 0}[int(ok1) + int(ok2)]
    out["tara"] = {"points": pts, "defect": pts == 0,
                   "counts": [{"from": "bride", "count": c1, "remainder": r1, "auspicious": ok1},
                              {"from": "groom", "count": c2, "remainder": r2, "auspicious": ok2}],
                   "source": _src("note", 162, (24,)), "note": R.NOTES["tara"], "flags": []}

    # 4. Yoni (vv.25-26; points: speculum p.165, note p.164)
    by, gy = R.YONI_OF_NAK[b["nakshatra"]], R.YONI_OF_NAK[g["nakshatra"]]
    i, j = R.YONI_ORDER.index(by), R.YONI_ORDER.index(gy)
    printed, mirror = R.YONI_PRINTED[i][j], R.YONI_PRINTED[j][i]
    great = (by, gy) in R.MAHAVAIRA or (gy, by) in R.MAHAVAIRA
    flags = []
    if great:
        pts = 0
        if printed not in (0, None):
            flags.append(_flag(f"The table prints {printed} here. The verse makes this pair great enemies, and the note scores that 0.",
                               f"सारणी यहाँ {printed} छापती है। श्लोक इस जोड़ी को महावैरी बताता है, और टिप्पणी उसे 0 देती है।", 165))
    elif printed is None:
        pts = mirror
        flags.append(_flag("This cell is missing from the printed table. The cell with bride and groom swapped is used.",
                           "छपी सारणी में यह खाना नहीं है। वधू और वर की अदला-बदली वाला खाना लिया गया है।", 165))
    else:
        pts = printed
        if mirror is not None and mirror != printed:
            flags.append(_flag(f"The table prints {printed} for this pair and {mirror} with bride and groom swapped. The printed cell is used.",
                               f"सारणी इस जोड़ी के लिए {printed} और वधू वर बदलने पर {mirror} छापती है। छपा खाना लिया गया है।", 165))
    out["yoni"] = {"points": pts, "bride": _cls(by), "groom": _cls(gy), "great_enemies": great,
                   "defect": pts <= 1, "source": _src("speculum", 165, (25, 26)), "note": R.NOTES["yoni"],
                   "flags": flags}

    # 5. Graha-maitri (vv.27-28; points: speculum p.167; the note p.168 differs)
    bl, gl = b["sign_lord"], g["sign_lord"]
    rb, rg = _relation(bl, gl), _relation(gl, bl)
    pts = R.MAITRI_PRINTED[R.SEVEN.index(bl)][R.SEVEN.index(gl)]
    note_pts = 5 if bl == gl else R.MAITRI_NOTE_SCALE[tuple(sorted((rb, rg)))]
    flags = []
    if note_pts != pts:
        flags.append(_flag(f"The translator's note would give {note_pts} here. His table gives {pts}, which is used.",
                           f"अनुवादक की टिप्पणी से यहाँ {note_pts} होते। उनकी सारणी {pts} देती है, वही लिया गया है।", 168))
    out["maitri"] = {"points": pts, "bride": {"lord": bl, "counts_other": rb if bl != gl else "same"},
                     "groom": {"lord": gl, "counts_other": rg if bl != gl else "same"},
                     "defect": "E" in (rb, rg) and bl != gl, "note_points": note_pts,
                     "source": _src("speculum", 167, (27, 28)), "note": R.NOTES["maitri"], "flags": flags}

    # 6. Gana (vv.29-30; points: speculum p.169)
    bg, gg = R.GANA_OF_NAK[b["nakshatra"]], R.GANA_OF_NAK[g["nakshatra"]]
    pts = R.GANA_POINTS[R.GANA_ORDER.index(bg)][R.GANA_ORDER.index(gg)]
    out["gana"] = {"points": pts, "bride": _cls(bg), "groom": _cls(gg),
                   "defect": "rakshasa" in (bg, gg) and bg != gg,
                   "source": _src("speculum", 169, (29, 30)), "note": R.NOTES["gana"], "flags": []}

    # 7. Bhakoot (v.31; points: note p.170, speculum p.171)
    d = (g["sign"] - b["sign"]) % 12 + 1
    pair = tuple(sorted((d, (b["sign"] - g["sign"]) % 12 + 1)))
    kind = {(2, 12): "2-12", (5, 9): "5-9", (6, 8): "6-8"}.get(pair)
    pts = 0 if kind else 7
    out["bhakoot"] = {"points": pts, "distance": d, "pair": list(pair), "bad": kind, "defect": bool(kind),
                      "source": _src("note", 170, (31,)), "note": R.NOTES["bhakoot"], "flags": []}

    # 8. Nadi (v.34; points: note and speculum p.174)
    bn, gn = R.NADI_OF_NAK[b["nakshatra"]], R.NADI_OF_NAK[g["nakshatra"]]
    pts = 0 if bn == gn else 8
    out["nadi"] = {"points": pts, "bride": _cls(bn), "groom": _cls(gn), "defect": bn == gn,
                   "both_madhya": bn == gn == "madhya",
                   "source": _src("speculum", 174, (34,)), "note": R.NOTES["nadi"], "flags": []}

    for k, m, verses in R.KOOTAS:
        out[k].update({"key": k, "max": m, "name": R.NAMES[k],
                       "verses": [R.VERSES[v] for v in verses]})
    return out


def _x(key, applies_to, cite, page, kind, en, hi, status, why_en, why_hi):
    return {"key": key, "applies_to": applies_to, "citation": cite, "page": page, "kind": kind,
            "condition": {"en": en, "hi": hi}, "status": status, "why": {"en": why_en, "hi": why_hi}}


def exceptions(bride, groom, K):
    """Every exception the text (or its translator) states for a defect this pair has."""
    b, g = bride, groom
    out = []
    bl, gl = b["sign_lord"], g["sign_lord"]
    nbl, ngl = b["navamsa_lord"], g["navamsa_lord"]
    lords_friends, nav_friends = friends(bl, gl), friends(nbl, ngl)
    nadi_clean = not K["nadi"]["defect"]
    st = lambda ok: "met" if ok else "not_met"  # noqa: E731
    yes_no = lambda ok, en, hi: (("Yes. " if ok else "No. ") + en, ("हाँ। " if ok else "नहीं। ") + hi)  # noqa: E731
    nadi_en = " The Nadi is clean." if nadi_clean else " The Nadi is not clean."
    nadi_hi = " नाड़ी शुद्ध है।" if nadi_clean else " नाड़ी शुद्ध नहीं है।"

    if K["varna"]["defect"]:
        ok = R.VARNA_RANK[R.VARNA_OF_PLANET[gl]] > R.VARNA_RANK[R.VARNA_OF_PLANET[bl]]
        w = yes_no(ok, f"The groom's sign lord is {R.CLASS_NAMES[R.VARNA_OF_PLANET[gl]][0]} and the bride's is {R.CLASS_NAMES[R.VARNA_OF_PLANET[bl]][0]}.",
                   f"वर की राशि का स्वामी {R.CLASS_NAMES[R.VARNA_OF_PLANET[gl]][1]} है और वधू का {R.CLASS_NAMES[R.VARNA_OF_PLANET[bl]][1]}।")
        out.append(_x("varna_lords", "varna", f"{R.MC} 6.22, translator's note", 158, "note",
                      R.NOTES["varna_lords"]["en"], R.NOTES["varna_lords"]["hi"], st(ok), *w))

    if K["bhakoot"]["defect"]:
        c = f"{R.MC} 6.32"
        w = yes_no(bl == gl and nadi_clean, "One planet rules both Moon signs." if bl == gl else "Two planets rule the Moon signs.",
                   "दोनों चंद्र राशियों का स्वामी एक ग्रह है।" if bl == gl else "चंद्र राशियों के स्वामी दो ग्रह हैं।")
        out.append(_x("bhakoot_one_lord", "bhakoot", c, 171, "verse",
                      "One planet rules both Moon signs, and the Nadi is clean.",
                      "दोनों चंद्र राशियों का स्वामी एक ग्रह हो, और नाड़ी शुद्ध हो।",
                      st(bl == gl and nadi_clean), w[0] + nadi_en, w[1] + nadi_hi))
        ok = lords_friends and bl != gl and nadi_clean
        out.append(_x("bhakoot_lords_friends", "bhakoot", c, 171, "verse",
                      "The two sign lords are friends, and the Nadi is clean.",
                      "दोनों राशि स्वामी मित्र हों, और नाड़ी शुद्ध हो।", st(ok),
                      ("The lords are friends." if lords_friends else "The lords are not friends.") + nadi_en,
                      ("स्वामी मित्र हैं।" if lords_friends else "स्वामी मित्र नहीं हैं।") + nadi_hi))
        if nav_friends and nadi_clean:
            s, we, wh = "undetermined", "The Navamsha lords are friends and the Nadi is clean. The text also asks that they be strong, which is not assessed here.", "नवांश स्वामी मित्र हैं और नाड़ी शुद्ध है। ग्रंथ उनका बली होना भी माँगता है, जो यहाँ नहीं आँका गया।"
        else:
            s = "not_met"
            we = ("The Navamsha lords are friends." if nav_friends else "The Navamsha lords are not friends.") + nadi_en
            wh = ("नवांश स्वामी मित्र हैं।" if nav_friends else "नवांश स्वामी मित्र नहीं हैं।") + nadi_hi
        out.append(_x("bhakoot_navamsa_lords", "bhakoot", c, 172, "verse",
                      "The lords of the two Moons' Navamshas are strong friends, and the Nadi is clean.",
                      "दोनों चंद्र के नवांश स्वामी बली मित्र हों, और नाड़ी शुद्ध हो।", s, we, wh))
        tara_good = all(x["auspicious"] for x in K["tara"]["counts"])
        out.append(_x("bhakoot_tara", "bhakoot", c, 172, "verse",
                      "The Tara is good both ways, and the Nadi is clean.",
                      "तारा दोनों ओर से शुभ हो, और नाड़ी शुद्ध हो।", st(tara_good and nadi_clean),
                      ("The Tara is good both ways." if tara_good else "The Tara is not good both ways.") + nadi_en,
                      ("तारा दोनों ओर से शुभ है।" if tara_good else "तारा दोनों ओर से शुभ नहीं है।") + nadi_hi))
        vas, _food = _v23_vashya(b, g)
        out.append(_x("bhakoot_vashya", "bhakoot", c, 172, "verse",
                      "The bride's sign is Vashya to the groom's sign by verse 23, and the Nadi is clean.",
                      "श्लोक 23 से वधू की राशि वर की राशि की वश्य हो, और नाड़ी शुद्ध हो।", st(vas and nadi_clean),
                      ("The bride's sign is Vashya to the groom's." if vas else "The bride's sign is not Vashya to the groom's.") + nadi_en,
                      ("वधू की राशि वर की राशि की वश्य है।" if vas else "वधू की राशि वर की राशि की वश्य नहीं है।") + nadi_hi))
        out.append(_x("bhakoot_maitri", "bhakoot", f"{R.MC} 6.33", 173, "verse",
                      "Friendship of the two sign lords removes a bad Bhakoot.",
                      "दोनों राशि स्वामियों की मैत्री दुष्ट भकूट दूर करती है।", st(lords_friends),
                      "The lords are friends." if lords_friends else "The lords are not friends.",
                      "स्वामी मित्र हैं।" if lords_friends else "स्वामी मित्र नहीं हैं।"))

    if K["maitri"]["defect"]:
        good_bh = not K["bhakoot"]["defect"]
        out.append(_x("maitri_bhakoot", "maitri", f"{R.MC} 6.33", 173, "verse",
                      "A good Bhakoot removes the defect of enmity between the sign lords.",
                      "शुभ भकूट राशि स्वामियों की शत्रुता का दोष दूर करता है।", st(good_bh),
                      "The Bhakoot is good." if good_bh else "The Bhakoot is bad.",
                      "भकूट शुभ है।" if good_bh else "भकूट दुष्ट है।"))
        out.append(_x("maitri_navamsa", "maitri", f"{R.MC} 6.27-28, translator's note", 167, "note",
                      R.NOTES["maitri_navamsa"]["en"], R.NOTES["maitri_navamsa"]["hi"], st(nav_friends),
                      "The Navamsha lords are friends." if nav_friends else "The Navamsha lords are not friends.",
                      "नवांश स्वामी मित्र हैं।" if nav_friends else "नवांश स्वामी मित्र नहीं हैं।"))

    same_sign, same_nak = b["sign"] == g["sign"], b["nakshatra"] == g["nakshatra"]
    v37 = [
        ("one_sign_two_nak", "One Moon sign and two different Nakshatrs.", "चंद्र राशि एक और नक्षत्र दो अलग।",
         same_sign and not same_nak),
        ("one_nak_two_signs", "One Nakshatr and two different Moon signs.", "नक्षत्र एक और चंद्र राशियाँ दो अलग।",
         same_nak and not same_sign),
        ("one_nak_two_padas", "One Nakshatr in two different Padas.", "एक नक्षत्र, पर दो अलग चरण।",
         same_nak and b["pada"] != g["pada"]),
    ]
    if K["gana"]["defect"]:
        ok = lords_friends or nav_friends
        out.append(_x("gana_lords", "gana", f"{R.MC} 6.33", 173, "verse",
                      "Friendship of the sign lords, or of the Navamsha lords, removes the Gana defect.",
                      "राशि स्वामियों की, या नवांश स्वामियों की मैत्री गण दोष दूर करती है।", st(ok),
                      ("The sign lords are friends." if lords_friends else "The sign lords are not friends.")
                      + (" The Navamsha lords are friends." if nav_friends else " The Navamsha lords are not friends."),
                      ("राशि स्वामी मित्र हैं।" if lords_friends else "राशि स्वामी मित्र नहीं हैं।")
                      + (" नवांश स्वामी मित्र हैं।" if nav_friends else " नवांश स्वामी मित्र नहीं हैं।")))
    for target in ("nadi", "gana"):
        if not K[target]["defect"]:
            continue
        for key, en, hi, ok in v37[:2] if target == "gana" else v37:
            out.append(_x(f"{target}_{key}", target, f"{R.MC} 6.37", 176, "verse", en, hi, st(ok),
                          "Yes. This pair has it." if ok else "No. This pair does not.",
                          "हाँ। इस जोड़ी में यह है।" if ok else "नहीं। इस जोड़ी में यह नहीं है।"))
    return out


def band(total, bad_bhakoot):
    """The translator's quotation of Jyotirnibandha (p.157). The printed bands share their end points."""
    if bad_bhakoot:
        key = "not_suitable" if total < 21 else "middling" if total < 26 else "excellent" if total <= 30 else "most_excellent"
        note = R.NOTES["bands_bad_bhakoot"]
    else:
        key = "not_suitable" if total < 17 else "middling" if total < 21 else "excellent" if total <= 31 else "most_excellent"
        note = R.NOTES["bands"]
    return {"key": key, "note": note, "page": 157}


def match(bride_moon, groom_moon):
    """The whole Ashtakoota result for two sidereal Moon longitudes."""
    b, g = moon_facts(bride_moon), moon_facts(groom_moon)
    K = kootas(b, g)
    total = sum(K[k]["points"] for k, _, _ in R.KOOTAS)
    return {
        "method": "ashtakoota", "source": R.SOURCE,
        "bride": b, "groom": g,
        "kootas": [K[k] for k, _, _ in R.KOOTAS],
        "total": total, "max": 36,
        "band": band(total, K["bhakoot"]["defect"]),
        "exceptions": exceptions(b, g, K),
        "verses": {"21": R.VERSES[21], "32": R.VERSES[32], "33": R.VERSES[33], "37": R.VERSES[37]},
        "points_note": R.NOTES["points"],
        "silent": R.SILENT,
        "readings": {
            "en": "Ours: two lords count as friends when each names the other a friend in verses 27 and 28, or when one planet rules both.",
            "hi": "हमारा अर्थ: दो स्वामी मित्र तब माने गए जब श्लोक 27 और 28 में दोनों एक दूसरे को मित्र कहें, या एक ही ग्रह दोनों का स्वामी हो।",
        },
    }


def _moon_brief(m):
    return {"sign": m["sign"], "nakshatra_name": m["nakshatra_name"], "pada": m["pada"]}


def rank(seeker_moon, seeker_role, candidates, n=3):
    """The best `n` partners for one person among listed kundlis, by ONE method: the plain 36-Guna total.

    Owner, 2026-12-14 ("best matches" from either side): rank by the 36-Guna total alone; a tie goes to the
    higher Nadi points, then the higher Bhakoot points (the two Kootas with the most points). Mangal dosh and
    the exceptions are shown beside a match, never folded into its place. `seeker_role` is "bride" or
    "groom": the text's roles are kept, so a seeker who is the bride is counted with each candidate as the
    groom, and the other way round. `candidates` = [{"id": str, "moon": float}]. Returns the top `n`, each with
    its Koota points, the defects, the band and the exceptions' status, plus how many were scored.
    """
    if seeker_role not in ("bride", "groom"):
        raise ValueError("seeker_role must be bride or groom")
    scored = []
    for c in candidates:
        bm, gm = (seeker_moon, c["moon"]) if seeker_role == "bride" else (c["moon"], seeker_moon)
        b, g = moon_facts(bm), moon_facts(gm)
        K = kootas(b, g)
        total = sum(K[k]["points"] for k, _, _ in R.KOOTAS)
        scored.append({
            "id": c["id"], "total": total, "max": 36,
            "kootas": {k: K[k]["points"] for k, _, _ in R.KOOTAS},
            "defects": [k for k, _, _ in R.KOOTAS if K[k]["defect"]],
            "band": band(total, K["bhakoot"]["defect"])["key"],
            "exceptions": [{"key": e["key"], "applies_to": e["applies_to"], "status": e["status"]} for e in exceptions(b, g, K)],
            "moon": _moon_brief(g if seeker_role == "bride" else b),
        })
    scored.sort(key=lambda s: (-s["total"], -s["kootas"]["nadi"], -s["kootas"]["bhakoot"], s["id"]))
    return {"method": "ashtakoota", "rank_by": "total", "tie_break": ["nadi", "bhakoot"],
            "considered": len(scored), "top": scored[:max(1, min(int(n), 50))]}
