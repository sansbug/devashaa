"""Flask API — BPHS/Jyotiṣa chart service.

Sidereal (Lahiri), whole-sign bhāvas, nine grahas. See docs/bphs-rules.md.
"""

from __future__ import annotations

import os
from datetime import datetime
from zoneinfo import ZoneInfo

from flask import Flask, jsonify, request
from flask_cors import CORS

import swisseph as swe

from vedic import (
    compute_chart, ephemeris_status,
    RASIS, RASIS_IAST, RASIS_EN, RASI_LORDS, RASI_LORDS_IAST, RASI_LORDS_EN,
    NAKSHATRAS,
)
from vargas import VARGAS
from vimshottari import (DEFAULT_YEAR_DAYS, YEAR_DAYS_SAVANA, YEAR_DAYS_JULIAN,
                         running_lords)
from dashas import (
    SYSTEMS, build_dasha_system, validated_systems, ASHTOTTARI, build_ashtottari,
)
from dignity import dignity_of, sign_landmarks, nakshatra_gandanta
from analysis import analyse
from dasha_effects import verdicts_for_chart, frames_for_chart
import antardasa
import charadasha
import varshaphal
import muhurta as muhurta_mod
import prose
import gochara
import sadesati
import motion as motion_mod
import nakshatra_attrs
import nakshatra_techniques
import navamsa
import navamsa_patel
import matrix
import explain as explain_engine
import panchang
import panchang_masa
import panchang_score
import festivals as festivals_mod
import rao_pointers
import shadbala_context
import upagraha
import birth_particulars
import patrika
import ashtakoota
import kalatra
import shayanadi
import special_lagna
import bhava_bala
import lajjitadi
import ashtaka_shodhana
import kalachakra
import chara_parashara
import drig_dasha
import ishta_kashta
import study as study_mod
from rasis import all_rasis, rasi
from geocode import search, timezone_at, database_status

app = Flask(__name__)
# In production set ALLOWED_ORIGINS to your site, e.g.
# "https://devashaa.com,https://www.devashaa.com". Defaults to * for local dev.
_origins = os.environ.get("ALLOWED_ORIGINS", "*")
CORS(app, origins="*" if _origins == "*" else [o.strip() for o in _origins.split(",")])


@app.after_request
def _plain_prose(resp):
    """References off by default: the sentences go out without the book's
    name as their subject (prose.py). X-Refs: 1 — the switch on /references —
    returns them as written. The reference fields themselves are never
    touched either way."""
    if request.headers.get("X-Refs") == "1" or resp.mimetype != "application/json":
        return resp
    if request.path.startswith("/api/study"):   # the owner's study view: always with references
        return resp
    try:
        raw = resp.get_data(as_text=True)
        if not prose._ANY.search(raw):
            return resp
        import json as _json
        resp.set_data(_json.dumps(prose.scrub_payload(_json.loads(raw)), ensure_ascii=False))
    except Exception:  # noqa: BLE001 — never let the scrub break a response
        pass
    return resp

# The loaded .se1 files (sepl_18 / semo_18) cover 1800-2399.
EPHE_YEAR_MIN, EPHE_YEAR_MAX = 1800, 2399

# Daśā systems we expose: the udu systems whose BPHS example reproduces, plus
# Aṣṭottarī (group method, validated numerically against its own examples).
VALID_DASHAS = validated_systems() + ["ashtottari", kalachakra.KEY, chara_parashara.KEY, drig_dasha.KEY]


def _now_jd():
    now = datetime.utcnow()
    return swe.julday(now.year, now.month, now.day,
                      now.hour + now.minute / 60.0, swe.GREG_CAL)


def _dasha_variants(system_key, birth_jd, nak_index, nak_fraction, moon_longitude,
                    tz_name, as_of_jd, positions=None, lagna=None):
    """A daśā system's tree in both year-length variants for client-side toggle.

    Aṣṭottarī uses the group method (needs the Moon's longitude for Abhijit);
    the udu systems use nakṣatra index + fraction.
    """
    def one(year_days):
        if system_key == drig_dasha.KEY:
            return drig_dasha.build_drig(
                positions, lagna, birth_jd, as_of_jd=as_of_jd,
                tz_name=tz_name, year_days=year_days)
        if system_key == chara_parashara.KEY:
            return chara_parashara.build_chara(
                positions, lagna, birth_jd, as_of_jd=as_of_jd,
                tz_name=tz_name, year_days=year_days)
        if system_key == kalachakra.KEY:
            return kalachakra.build_kalachakra(
                moon_longitude, birth_jd, depth=2, as_of_jd=as_of_jd,
                tz_name=tz_name, year_days=year_days)
        if system_key == "ashtottari":
            return build_ashtottari(moon_longitude, birth_jd, depth=3,
                                    as_of_jd=as_of_jd, tz_name=tz_name,
                                    year_days=year_days)
        return build_dasha_system(
            SYSTEMS[system_key], birth_jd, nak_index, nak_fraction, depth=3,
            as_of_jd=as_of_jd, tz_name=tz_name, year_days=year_days)

    return {
        "default_year_days": DEFAULT_YEAR_DAYS,
        "variants": {"360": one(YEAR_DAYS_SAVANA), "365.25": one(YEAR_DAYS_JULIAN)},
    }


def _system_meta(key):
    if key == kalachakra.KEY:
        return dict(kalachakra.META)
    if key == chara_parashara.KEY:
        return dict(chara_parashara.META)
    if key == drig_dasha.KEY:
        return dict(drig_dasha.META)
    s = ASHTOTTARI if key == "ashtottari" else SYSTEMS[key]
    return {"key": key, "name": s.name, "total_years": s.total_years,
            "applicability": s.applicability, "citation": s.citation}


@app.get("/api/health")
def health():
    """Confirms the ephemeris files are actually being read — not merely that the
    process is up. If sepl_18/semo_18 were missing, swisseph would silently fall
    back to its lower-precision Moshier theory and still return plausible-looking
    numbers, which is worse than an outright failure.
    """
    ephe_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "ephe")
    files = sorted(os.listdir(ephe_dir)) if os.path.isdir(ephe_dir) else []

    # Must go through vedic.ephemeris_status(), NOT swisseph directly: swisseph's
    # config is thread-local and this request is on a worker thread, so the check
    # has to configure the same thread it then probes.
    try:
        ok, detail = ephemeris_status()
    except Exception as e:  # noqa: BLE001
        ok, detail = False, str(e)

    # The offline place DB is equally load-bearing — without it no chart can be
    # cast at all, so a missing file should show up here rather than as a 500.
    places_ok, places_detail = database_status()

    return jsonify({
        "status": "ok" if (ok and places_ok) else "degraded",
        "ephemeris": "Swiss Ephemeris .se1 (JPL DE431)" if ok else "FALLBACK/UNAVAILABLE",
        "ephe_files": files,
        "probe": detail,
        "places": places_detail if places_ok else f"UNAVAILABLE — {places_detail}",
        "swisseph_version": swe.version,
        "ayanamsa": "Lahiri (Chitrapakṣa)",
        "zodiac": "Sidereal",
        "bhava_system": "Whole sign",
    }), (200 if (ok and places_ok) else 503)


@app.get("/api/nakshatra-symbols")
def nakshatra_symbols():
    """Classical nakṣatra symbols — tier `traditional`, NOT BPHS.

    Now sourced for all 27 (1-18 iconographic; 19-27 asterism star-shapes), each
    with its own confidence and citation. See api/nakshatra_attrs.py.
    """
    return jsonify({
        "symbols": nakshatra_attrs.all_symbols(),
        "tier": nakshatra_attrs.TIER,
        "citation": nakshatra_attrs.CITATION,
        "note": nakshatra_attrs.SOURCE_NOTE,
    })


@app.get("/api/nakshatra-attributes")
def nakshatra_attributes():
    """Full `traditional`-tier nakṣatra attribute table — NOT BPHS.

    All 27 nakṣatras × {symbol, gaṇa, yoni/animal, kālapuruṣa body-part,
    puruṣārtha, quality, śakti, nāḍī}, every cell carrying its own confidence
    (corroborated / single_source / uncertain / absent) and source citation.
    Nāḍī is `absent` for all 27 — genuinely not in the source books, never
    guessed. Each row is joined with the BPHS-tier deity (ch.6) and Viṁśottarī
    lord (ch.46) the app already carries, so the card can show the śloka layer
    beside the traditional one — and the two are never conflated: the join lives
    under `bphs`, tagged tier `sloka`. See api/nakshatra_attrs.py.
    """
    from vimshottari import _ORDER, _NAME
    rows = nakshatra_attrs.all_attributes()
    for r in rows:
        i = r["index"]
        lord_key = _ORDER[(i - 1) % 9]          # Viṁśottarī cycle, BPHS ch.46
        r["bphs"] = {
            "tier": "sloka",
            "deity": NAKSHATRAS[i - 1][2],
            "deity_iast": NAKSHATRAS[i - 1][3],
            "lord": lord_key,
            "lord_name": _NAME[lord_key],
            "cite": "deity ch.6; Viṁśottarī lord ch.46",
        }
        # `modern`-tier interaction techniques — fenced on their own key so they
        # are never confused with the `traditional` cells or the BPHS join.
        r["techniques"] = nakshatra_techniques.techniques_of(i)
    return jsonify({
        "nakshatras": rows,
        "tier": nakshatra_attrs.TIER,
        "fields": list(nakshatra_attrs.FIELDS),
        "field_meta": nakshatra_attrs.FIELD_META,
        "sources": nakshatra_attrs.SOURCES,
        "note": nakshatra_attrs.SOURCE_NOTE,
        "deity_variants": nakshatra_attrs.DEITY_TRADITION_VARIANTS,
        "techniques_sources": {
            "1-9": nakshatra_techniques.SOURCE,
            "10-18": nakshatra_techniques.SOURCE_PART2,
        },
        "techniques_note": nakshatra_techniques.SOURCE_NOTE,
        "computable_meaning": nakshatra_techniques.COMPUTABLE_MEANING,
    })


