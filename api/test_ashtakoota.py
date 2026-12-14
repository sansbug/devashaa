"""Muhūrta Cintāmaṇi ch.6, the eight Kootas: the extracts, the printed tables and a pair worked by hand."""
import re

import ashtakoota as A
import ashtakoota_rules as R


def test_classes_cover_all_27():
    assert len(R.YONI_OF_NAK) == 27 and sorted(R.GANA_OF_NAK) == list(range(27)) and sorted(R.NADI_OF_NAK) == list(range(27))
    for table in (R.GANA_OF_NAK, R.NADI_OF_NAK):
        counts = {}
        for v in table.values():
            counts[v] = counts.get(v, 0) + 1
        assert set(counts.values()) == {9}
    for y in R.YONI_ORDER:
        assert R.YONI_OF_NAK.count(y) == (1 if y == "nakula" else 2), y   # Nakula's other is Abhijit


def test_points_add_to_36():
    assert sum(m for _, m, _ in R.KOOTAS) == 36


def test_maitri_speculum_follows_one_scale_and_the_note_differs():
    for i, a in enumerate(R.SEVEN):
        for j, b in enumerate(R.SEVEN):
            want = 5 if a == b else R.MAITRI_SPECULUM_SCALE[tuple(sorted((A._relation(a, b), A._relation(b, a))))]
            assert R.MAITRI_PRINTED[i][j] == want, (a, b)
    assert R.MAITRI_NOTE_SCALE[("E", "F")] == 2 and R.MAITRI_SPECULUM_SCALE[("E", "F")] == 1


def test_yoni_printed_table_and_its_declared_faults():
    n = len(R.YONI_ORDER)
    for i in range(n):
        assert R.YONI_PRINTED[i][i] == 4
    for a, b in R.MAHAVAIRA:
        i, j = R.YONI_ORDER.index(a), R.YONI_ORDER.index(b)
        assert R.YONI_PRINTED[j][i] in (0, None) and (R.YONI_PRINTED[i][j] == 0 or (a, b) == ("ashwa", "mahisha"))
    # the two rows read one cell to the left agree with their mirror cells, bar Vyaghra with Mriga
    for row in ("mahisha", "vyaghra"):
        i = R.YONI_ORDER.index(row)
        assert R.YONI_PRINTED[i][0] is None
        off = [R.YONI_ORDER[j] for j in range(1, n) if R.YONI_PRINTED[i][j] != R.YONI_PRINTED[j][i]]
        assert off == ([] if row == "mahisha" else ["mriga"]), (row, off)


def test_a_pair_worked_by_hand():
    # bride: Moon at 5° Aries (Ashwini 2). groom: Moon at 15° Taurus (Rohini 2).
    r = A.match(5.0, 45.0)
    pts = {k["key"]: k["points"] for k in r["kootas"]}
    assert pts == {"varna": 0, "vashya": 2, "tara": 1.5, "yoni": 2, "maitri": 3, "gana": 6, "bhakoot": 0, "nadi": 8}
    assert r["total"] == 22.5 and r["max"] == 36
    assert r["band"]["key"] == "middling" and r["band"]["note"] is R.NOTES["bands_bad_bhakoot"]
    ex = {e["key"]: e["status"] for e in r["exceptions"]}
    assert ex["varna_lords"] == "met"                   # Venus (Brahmin) over Mars (Kshatriya)
    assert ex["bhakoot_tara"] == "not_met"              # one Tara count is 7
    assert ex["bhakoot_lords_friends"] == "not_met"     # Mars and Venus are neutral to each other
    assert r["total"] == sum(pts.values())              # an exception never changes the total


def test_flags_fire_where_the_book_is_faulty():
    # Mahisha bride (Hasta) with Ashwa groom (Ashwini): great enemies, printed 1 the other way.
    y = {k["key"]: k for k in A.match(165.0, 5.0)["kootas"]}["yoni"]
    assert y["points"] == 0 and y["great_enemies"]
    y = {k["key"]: k for k in A.match(5.0, 165.0)["kootas"]}["yoni"]
    assert y["points"] == 0 and y["flags"]              # the printed 1 is overruled by the note
    v = {k["key"]: k for k in A.match(290.0, 5.0)["kootas"]}["vashya"]   # Capricorn 20°, 2nd half
    assert v["bride"]["key"] == "jalachara" and v["flags"]
    m = {k["key"]: k for k in A.match(95.0, 65.0)["kootas"]}["maitri"]  # Moon (Cancer) and Mercury (Gemini)
    assert m["points"] == 1 and m["note_points"] == 2 and m["flags"]


def test_same_nakshatra_different_pada_meets_v37():
    r = A.match(41.0, 50.0)            # both Rohini, Padas 1 and 4, one sign
    ex = {e["key"]: e["status"] for e in r["exceptions"]}
    assert {k["key"]: k for k in r["kootas"]}["nadi"]["defect"]
    assert ex["nadi_one_nak_two_padas"] == "met" and ex["nadi_one_sign_two_nak"] == "not_met"


def test_every_citation_and_sensitive_mark():
    for v, e in R.VERSES.items():
        assert e["citation"] == f"Muhūrta Cintāmaṇi 6.{v}" and e["page"] and e["sanskrit"]["page"]
    assert {v for v, e in R.VERSES.items() if e["sensitive"]} == {30, 31, 34}


def _ours(r):
    yield r["readings"]["en"]
    yield r["silent"]["en"]
    for k in r["kootas"]:
        yield k["note"]["en"]
        for f in k["flags"]:
            yield f["en"]
    for e in r["exceptions"]:
        yield e["condition"]["en"]
        yield e["why"]["en"]
    for v in R.VERSES.values():
        yield v["gist"]["en"]


def test_sentence_style():
    for lon_b in range(0, 360, 7):
        for lon_g in (3.0, 101.0, 200.0, 287.0):
            for s in _ours(A.match(lon_b + 0.5, lon_g)):
                assert ";" not in s and "—" not in s and "–" not in s and " - " not in s, s
                for sent in re.split(r"(?<=[.!?])\s+", s.strip()):
                    assert len(sent.split()) <= 25, sent


def test_rank_uses_the_plain_total_and_keeps_the_roles():
    cands = [{"id": f"c{i}", "moon": (i * 7.3) % 360} for i in range(60)]
    r = A.rank(5.0, "bride", cands, 3)
    assert r["considered"] == 60 and len(r["top"]) == 3 and r["rank_by"] == "total"
    for t in r["top"]:   # the rank's total is exactly match()'s total, with the seeker as the bride
        c = next(c for c in cands if c["id"] == t["id"])
        assert t["total"] == A.match(5.0, c["moon"])["total"]
    every = A.rank(5.0, "bride", cands, 10)["top"]
    keys = [(-t["total"], -t["kootas"]["nadi"], -t["kootas"]["bhakoot"]) for t in every]
    assert keys == sorted(keys)
    assert max(A.match(5.0, c["moon"])["total"] for c in cands) == every[0]["total"]
    g = A.rank(45.0, "groom", [{"id": "b", "moon": 5.0}], 1)["top"][0]
    assert g["total"] == A.match(5.0, 45.0)["total"] == 22.5     # the hand-worked pair, seeker as groom