@app.get("/api/modern-pointers")
def modern_pointers():
    """Adjacent modern method notes — K.N. Rao — tier `modern`, NOT BPHS.

    §3b: the Gajakesari-yoga assessment (ten pointers) and the Astrology Lessons
    tiering note. Not nakṣatra-based; kept in its own bucket, pointer-only, never
    a chart verdict. See api/rao_pointers.py.
    """
    return jsonify(rao_pointers.bucket())


@app.get("/api/rasis")
def rasis_all():
    """The twelve rāśi reference cards.

    No date ranges, deliberately. BPHS has no sun-sign doctrine — there is not
    one statement of the form "one born with the Sun in X" in either volume,
    and ch.34, the closest thing to "what your sign means", is keyed to the
    LAGNA throughout. Printing tropical ranges would also contradict this
    site's own sidereal engine. Users reach their signs by casting a chart.
    """
    return jsonify({"rasis": all_rasis()})


@app.get("/api/rasis/<int:sign>")
def rasis_one(sign):
    if not 0 <= sign <= 11:
        return jsonify({"error": "sign must be 0-11 (Meṣa..Mīna)"}), 400
    return jsonify(rasi(sign))


@app.post("/api/antardasa")
def antardasa_cells():
    """ch.52-60's conditions for the nine antardaśās of one mahādaśā.

    Served on demand rather than with every chart: the whole 81-cell matrix
    with its quoted ślokas is ~650 KB, and one mahādaśā's slice is ~12 KB.

    This returns which clauses FIRE, not whether a period is good. Of the
    corpus's house conditions about one in three states no reference frame, and
    only about one branch in five carries any valence word — so there is no
    verdict here and the UI colours nothing at this level.
    """
    body = request.get_json(silent=True) or {}
    maha = body.get("maha_lord")
    positions = body.get("positions")
    lagna = body.get("lagna")
    if maha not in antardasa.rules.CHAPTER_OF:
        return jsonify({"error": f"unknown mahādaśā lord {maha!r}"}), 400
    if not isinstance(positions, dict) or not isinstance(lagna, int):
        return jsonify({"error": "need positions {graha: rasi} and lagna (0-11)"}), 400

    try:
        cells = {
            antar: antardasa.evaluate_cell(maha, antar, positions=positions, lagna=lagna)
            for antar in antardasa.rules.CHAPTER_OF
        }
    except Exception as e:  # noqa: BLE001
        return jsonify({"error": f"Antardaśā evaluation failed: {e}"}), 500

    # Only the FIRED conditions travel, plus the counts. The full evaluated
    # list is most of the weight and the UI never shows a clause that did not
    # fire — but the counts must travel, because "3 of 8 conditions here could
    # not be evaluated" is the one thing a reader must not be left to infer
    # from an empty list.
    slim = {}
    for k, v in cells.items():
        if not v:
            continue
        slim[k] = {
            "chapter": v["chapter"], "verses": v["verses"],
            "counts": v["counts"], "fired": v["fired"],
            "maraka": v["maraka"], "remedy": v["remedy"],
            "no_verdict": v["no_verdict"],
        }
    if body.get("lang") == "hi":
        import hi_passages
        hi_passages.swap(slim)
    return jsonify({
        "maha_lord": maha,
        "chapter": f"BPHS Vol II ch.{antardasa.rules.CHAPTER_OF[maha]}",
        "cells": slim,
        "citation": antardasa.rules.CITATION,
    })


@app.post("/api/antardasa/plain")
def antardasa_plain_cells():
    """The branches of the text's sub-period sections that a chart meets, with the
    results listed for each — for the simple view (see antardasa_plain.py).

    Body: {"pairs": [{"maha": "jupiter", "antar": "mars"}, ...],
           "positions": {graha: {"rasi": int, "longitude": float}}, "lagna": int}
    """
    import antardasa_plain
    body = request.get_json(silent=True) or {}
    pairs = body.get("pairs")
    positions = body.get("positions")
    lagna = body.get("lagna")
    if not isinstance(pairs, list) or not pairs or len(pairs) > 6:
        return jsonify({"error": "need 1-6 pairs of {maha, antar}"}), 400
    if not isinstance(positions, dict) or not isinstance(lagna, int) or not all(
            isinstance(p, dict) and isinstance(p.get("rasi"), int) for p in positions.values()):
        return jsonify({"error": "need positions {graha: {rasi, longitude}} and lagna (0-11)"}), 400
    out = []
    try:
        for pr in pairs:
            maha, antar = (pr or {}).get("maha"), (pr or {}).get("antar")
            if maha not in antardasa.rules.CHAPTER_OF or antar not in antardasa.rules.CHAPTER_OF:
                return jsonify({"error": f"unknown pair {maha!r}/{antar!r}"}), 400
            out.append(antardasa_plain.plain_cell(maha, antar, positions, lagna))
    except Exception as e:  # noqa: BLE001
        return jsonify({"error": f"Sub-period evaluation failed: {e}"}), 500
    if body.get("lang") == "hi":
        import hi_passages
        hi_passages.swap(out)
    return jsonify({"cells": out, "citation": antardasa.rules.CITATION})


@app.get("/api/reference")
def reference():
    """Static tables the UI needs to render a chart."""
    return jsonify({
        "rasis": [
            {
                "index": i,
                "name": RASIS[i], "name_iast": RASIS_IAST[i], "name_en": RASIS_EN[i],
                "lord": RASI_LORDS[i], "lord_iast": RASI_LORDS_IAST[i],
                "lord_en": RASI_LORDS_EN[i],
            }
            for i in range(12)
        ],
        "vargas": [{"key": k, "name_iast": sa, "name": en} for k, sa, en, _ in VARGAS],
        "naming_systems": [
            {"key": "common", "label": "Sanskrit", "example": "Chandra · Mesh"},
            {"key": "iast", "label": "Sanskrit (IAST)", "example": "Candra · Meṣa"},
            {"key": "english", "label": "English", "example": "Moon · Aries"},
        ],
    })


@app.get("/api/places")
def places():
    q = request.args.get("q", "")
    if not q.strip():
        return jsonify({"places": []})
    try:
        found = search(q)
    except Exception as e:  # noqa: BLE001
        return jsonify({"error": f"Place lookup failed: {e}"}), 502
    return jsonify({"places": [p.to_dict() for p in found]})


@app.post("/api/chart")
def chart():
    body = request.get_json(silent=True) or {}
    lang = body.get("lang") if body.get("lang") in ("en", "hi") else "en"

    missing = [f for f in ("date", "time", "latitude", "longitude")
               if body.get(f) in (None, "")]
    if missing:
        return jsonify({"error": f"Missing required field(s): {', '.join(missing)}"}), 400

    try:
        lat = float(body["latitude"])
        lon = float(body["longitude"])
    except (TypeError, ValueError):
        return jsonify({"error": "latitude and longitude must be numbers"}), 400

    if not -90 <= lat <= 90:
        return jsonify({"error": f"latitude {lat} out of range (-90..90)"}), 400
    if not -180 <= lon <= 180:
        return jsonify({"error": f"longitude {lon} out of range (-180..180)"}), 400

    try:
        local_dt = datetime.strptime(f"{body['date']} {body['time']}", "%Y-%m-%d %H:%M")
    except ValueError:
        return jsonify({"error": "date must be YYYY-MM-DD and time HH:MM (24h)"}), 400

    if not EPHE_YEAR_MIN <= local_dt.year <= EPHE_YEAR_MAX:
        return jsonify({
            "error": f"Year {local_dt.year} is outside the loaded ephemeris range "
                     f"({EPHE_YEAR_MIN}-{EPHE_YEAR_MAX}). Add the adjoining .se1 "
                     "files to widen it."
        }), 400

    tz_name = body.get("timezone") or timezone_at(lat, lon)

    try:
        result = compute_chart(
            local_dt=local_dt,
            latitude=lat,
            longitude=lon,
            tz_name=tz_name,
            name=(body.get("name") or "").strip(),
        )
    except Exception as e:  # noqa: BLE001
        return jsonify({"error": f"Chart calculation failed: {e}"}), 500

    payload = result.to_dict()

    # Dignity (BPHS ch.3 vv.49-55) rides along with each graha, and the twelve
    # signs' doctrinal landmarks ride along once. Keeping the landmarks on the
    # payload — rather than letting the client hardcode exaltation degrees — is
    # what stops BPHS numbers leaking into JavaScript, where they would have no
    # citation and no test.
    for g in payload["grahas"]:
        g["dignity"] = dignity_of(g["key"], g["longitude"])   # None for the nodes
    payload["landmarks"] = [sign_landmarks(s) for s in range(12)]

    # Gaṇḍānta (Vol II ch.92 v.3) is about the birth MOMENT, not about dignity,
    # and its width comes from Candra's own rate — so it is computed here, per
    # chart, rather than baked into a per-sign table. Usually None.
    _moon = next((g for g in result.grahas if g.key == "moon"), None)
    payload["gandanta"] = (
        nakshatra_gandanta(_moon.longitude, _moon.speed) if _moon else None
    )
    # Lagna-gaṇḍānta (v.4, half a ghaṭikā of ASCENDANT motion) is not computed:
    # it needs the ascendant's rate of change, which varies with latitude and
    # rising sign and is not on this payload. See docs/bphs-rules.md.

    # Ṣaḍbala — the six-fold graha strength (B. V. Raman's codification of
    # Parāśara). Every formula is validated to the virūpa against Raman's own
    # Standard Horoscope (test_shadbala.py); Cheṣṭā uses modern secular mean
    # longitudes, closing the long-standing Seeghrocha gap. Unlike the Tier-0
    # signal stack this DOES yield a per-graha total and a strong/weak verdict,
    # because Raman's method is an explicit, cited numeric one. Computed BEFORE
    # the analysis so its verdict can resolve the strength-gated yogas. Degrades
    # to an error row rather than costing the chart.
    try:
        payload["shadbala"] = shadbala_context.shadbala_for_chart(result)
    except Exception as e:  # noqa: BLE001
        payload["shadbala"] = {"error": f"Ṣaḍbala calculation failed: {e}"}
    _sb_verdict = payload["shadbala"].get("grahas") if isinstance(payload["shadbala"], dict) else None

    # D1 analysis — the Tier 0 engines assembled as a per-graha SIGNAL STACK.
    # Deliberately NOT a single score: BPHS states these judgements separately
    # and never combines them (see analysis.py). A failure here must not cost
    # the user their chart, so it degrades to an error row rather than a 500.
    try:
        analysis_positions = {
            g.key: {"longitude": g.longitude, "rasi": g.rasi, "vargas": g.vargas}
            for g in result.grahas
        }
        payload["analysis"] = analyse(analysis_positions, result.lagna_rasi,
                                      lagna_d9=result.lagna_vargas.get("D9"),
                                      shadbala=_sb_verdict, lang=lang)
    except Exception as e:  # noqa: BLE001
        payload["analysis"] = {"error": f"Analysis failed: {e}"}

    # Sub-planets (Dhooma's group, Gulika's group, Pranapada): BPHS ch.3 vv.61-74 for
    # the places, ch.25 for their house results (see upagraha.py). They need the birth
    # moment, so they are computed here and ride inside `analysis` without any clock time.
    # Birth particulars and the Hindu calendar at birth hold clock times: a TOP-LEVEL field,
    # which a shared link does not carry (not in shareCodec's SNAPSHOT_KEYS).
    try:
        payload["birth_particulars"] = birth_particulars.for_chart(result)
    except Exception as e:  # noqa: BLE001
        payload["birth_particulars"] = {"error": f"Birth particulars failed: {e}"}
    if isinstance(payload.get("analysis"), dict) and "error" not in payload["analysis"]:
        try:
            payload["analysis"]["upagrahas"] = upagraha.for_chart(result)
        except Exception as e:  # noqa: BLE001
            payload["analysis"]["upagrahas"] = {"error": f"Sub-planet calculation failed: {e}"}
        # The 7th-house chapters of Phaladīpikā (Adh.10) and Jātaka Pārijāta (Adh.14): see kalatra.py.
        # After the sub-planets, because JP 14.13-14 read Dhuma, Karmuka, Parivesha and Kala in the 7th.
        try:
            _up = payload["analysis"]["upagrahas"]
            _uph = {p["key"]: p["house"] for p in _up.get("points", []) if not p.get("uncertain")} if "points" in _up else None
            _mw = (analysis_positions["moon"]["longitude"] - analysis_positions["sun"]["longitude"]) % 360.0 < 180.0
            payload["analysis"]["kalatra"] = kalatra.evaluate(analysis_positions, result.lagna_rasi, moon_waxing=_mw, upagrahas=_uph)
        except Exception as e:  # noqa: BLE001
            payload["analysis"]["kalatra"] = {"error": f"7th-house chapters failed: {e}"}

    # Shayanadi avasthas (BPHS ch.45 vv.30-155; shayanadi.py): the twelve states and the
    # verse for each planet's state. They need the birth moment (the ghati) too.
    if isinstance(payload.get("analysis"), dict) and "error" not in payload["analysis"]:
        try:
            payload["analysis"]["shayanadi"] = shayanadi.for_chart(result)
        except Exception as e:  # noqa: BLE001
            payload["analysis"]["shayanadi"] = {"error": f"Shayanadi calculation failed: {e}"}

    # Special Lagns (Bhava, Hora, Ghati): BPHS ch.5 vv.1-9 (special_lagna.py).
    if isinstance(payload.get("analysis"), dict) and "error" not in payload["analysis"]:
        try:
            payload["analysis"]["special_lagnas"] = special_lagna.for_chart(result)
        except Exception as e:  # noqa: BLE001
            payload["analysis"]["special_lagnas"] = {"error": f"Special Lagn calculation failed: {e}"}

    # Ishta and Kashta, each planet's good and bad share: BPHS ch.28 vv.2-6.
    if isinstance(payload.get("analysis"), dict) and "error" not in payload["analysis"]:
        try:
            ishta_kashta.apply(payload["analysis"], result, _sb_verdict)
        except Exception:  # noqa: BLE001 - the row then stays marked unavailable
            pass

    # Planets (and the Lagn) within one arc-minute of a division's edge, with the
    # sign each would hold on the other side (vargas.edge_sensitivity). No rule
    # of a text: it marks where a small difference of ayanamsa decides the sign.
    if isinstance(payload.get("analysis"), dict) and "error" not in payload["analysis"]:
        try:
            import vargas as _vg
            edges = {}
            for key, lon in [(g.key, g.longitude) for g in result.grahas] + [("lagna", result.lagna_longitude)]:
                e = _vg.edge_sensitivity(lon)
                if e:
                    edges[key] = {k: v[1] for k, v in e["changed"].items()}
            payload["analysis"]["varga_edges"] = edges
        except Exception:  # noqa: BLE001 - a note only; the chart stands without it
            pass

    # Ashtakavarga reductions and Pinda: BPHS Vol II chs 67-69 (ashtaka_shodhana.py).
    if isinstance(payload.get("analysis"), dict) and "error" not in payload["analysis"]:
        try:
            payload["analysis"]["ashtaka_shodhana"] = ashtaka_shodhana.for_chart(result)
        except Exception as e:  # noqa: BLE001
            payload["analysis"]["ashtaka_shodhana"] = {"error": f"Ashtakavarga reduction failed: {e}"}

    # Deeptadi and Lajjitadi states: BPHS ch.45 vv.7-29 (lajjitadi.py).
    if isinstance(payload.get("analysis"), dict) and "error" not in payload["analysis"]:
        try:
            payload["analysis"]["lajjitadi"] = lajjitadi.for_chart(result)
        except Exception as e:  # noqa: BLE001
            payload["analysis"]["lajjitadi"] = {"error": f"Lajjitadi calculation failed: {e}"}

    # Bhava Bala, the strength of each house: BPHS ch.27 vv.26-31 (bhava_bala.py).
    if isinstance(payload.get("analysis"), dict) and "error" not in payload["analysis"]:
        try:
            payload["analysis"]["bhava_bala"] = bhava_bala.for_chart(result, _sb_verdict)
        except Exception as e:  # noqa: BLE001
            payload["analysis"]["bhava_bala"] = {"error": f"Bhava Bala calculation failed: {e}"}

    # Navāṁśa (D9) analysis — tier `modern` (C. S. Patel). Computed from the same
    # longitudes; vargottama / pushkara / the 64th navāṁśa / bhāva-sūchaka. Kept
    # off the BPHS tier and degrades to an error row rather than costing the chart.
    try:
        _nav_pos = {g.key: {"longitude": g.longitude, "rasi": g.rasi}
                    for g in result.grahas}
        payload["navamsa"] = navamsa.navamsa_analysis(
            _nav_pos, result.lagna_longitude, result.lagna_rasi)
        # Patel's Part-II interpretive techniques — a `modern`-tier pointer index
        # (static; names each method + source + page, reproduces no result table).
        payload["navamsa"]["patel_part2"] = navamsa_patel.part2_techniques()
    except Exception as e:  # noqa: BLE001
        payload["navamsa"] = {"error": f"Navāṁśa analysis failed: {e}"}

    # Planetary motion (gati) + combustion — ephemeris facts + traditional labels.
    # (Cheṣṭā bala itself now lives in the ṣaḍbala section below.) Degrades to an
    # error row.
    try:
        payload["motion"] = motion_mod.motion_analysis(
            [{"key": g.key, "longitude": g.longitude, "speed": g.speed}
             for g in result.grahas])
    except Exception as e:  # noqa: BLE001
        payload["motion"] = {"error": f"Motion analysis failed: {e}"}

    # Daśā is driven by the Moon's nakṣatra; attach the default (Viṁśottarī) here.
    # Other validated systems are fetched on demand via /api/dasha. Both year-
    # length variants are precomputed so the UI toggles 360/365.25 with no fetch.
    try:
        moon = next(g for g in result.grahas if g.key == "moon")
        payload["dasha"] = _dasha_variants(
            "vimshottari", result.jd_ut, moon.nakshatra.index,
            moon.nakshatra.fraction, moon.longitude, result.timezone, _now_jd(),
        )
        payload["dasha"]["available_systems"] = [_system_meta(k) for k in VALID_DASHAS]
        # ch.47 vv.5-6 gives a NAMED verdict per daśā lord, driven by placements
        # this engine already computes. Attached once, keyed by lord, rather
        # than per node — the verse tests the lord's natal placement, which does
        # not vary between that lord's mahā, antar and pratyantar bands.
        _pos = {g.key: g.rasi for g in result.grahas}
        # Jaimini Chara Daśā — a SIGN-based daśā, a different school from the
        # Viṁśottarī family above. Only the per-sign LENGTHS are attached: the
        # sequence-direction rule is not in the available source (see
        # charadasha.py), so the engine does not order the signs here.
        try:
            _pos = {g.key: g.rasi for g in result.grahas}
            _deg = {g.key: g.longitude % 30 for g in result.grahas}
            payload["dasha"]["chara"] = charadasha.chara_dasha(
                _pos, _deg, lagna=result.lagna_rasi)
        except Exception as e:  # noqa: BLE001
            payload["dasha"]["chara"] = {"error": f"Chara Daśā failed: {e}"}
        payload["dasha"]["verdicts"] = verdicts_for_chart(_pos, result.lagna_rasi)
        # The same ch.47 vv.5-6 test, run inside the D charts the layered reading uses
        # (web/src/dashalayers.js). Applying the verse to a D chart is OUR step: the page says so.
        payload["dasha"]["varga_verdicts"] = {
            v: verdicts_for_chart({g.key: g.vargas[v] for g in result.grahas}, result.lagna_vargas[v])
            for v in ("D2", "D3", "D4", "D7", "D9", "D10", "D16")
        }
        # Both reference frames. ch.52-60 state most antardaśā conditions as
        # houses counted from the LORD OF THE DAŚĀ rather than from the lagna,
        # and some state no frame at all — so both are supplied and neither is
        # silently chosen. See dasha_effects.frames_for_chart.
        payload["dasha"]["frames"] = frames_for_chart(_pos, result.lagna_rasi)
    except Exception as e:  # noqa: BLE001
        payload["dasha"] = {"error": f"Daśā calculation failed: {e}"}

    if lang == "hi":
        # Owner 2026-12-16: Hindi mode is all Hindi. Registered English passages with no Hindi
        # edition get OUR Hindi, labelled (hi_by); see hi_passages.py.
        import hi_passages
        # The whole answer: only registered English (exact, or a registered template) is replaced.
        for _k, _v in payload.items():
            if isinstance(_v, (dict, list)):
                hi_passages.swap(_v)
    return jsonify(payload)


@app.post("/api/chart/sensitivity")
def chart_sensitivity():
    """Birth-time sensitivity: the chart re-cast at -30, -10, -5, +5, +10, +30 minutes.

    Same birth fields as /api/chart. Returns only what moves with the clock: the
    Lagn (sign, degree, Nakshatr and pada), the Moon's Nakshatr and pada, the
    divisional Lagns, today's Vimsottari Maha and Antar with dates, and the clock
    window in which each stays as it is. Geometry only (see birthtime.py).
    """
    import birthtime
    body = request.get_json(silent=True) or {}
    missing = [f for f in ("date", "time", "latitude", "longitude") if body.get(f) in (None, "")]
    if missing:
        return jsonify({"error": f"Missing required field(s): {', '.join(missing)}"}), 400
    try:
        lat, lon = float(body["latitude"]), float(body["longitude"])
    except (TypeError, ValueError):
        return jsonify({"error": "latitude and longitude must be numbers"}), 400
    if not (-90 <= lat <= 90 and -180 <= lon <= 180):
        return jsonify({"error": "latitude or longitude out of range"}), 400
    try:
        local_dt = datetime.strptime(f"{body['date']} {body['time']}", "%Y-%m-%d %H:%M")
    except ValueError:
        return jsonify({"error": "date must be YYYY-MM-DD and time HH:MM (24h)"}), 400
    if not EPHE_YEAR_MIN <= local_dt.year <= EPHE_YEAR_MAX:
        return jsonify({"error": f"Year {local_dt.year} outside ephemeris range "
                                 f"({EPHE_YEAR_MIN}-{EPHE_YEAR_MAX})."}), 400
    tz_name = body.get("timezone") or timezone_at(lat, lon)
    year_days = YEAR_DAYS_SAVANA if str(body.get("year_days")) == "360" else DEFAULT_YEAR_DAYS
    try:
        out = birthtime.sensitivity(local_dt, lat, lon, tz_name, year_days=year_days)
    except Exception as e:  # noqa: BLE001
        return jsonify({"error": f"Sensitivity calculation failed: {e}"}), 500
    return jsonify(out)


@app.post("/api/matrix")
def matrix_endpoint():
    """Chart-analysis matrix — per-chart domain verdicts (v1: bhāva + kāraka).

    A signed iṣṭa/kaṣṭa verdict per bhāva and per life-theme, each a transparent,
    cited, weighted composite of the natal factor web. See api/matrix.py.
    """
    body = request.get_json(silent=True) or {}
    missing = [f for f in ("date", "time", "latitude", "longitude") if body.get(f) in (None, "")]
    if missing:
        return jsonify({"error": f"Missing required field(s): {', '.join(missing)}"}), 400
    try:
        lat, lon = float(body["latitude"]), float(body["longitude"])
    except (TypeError, ValueError):
        return jsonify({"error": "latitude and longitude must be numbers"}), 400
    try:
        local_dt = datetime.strptime(f"{body['date']} {body['time']}", "%Y-%m-%d %H:%M")
    except ValueError:
        return jsonify({"error": "date must be YYYY-MM-DD and time HH:MM (24h)"}), 400
    if not EPHE_YEAR_MIN <= local_dt.year <= EPHE_YEAR_MAX:
        return jsonify({"error": f"Year {local_dt.year} outside ephemeris range "
                                 f"({EPHE_YEAR_MIN}-{EPHE_YEAR_MAX})."}), 400
    tz_name = body.get("timezone") or timezone_at(lat, lon)
    try:
        chart = compute_chart(local_dt=local_dt, latitude=lat, longitude=lon, tz_name=tz_name)
        out = matrix.build(chart)
    except Exception as e:  # noqa: BLE001
        return jsonify({"error": f"Matrix build failed: {e}"}), 500
    return jsonify(out)


@app.post("/api/matrix/montecarlo")
def matrix_montecarlo_endpoint():
    """Birth-time uncertainty of the projection — the Monte-Carlo envelope + event
    survival. On demand (heavier than /api/matrix): recomputes the projection over a
    Gaussian ±minutes of birth time. See matrix.montecarlo."""
    body = request.get_json(silent=True) or {}
    missing = [f for f in ("date", "time", "latitude", "longitude") if body.get(f) in (None, "")]
    if missing:
        return jsonify({"error": f"Missing required field(s): {', '.join(missing)}"}), 400
    try:
        lat, lon = float(body["latitude"]), float(body["longitude"])
    except (TypeError, ValueError):
        return jsonify({"error": "latitude and longitude must be numbers"}), 400
    try:
        local_dt = datetime.strptime(f"{body['date']} {body['time']}", "%Y-%m-%d %H:%M")
    except ValueError:
        return jsonify({"error": "date must be YYYY-MM-DD and time HH:MM (24h)"}), 400
    if not EPHE_YEAR_MIN <= local_dt.year <= EPHE_YEAR_MAX:
        return jsonify({"error": f"Year {local_dt.year} outside ephemeris range "
                                 f"({EPHE_YEAR_MIN}-{EPHE_YEAR_MAX})."}), 400
    tz_name = body.get("timezone") or timezone_at(lat, lon)
    try:
        minutes = float(body.get("minutes", 4))
        samples = int(body.get("samples", 160))
    except (TypeError, ValueError):
        return jsonify({"error": "minutes and samples must be numbers"}), 400
    try:
        def _fn(d):
            return compute_chart(local_dt=d, latitude=lat, longitude=lon, tz_name=tz_name)
        out = matrix.montecarlo(_fn, local_dt, minutes=minutes, samples=samples)
    except Exception as e:  # noqa: BLE001
        return jsonify({"error": f"Monte-Carlo failed: {e}"}), 500
    return jsonify(out)


@app.post("/api/matrix/backtest")
def matrix_backtest_endpoint():
    """Calibrate the projection against the user's own logged life events. See
    matrix.backtest. `events` = [{date:'YYYY-MM', key:<theme>, polarity:+1|-1}]."""
    body = request.get_json(silent=True) or {}
    missing = [f for f in ("date", "time", "latitude", "longitude") if body.get(f) in (None, "")]
    if missing:
        return jsonify({"error": f"Missing required field(s): {', '.join(missing)}"}), 400
    events = body.get("events") or []
    if not isinstance(events, list) or not events:
        return jsonify({"error": "events must be a non-empty list"}), 400
    try:
        lat, lon = float(body["latitude"]), float(body["longitude"])
    except (TypeError, ValueError):
        return jsonify({"error": "latitude and longitude must be numbers"}), 400
    try:
        local_dt = datetime.strptime(f"{body['date']} {body['time']}", "%Y-%m-%d %H:%M")
    except ValueError:
        return jsonify({"error": "date must be YYYY-MM-DD and time HH:MM (24h)"}), 400
    if not EPHE_YEAR_MIN <= local_dt.year <= EPHE_YEAR_MAX:
        return jsonify({"error": f"Year {local_dt.year} outside ephemeris range "
                                 f"({EPHE_YEAR_MIN}-{EPHE_YEAR_MAX})."}), 400
    tz_name = body.get("timezone") or timezone_at(lat, lon)
    try:
        chart = compute_chart(local_dt=local_dt, latitude=lat, longitude=lon, tz_name=tz_name)
        out = matrix.backtest(chart, matrix.build(chart), events[:60])
    except Exception as e:  # noqa: BLE001
        return jsonify({"error": f"Backtest failed: {e}"}), 500
    return jsonify(out)


@app.post("/api/matrix/changes")
def matrix_changes_endpoint():
    """Projected changes — typed transition-windows (daśā junction + transit ingress
    + swing) across health / wealth-career / relationships. See matrix.changes."""
    body = request.get_json(silent=True) or {}
    missing = [f for f in ("date", "time", "latitude", "longitude") if body.get(f) in (None, "")]
    if missing:
        return jsonify({"error": f"Missing required field(s): {', '.join(missing)}"}), 400
    try:
        lat, lon = float(body["latitude"]), float(body["longitude"])
    except (TypeError, ValueError):
        return jsonify({"error": "latitude and longitude must be numbers"}), 400
    try:
        local_dt = datetime.strptime(f"{body['date']} {body['time']}", "%Y-%m-%d %H:%M")
    except ValueError:
        return jsonify({"error": "date must be YYYY-MM-DD and time HH:MM (24h)"}), 400
    if not EPHE_YEAR_MIN <= local_dt.year <= EPHE_YEAR_MAX:
        return jsonify({"error": f"Year {local_dt.year} outside ephemeris range "
                                 f"({EPHE_YEAR_MIN}-{EPHE_YEAR_MAX})."}), 400
    tz_name = body.get("timezone") or timezone_at(lat, lon)
    try:
        chart = compute_chart(local_dt=local_dt, latitude=lat, longitude=lon, tz_name=tz_name)
        out = matrix.changes(chart, matrix.build(chart))
    except Exception as e:  # noqa: BLE001
        return jsonify({"error": f"Changes failed: {e}"}), 500
    return jsonify(out)


@app.post("/api/matrix/lifearc")
def matrix_lifearc_endpoint():
    """The life arc from birth — yearly values for six life-facets, the mahādaśā
    ribbon and the turning-point yogas. On demand (walks the whole life). See
    matrix.lifearc."""
    body = request.get_json(silent=True) or {}
    missing = [f for f in ("date", "time", "latitude", "longitude") if body.get(f) in (None, "")]
    if missing:
        return jsonify({"error": f"Missing required field(s): {', '.join(missing)}"}), 400
    try:
        lat, lon = float(body["latitude"]), float(body["longitude"])
    except (TypeError, ValueError):
        return jsonify({"error": "latitude and longitude must be numbers"}), 400
    try:
        local_dt = datetime.strptime(f"{body['date']} {body['time']}", "%Y-%m-%d %H:%M")
    except ValueError:
        return jsonify({"error": "date must be YYYY-MM-DD and time HH:MM (24h)"}), 400
    if not EPHE_YEAR_MIN <= local_dt.year <= EPHE_YEAR_MAX:
        return jsonify({"error": f"Year {local_dt.year} outside ephemeris range "
                                 f"({EPHE_YEAR_MIN}-{EPHE_YEAR_MAX})."}), 400
    tz_name = body.get("timezone") or timezone_at(lat, lon)
    try:
        chart = compute_chart(local_dt=local_dt, latitude=lat, longitude=lon, tz_name=tz_name)
        out = matrix.lifearc(chart, matrix.build(chart))
    except Exception as e:  # noqa: BLE001
        return jsonify({"error": f"Life arc failed: {e}"}), 500
    return jsonify(out)


@app.post("/api/explain")
def matrix_explain_endpoint():
    """Search-driven, chart-tailored explanation of a placement. `query` is free text
    ("jupiter in the 2nd house", "saturn in taurus", "venus"); the response composes the
    cited classical reading, this chart's own bhāva verdict, and the graha's mahādaśā
    windows across the life arc. See api/explain.py."""
    body = request.get_json(silent=True) or {}
    missing = [f for f in ("date", "time", "latitude", "longitude") if body.get(f) in (None, "")]
    if missing:
        return jsonify({"error": f"Missing required field(s): {', '.join(missing)}"}), 400
    query = (body.get("query") or "").strip()
    if not query:
        return jsonify({"error": "Missing required field: query"}), 400
    try:
        lat, lon = float(body["latitude"]), float(body["longitude"])
    except (TypeError, ValueError):
        return jsonify({"error": "latitude and longitude must be numbers"}), 400
    try:
        local_dt = datetime.strptime(f"{body['date']} {body['time']}", "%Y-%m-%d %H:%M")
    except ValueError:
        return jsonify({"error": "date must be YYYY-MM-DD and time HH:MM (24h)"}), 400
    if not EPHE_YEAR_MIN <= local_dt.year <= EPHE_YEAR_MAX:
        return jsonify({"error": f"Year {local_dt.year} outside ephemeris range "
                                 f"({EPHE_YEAR_MIN}-{EPHE_YEAR_MAX})."}), 400
    lang = "hi" if str(body.get("lang", "")).lower().startswith("hi") else "en"
    tz_name = body.get("timezone") or timezone_at(lat, lon)
    try:
        chart = compute_chart(local_dt=local_dt, latitude=lat, longitude=lon, tz_name=tz_name)
        out = explain_engine.explain(chart, matrix.build(chart), query[:120], lang=lang,
                                     geo={"latitude": lat, "longitude": lon, "timezone": tz_name})
    except Exception as e:  # noqa: BLE001
        return jsonify({"error": f"Explain failed: {e}"}), 500
    if lang == "hi":
        import hi_passages
        hi_passages.swap(out)
    return jsonify(out)


def _study_allowed() -> bool:
    """The study view is the owner's. The Worker (web/study-worker.js) checks the
    signed-in admin and forwards with X-Study-Key = STUDY_KEY. With no STUDY_KEY set,
    only a caller on this machine (local development) is answered."""
    import hmac
    key = os.environ.get("STUDY_KEY", "").strip()
    if key:
        return hmac.compare_digest(request.headers.get("X-Study-Key", "").strip(), key)
    # No key: never on a host. Render (which sets RENDER) proxies every request from
    # 127.0.0.1, so the address alone cannot tell a local developer from the public.
    if os.environ.get("RENDER") or os.environ.get("STUDY_REQUIRE_KEY"):
        return False
    return request.remote_addr in ("127.0.0.1", "::1")


def _study_refusal():
    """Say why only to a caller that sent a key (the Worker); everyone else gets a 404."""
    if not request.headers.get("X-Study-Key"):
        return jsonify({"error": "not found"}), 404
    if not os.environ.get("STUDY_KEY", "").strip():
        return jsonify({"error": "STUDY_KEY is not set on Render (or Render has not redeployed since it was added)."}), 503
    return jsonify({"error": "The STUDY_KEY on Render does not match the one on Cloudflare."}), 403


@app.get("/api/study/gaps")
def study_gaps_route():
    """The gap map: each relation axis, the registered sources covering it, and what
    is silent. Counts are read from the corpora (study.py)."""
    if not _study_allowed():
        return _study_refusal()
    return jsonify(study_mod.gap_map())


@app.post("/api/study")
def study_route():
    """The per-chart study ledger: every cited relation that fires, D1-D60, plus an
    optional transit moment (`transit_date` YYYY-MM-DD, `transit_time` HH:MM, in the
    natal zone). Sensitive passages are withheld unless `show_sensitive` is true."""
    if not _study_allowed():
        return _study_refusal()
    body = request.get_json(silent=True) or {}
    resp = chart()
    if isinstance(resp, tuple):
        return resp
    payload = resp.get_json()
    transit = None
    if body.get("transit_date"):
        try:
            tdt = datetime.strptime(
                f"{body['transit_date']} {body.get('transit_time') or '12:00'}", "%Y-%m-%d %H:%M")
            if not EPHE_YEAR_MIN <= tdt.year <= EPHE_YEAR_MAX:
                raise ValueError("transit year outside the ephemeris range")
            tc = compute_chart(local_dt=tdt, latitude=float(body["latitude"]),
                               longitude=float(body["longitude"]),
                               tz_name=payload.get("timezone") or "UTC")
            transit = [{"key": g.key, "rasi": g.rasi, "longitude": g.longitude} for g in tc.grahas]
        except ValueError as e:
            return jsonify({"error": f"transit: {e}"}), 400
    out = study_mod.ledger(payload, transit, show_sensitive=bool(body.get("show_sensitive")))
    out["transit_date"] = body.get("transit_date")
    return jsonify(out)


@app.post("/api/gochara")
def gochara_route():
    """Transit GEOMETRY of a moment against a natal chart (facts only).

    Takes the same birth fields as /api/chart, plus an optional transit moment
    (`transit_date` YYYY-MM-DD, `transit_time` HH:MM). With no transit moment it
    uses now (UTC). Graha longitudes are geocentric, so the transit location does
    not matter — the natal place is reused only to keep one code path.
    """
    body = request.get_json(silent=True) or {}

    missing = [f for f in ("date", "time", "latitude", "longitude")
               if body.get(f) in (None, "")]
    if missing:
        return jsonify({"error": f"Missing required field(s): {', '.join(missing)}"}), 400

    try:
        lat = float(body["latitude"])
        lon = float(body["longitude"])
    except (TypeError, ValueError):
        return jsonify({"error": "latitude and longitude must be numbers"}), 400
    if not -90 <= lat <= 90 or not -180 <= lon <= 180:
        return jsonify({"error": "latitude/longitude out of range"}), 400

    try:
        natal_dt = datetime.strptime(f"{body['date']} {body['time']}", "%Y-%m-%d %H:%M")
    except ValueError:
        return jsonify({"error": "date must be YYYY-MM-DD and time HH:MM (24h)"}), 400

    tz_name = body.get("timezone") or timezone_at(lat, lon)

    # The transit moment: a given date (in the natal timezone) or now (UTC).
    transit_date = body.get("transit_date")
    if transit_date:
        try:
            transit_dt = datetime.strptime(
                f"{transit_date} {body.get('transit_time') or '12:00'}", "%Y-%m-%d %H:%M")
        except ValueError:
            return jsonify({"error": "transit_date must be YYYY-MM-DD and transit_time HH:MM"}), 400
        transit_tz = tz_name
    else:
        # Explicit UTC (not the deprecated utcnow()): an aware UTC instant, then
        # stripped to a naive UTC wall-clock, which is what compute_chart expects
        # together with tz_name="UTC".
        transit_dt = datetime.now(ZoneInfo("UTC")).replace(second=0, microsecond=0, tzinfo=None)
        transit_tz = "UTC"

    for label, dt in (("birth", natal_dt), ("transit", transit_dt)):
        if not EPHE_YEAR_MIN <= dt.year <= EPHE_YEAR_MAX:
            return jsonify({"error": f"{label} year {dt.year} is outside the loaded "
                                     f"ephemeris range ({EPHE_YEAR_MIN}-{EPHE_YEAR_MAX})."}), 400

    try:
        natal = compute_chart(local_dt=natal_dt, latitude=lat, longitude=lon,
                              tz_name=tz_name, name=(body.get("name") or "").strip())
        transit = compute_chart(local_dt=transit_dt, latitude=lat, longitude=lon,
                                tz_name=transit_tz)
    except Exception as e:  # noqa: BLE001
        return jsonify({"error": f"Transit calculation failed: {e}"}), 500

    try:
        result = gochara.transit_geometry(
            natal_grahas=natal.to_dict()["grahas"],
            natal_lagna_rasi=natal.lagna_rasi,
            transit_grahas=transit.to_dict()["grahas"],
            transit_utc=transit.utc,
        )
    except Exception as e:  # noqa: BLE001
        return jsonify({"error": f"Transit geometry failed: {e}"}), 500

    # Sade Sati and Dhaiya dates around the transit moment (facts: Shani's sign changes).
    try:
        result.update(sadesati.shani_periods(
            result["reference"]["moon_rasi"], transit.jd_ut, tz_name, birth_jd=natal.jd_ut))
    except Exception as e:  # noqa: BLE001 — the dates are extra; never fail the transit
        result["sade_sati"] = {"error": f"Sade Sati dates failed: {e}"}
        result["dhaiya"] = {"error": f"Dhaiya dates failed: {e}"}

    return jsonify(result)


@app.post("/api/panchang")
def panchang_day():
    """Generic pañcāṅga for a civil date at a place — the five limbs + the day's
    auspicious/inauspicious windows. No horoscope needed."""
    body = request.get_json(silent=True) or {}
    missing = [f for f in ("date", "latitude", "longitude") if body.get(f) in (None, "")]
    if missing:
        return jsonify({"error": f"Missing required field(s): {', '.join(missing)}"}), 400
    try:
        lat, lon = float(body["latitude"]), float(body["longitude"])
    except (TypeError, ValueError):
        return jsonify({"error": "latitude and longitude must be numbers"}), 400
    try:
        d = datetime.strptime(body["date"], "%Y-%m-%d").date()
    except ValueError:
        return jsonify({"error": "date must be YYYY-MM-DD"}), 400
    if not EPHE_YEAR_MIN <= d.year <= EPHE_YEAR_MAX:
        return jsonify({"error": f"year {d.year} outside ephemeris range "
                                 f"({EPHE_YEAR_MIN}-{EPHE_YEAR_MAX})."}), 400
    tz_name = body.get("timezone") or timezone_at(lat, lon)
    try:
        pan = panchang.panchanga(d, lat, lon, tz_name)
        masa = panchang_masa.amanta_masa(d, tz_name)
        sank = panchang_masa.sankranti_on(d, tz_name)
        pan["festivals"] = festivals_mod.festivals_for_day(pan, masa, sank, tz_name)
    except shadbala_context.ShadbalaUnavailable as e:
        return jsonify({"error": str(e)}), 422
    except Exception as e:  # noqa: BLE001
        return jsonify({"error": f"Pañcāṅga failed: {e}"}), 500
    pan["masa"] = {"name": masa["name"], "name_hi": masa["name_hi"],
                   "index": masa["index"], "adhika": masa["adhika"]}
    pan["festival_note"] = festivals_mod.CONVENTION
    for _k in ("_moon_sign", "_jd_rise", "_jd_set", "_jd_next", "_jd_moonrise"):
        pan.pop(_k, None)
    return jsonify(pan)


@app.post("/api/muhurta")
def muhurta_for_day():
    """The time-windows of one day at one place, for a ceremony: the five limbs
    at sunrise, the windows the almanac avoids, the clear windows, the kāla a
    given ceremony is traditionally kept in, and the day's cautions. No birth
    chart. `latitude`, `longitude`, `date` (YYYY-MM-DD); optional `timezone`,
    `ritual` (a catalogue key)."""
    body = request.get_json(silent=True) or {}
    missing = [f for f in ("latitude", "longitude", "date") if body.get(f) in (None, "")]
    if missing:
        return jsonify({"error": f"Missing required field(s): {', '.join(missing)}"}), 400
    try:
        lat, lon = float(body["latitude"]), float(body["longitude"])
        d = datetime.strptime(str(body["date"]), "%Y-%m-%d").date()
    except (TypeError, ValueError):
        return jsonify({"error": "latitude/longitude must be numbers and date YYYY-MM-DD"}), 400
    if not EPHE_YEAR_MIN <= d.year <= EPHE_YEAR_MAX:
        return jsonify({"error": f"year outside ephemeris range ({EPHE_YEAR_MIN}-{EPHE_YEAR_MAX})."}), 400
    tz_name = body.get("timezone") or timezone_at(lat, lon)
    try:
        out = muhurta_mod.day_muhurta(d, lat, lon, tz_name, (body.get("ritual") or None))
        masa = panchang_masa.amanta_masa(d, tz_name)
        sank = panchang_masa.sankranti_on(d, tz_name)
        pan = panchang.panchanga(d, lat, lon, tz_name)
        out["festivals"] = festivals_mod.festivals_for_day(pan, masa, sank, tz_name)
        out["masa"] = {"name": masa["name"], "name_hi": masa["name_hi"], "adhika": bool(masa.get("adhika"))}
        # The same fortnight by the pūrṇimānta reckoning of the north: its dark half carries the next month's name.
        if out["panchang"]["tithi"]["paksha"] != "śukla" and not masa.get("adhika"):
            nxt_i = (masa["index"] + 1) % 12
            out["masa"]["purnimanta"] = panchang_masa.AMANTA_MONTHS[nxt_i]
            out["masa"]["purnimanta_hi"] = panchang_masa.AMANTA_MONTHS_HI[nxt_i]
    except shadbala_context.ShadbalaUnavailable as e:
        return jsonify({"error": f"The Sun does not rise or set there on that date: {e}"}), 422
    except Exception as e:  # noqa: BLE001
        return jsonify({"error": f"Muhūrta failed: {e}"}), 500
    return jsonify(out)


@app.post("/api/panchang/observances")
def panchang_observances():
    """A month of the religious calendar for a PLACE — no birth chart involved:
    each day's tithi, nakṣatra, vāra and māsa at sunrise, the festivals and
    recurring observances that fall on it, and the day's muhūrta windows.
    `latitude`, `longitude`, `year`, `month`; `timezone` optional."""
    import calendar as _calmod
    body = request.get_json(silent=True) or {}
    missing = [f for f in ("latitude", "longitude", "year", "month") if body.get(f) in (None, "")]
    if missing:
        return jsonify({"error": f"Missing required field(s): {', '.join(missing)}"}), 400
    try:
        lat, lon = float(body["latitude"]), float(body["longitude"])
        year, month = int(body["year"]), int(body["month"])
    except (TypeError, ValueError):
        return jsonify({"error": "latitude/longitude/year/month must be numbers"}), 400
    if not 1 <= month <= 12 or not EPHE_YEAR_MIN <= year <= EPHE_YEAR_MAX:
        return jsonify({"error": "month must be 1-12 and the year inside the ephemeris range"}), 400
    tz_name = body.get("timezone") or timezone_at(lat, lon)
    days = []
    for dd in range(1, _calmod.monthrange(year, month)[1] + 1):
        d = datetime(year, month, dd).date()
        try:
            pan = panchang.panchanga(d, lat, lon, tz_name)
            masa = panchang_masa.amanta_masa(d, tz_name)
            sank = panchang_masa.sankranti_on(d, tz_name)
            fests = festivals_mod.festivals_for_day(pan, masa, sank, tz_name)
        except Exception:  # noqa: BLE001
            continue
        days.append({"date": d.isoformat(),
                     "tithi": pan["tithi"]["name"], "tithi_hi": pan["tithi"]["name_hi"],
                     "tithi_end": pan["tithi"]["end"], "paksha": pan["tithi"]["paksha"],
                     "nakshatra": pan["nakshatra"]["name"], "nakshatra_hi": pan["nakshatra"]["name_hi"],
                     "vara": pan["vara"]["name"], "vara_hi": pan["vara"]["name_hi"],
                     "masa": masa["name"], "masa_hi": masa["name_hi"],
                     "festivals": fests, "windows": pan["windows"]})
    return jsonify({"year": year, "month": month, "timezone": tz_name, "days": days,
                    "festival_note": festivals_mod.CONVENTION})


@app.post("/api/panchang/calendar")
def panchang_calendar():
    """Chart-tailored month: for each day, an auspiciousness score (tārā-bala +
    candra-bala + Moon-transit + day-quality) for a specific birth chart, ready to
    tint a heatmap. Birth fields as /api/chart, plus `year` and `month`; the
    pañcāṅga place defaults to the birth place (override with cur_latitude/…)."""
    import calendar as _calmod
    body = request.get_json(silent=True) or {}
    missing = [f for f in ("date", "time", "latitude", "longitude", "year", "month")
               if body.get(f) in (None, "")]
    if missing:
        return jsonify({"error": f"Missing required field(s): {', '.join(missing)}"}), 400
    try:
        lat, lon = float(body["latitude"]), float(body["longitude"])
        year, month = int(body["year"]), int(body["month"])
    except (TypeError, ValueError):
        return jsonify({"error": "latitude/longitude/year/month must be numbers"}), 400
    if not 1 <= month <= 12:
        return jsonify({"error": "month must be 1-12"}), 400
    try:
        natal_dt = datetime.strptime(f"{body['date']} {body['time']}", "%Y-%m-%d %H:%M")
    except ValueError:
        return jsonify({"error": "date must be YYYY-MM-DD and time HH:MM (24h)"}), 400
    if not EPHE_YEAR_MIN <= natal_dt.year <= EPHE_YEAR_MAX or not EPHE_YEAR_MIN <= year <= EPHE_YEAR_MAX:
        return jsonify({"error": f"year outside ephemeris range ({EPHE_YEAR_MIN}-{EPHE_YEAR_MAX})."}), 400
    tz_name = body.get("timezone") or timezone_at(lat, lon)
    plat = float(body.get("cur_latitude", lat))
    plon = float(body.get("cur_longitude", lon))
    ptz = body.get("cur_timezone") or (timezone_at(plat, plon) if body.get("cur_latitude") else tz_name)
    try:
        natal = compute_chart(local_dt=natal_dt, latitude=lat, longitude=lon, tz_name=tz_name)
    except Exception as e:  # noqa: BLE001
        return jsonify({"error": f"Birth chart failed: {e}"}), 500
    moon = next(g for g in natal.grahas if g.key == "moon")
    birth = {"moon_nak": moon.nakshatra.index, "moon_sign": moon.rasi,
             "lagna_sign": natal.lagna_rasi}
    birth_jd = natal.jd_ut
    nak_frac = moon.nakshatra.fraction
    days = []
    for dd in range(1, _calmod.monthrange(year, month)[1] + 1):
        d = datetime(year, month, dd).date()
        try:
            pan = panchang.panchanga(d, plat, plon, ptz)
            # The running Viṁśottarī lords on this day (mahā + antar) drive the
            # daśā-fit component; noon-UT is well inside a daśā period's span.
            as_of = swe.julday(year, month, dd, 12.0, swe.GREG_CAL)
            lords = running_lords(birth_jd, birth["moon_nak"], nak_frac, as_of,
                                  year_days=DEFAULT_YEAR_DAYS, depth=2)
            birth["dasha_maha"] = lords[0] if lords else None
            birth["dasha_antar"] = lords[1] if len(lords) > 1 else None
            sc = panchang_score.score_day(pan, birth)
            masa = panchang_masa.amanta_masa(d, ptz)
            sank = panchang_masa.sankranti_on(d, ptz)
            fests = festivals_mod.festivals_for_day(pan, masa, sank, ptz)
        except shadbala_context.ShadbalaUnavailable:
            continue
        except Exception:  # noqa: BLE001
            continue
        days.append({"date": d.isoformat(), "score": sc["score"], "band": sc["band"],
                     "tithi": pan["tithi"]["name"], "tithi_hi": pan["tithi"]["name_hi"],
                     "tithi_end": pan["tithi"]["end"], "paksha": pan["tithi"]["paksha"],
                     "nakshatra": pan["nakshatra"]["name"], "nakshatra_hi": pan["nakshatra"]["name_hi"],
                     "vara": pan["vara"]["name"], "vara_hi": pan["vara"]["name_hi"],
                     "yoga": pan["yoga"]["name"], "yoga_hi": pan["yoga"]["name_hi"],
                     "masa": masa["name"], "masa_hi": masa["name_hi"],
                     "festivals": fests,
                     "windows": pan["windows"], "detail": sc})
    return jsonify({"year": year, "month": month, "days": days,
                    "festival_note": festivals_mod.CONVENTION,
                    "birth": {"moon_nakshatra": moon.nakshatra.name_iast,
                              "moon_sign": moon.rasi, "lagna_sign": natal.lagna_rasi}})


@app.post("/api/dasha")
def dasha():
    """A single daśā system's tree, from Moon-nakṣatra data the client already has.

    Avoids recomputing the whole chart when the user switches daśā system.
    """
    body = request.get_json(silent=True) or {}
    system_key = body.get("system", "vimshottari")
    if system_key not in VALID_DASHAS:
        return jsonify({"error": f"Unknown or unvalidated daśā system '{system_key}'"}), 400
    try:
        birth_jd = float(body["jd_ut"])
        nak_index = int(body["moon_nakshatra_index"])
        nak_fraction = float(body["moon_nakshatra_fraction"])
        moon_longitude = float(body["moon_longitude"])
    except (KeyError, TypeError, ValueError):
        return jsonify({"error": "need jd_ut, moon_nakshatra_index, "
                                 "moon_nakshatra_fraction, moon_longitude"}), 400
    tz_name = body.get("timezone") or "UTC"
    positions = lagna = None
    if system_key in (chara_parashara.KEY, drig_dasha.KEY):
        # A Dasha of signs from the Lagn: it needs each planet's sign.
        try:
            positions = {k: int(v) for k, v in (body.get("positions") or {}).items()}
            lagna = int(body["lagna"])
            ok = (set(positions) >= {"sun", "moon", "mars", "mercury", "jupiter",
                                     "venus", "saturn", "rahu", "ketu"}
                  and all(0 <= v < 12 for v in positions.values()) and 0 <= lagna < 12)
        except (KeyError, TypeError, ValueError):
            ok = False
        if not ok:
            return jsonify({"error": "need positions (planet -> sign 0-11) and lagna"}), 400
    try:
        out = _dasha_variants(system_key, birth_jd, nak_index, nak_fraction,
                              moon_longitude, tz_name, _now_jd(),
                              positions=positions, lagna=lagna)
    except Exception as e:  # noqa: BLE001
        return jsonify({"error": f"Daśā calculation failed: {e}"}), 500
    return jsonify(out)



@app.post("/api/patrika/marks")
def patrika_marks():
    """The Vikram year and the Sun's sidereal place at each Dasha start (patrika.py).

    Body: {"timezone": "Asia/Kolkata", "times": ["YYYY-MM-DD HH:MM", ...]} in the chart's own zone.
    """
    body = request.get_json(silent=True) or {}
    times = body.get("times") or []
    if not isinstance(times, list) or not times or len(times) > 400:
        return jsonify({"error": "need times: a list of 1-400 'YYYY-MM-DD HH:MM'"}), 400
    try:
        tz = body.get("timezone") or "UTC"
        ZoneInfo(tz)
        return jsonify({"marks": patrika.marks([str(t) for t in times], tz)})
    except Exception as e:  # noqa: BLE001
        return jsonify({"error": f"Could not compute the marks: {e}"}), 400


@app.post("/api/match")
def match_kootas():
    """The eight Kootas of Muhurta Cintamani ch.6 for two sidereal Moon longitudes (ashtakoota.py).

    Body: {"bride_moon": 0-360, "groom_moon": 0-360}. Only the two numbers travel: no birth details.
    """
    body = request.get_json(silent=True) or {}
    try:
        b, g = float(body["bride_moon"]), float(body["groom_moon"])
        if not (0 <= b < 360 and 0 <= g < 360):
            raise ValueError("out of range")
    except Exception:  # noqa: BLE001
        return jsonify({"error": "need bride_moon and groom_moon: sidereal longitudes, 0 to 360"}), 400
    out = ashtakoota.match(b, g)
    try:        # a separate method, never added to the Kootas: the ten Poruthams of Kalaprakasika ch.13
        import porutham
        out["porutham"] = porutham.match(b, g)
    except Exception as e:  # noqa: BLE001
        out["porutham"] = {"error": str(e)}
    return jsonify(out)


@app.post("/api/match/muhurta")
def match_muhurta():
    """Marriage Muhurta by Muhurta Cintamani ch.6 (vivaha.py): a range of days, or one day in full.

    Body: {"latitude", "longitude", "timezone"?, "from": "YYYY-MM-DD", "days": 1-190} for the list,
    or {"date": "YYYY-MM-DD"} in place of from/days for one day with its rising signs.
    Optional "bride" / "groom": {"moon": sidereal longitude, "lagna_sign": 0-11}. No birth details travel.
    """
    import vivaha
    body = request.get_json(silent=True) or {}
    try:
        lat, lon = float(body["latitude"]), float(body["longitude"])
        one = body.get("date")
        d = datetime.strptime(str(one or body["from"]), "%Y-%m-%d").date()
        days = 1 if one else int(body.get("days") or 90)
        if not (-66 <= lat <= 66 and -180 <= lon <= 180):
            raise ValueError("place out of range")
    except Exception:  # noqa: BLE001
        return jsonify({"error": "need latitude, longitude and a date (YYYY-MM-DD) as `from` or `date`"}), 400
    if not EPHE_YEAR_MIN <= d.year <= EPHE_YEAR_MAX - 1:
        return jsonify({"error": f"year outside ephemeris range ({EPHE_YEAR_MIN}-{EPHE_YEAR_MAX})."}), 400
    tz_name = body.get("timezone") or timezone_at(lat, lon)

    def person(p):
        if not isinstance(p, dict):
            return None
        out = {}
        try:
            if p.get("moon") is not None and 0 <= float(p["moon"]) < 360:
                out["moon"] = float(p["moon"])
            if p.get("lagna_sign") is not None and 0 <= int(p["lagna_sign"]) < 12:
                out["lagna_sign"] = int(p["lagna_sign"])
        except (TypeError, ValueError):
            return None
        return out or None
    try:
        b, g = person(body.get("bride")), person(body.get("groom"))
        out = vivaha.day(d, lat, lon, tz_name, b, g) if one else vivaha.screen(d, days, lat, lon, tz_name, b, g)
    except Exception as e:  # noqa: BLE001
        return jsonify({"error": f"Could not compute the Muhurta: {e}"}), 400
    return jsonify({"muhurta": out})


@app.post("/api/match/rank")
def match_rank():
    """The best 1-50 partners among listed kundlis by the plain 36-Guna total (ashtakoota.rank).

    Called by the devashaa Worker (web/kmatch-worker.js), which holds the listings in D1. Body:
    {"seeker_moon": 0-360, "seeker_role": "bride"|"groom", "candidates": [{"id", "moon"}], "n": 1-50}.
    Only Moon longitudes and opaque ids travel: no names, no birth details. Nothing is stored.
    """
    body = request.get_json(silent=True) or {}
    try:
        seeker = float(body["seeker_moon"])
        role = body["seeker_role"]
        cands = [{"id": str(c["id"])[:40], "moon": float(c["moon"])} for c in body["candidates"]]
        n = int(body.get("n", 3))
        if not (0 <= seeker < 360) or role not in ("bride", "groom") or len(cands) > 20000 \
                or any(not (0 <= c["moon"] < 360) for c in cands):
            raise ValueError("bad input")
    except Exception:  # noqa: BLE001
        return jsonify({"error": "need seeker_moon, seeker_role (bride|groom) and candidates [{id, moon}]"}), 400
    return jsonify(ashtakoota.rank(seeker, role, cands, n))


@app.post("/api/varshaphal")
def varshaphal_route():
    """Tājika annual chart — calculation layer only (see varshaphal.py). Body:
    the birth fields, optional `year`, and optional `place_*` overrides for the
    place of residence (the text casts the varṣa chart where the native IS)."""
    body = request.get_json(silent=True) or {}
    missing = [f for f in ("date", "time", "latitude", "longitude") if body.get(f) in (None, "")]
    if missing:
        return jsonify({"error": f"Missing required field(s): {', '.join(missing)}"}), 400
    try:
        lat, lon = float(body["latitude"]), float(body["longitude"])
        local_dt = datetime.strptime(f"{body['date']} {body['time']}", "%Y-%m-%d %H:%M")
        year = int(body["year"]) if body.get("year") not in (None, "") else None
    except (TypeError, ValueError):
        return jsonify({"error": "bad latitude/longitude/date/time/year"}), 400
    tz_name = body.get("timezone") or timezone_at(lat, lon)
    p_lat = float(body.get("place_latitude") or lat)
    p_lon = float(body.get("place_longitude") or lon)
    p_tz = body.get("place_timezone") or tz_name
    try:
        natal = compute_chart(local_dt=local_dt, latitude=lat, longitude=lon, tz_name=tz_name, name="")
        out = varshaphal.build(natal, year, p_lat, p_lon, p_tz, _now_jd(), local_dt)
        # the site's own month-by-month reading over this varṣa, for the panel to
        # lay beside the Mudda periods — synthesis tier, labelled as such
        try:
            m = matrix.build(natal)
            start = datetime.strptime(out["pravesha"]["local"][:10], "%Y-%m-%d").date()
            tl = matrix.timeline(natal, m, start, 12)
            out["projection"] = {"steps": [{"date": st["date"], "overall": st["overall"], "themes": st["themes"],
                                            "maha": st["maha"], "antar": st["antar"]} for st in tl["steps"]],
                                 "themeNames": {t["key"]: t["name"] for t in m["themes"]},
                                 "tier": "synthesis", "note": tl.get("note")}
        except Exception as e:  # noqa: BLE001
            out["projection"] = {"error": f"projection unavailable: {e}"}
    except Exception as e:  # noqa: BLE001
        return jsonify({"error": f"Varṣaphala failed: {e}"}), 500
    if body.get("lang") == "hi":
        # Hindi mode is all Hindi (owner 2026-12-16): our Hindi of the registered passages, labelled.
        import hi_passages
        hi_passages.swap(out)
    return jsonify(out)


if __name__ == "__main__":
    # Local dev only — production runs under gunicorn (see Dockerfile).
    # use_reloader=False is deliberate. On this machine the venv is based on the
    # anaconda3 install, and Werkzeug's reloader respawns the app under the BASE
    # interpreter rather than the venv's — which loses pyswisseph's configured
    # ephemeris path and silently drops every chart onto the Moshier fallback.
    # The /api/health probe catches it, but the reloader is not worth the trap.
    port = int(os.environ.get("PORT", 5174))
    app.run(host="127.0.0.1", port=port, debug=True, use_reloader=False)
