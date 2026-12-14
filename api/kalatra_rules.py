"""
The 7th-house (Kalatra-bhāva) chapters of two classical texts, as chart tests.
CLASSICAL tier, each text on its own tier, never blended with BPHS or with each other.

  * Phaladīpikā of Mantreśvara, Adhyāya 10 ("the Kalatra-Bhava or the 7th house"), ślokas 1-15.
    V. Subrahmanya Sastri's translation, 2nd ed. 1950, printed pp.105-110
    (`phaladeepika-2nd-ed-1950-by-v-subrahmanya-sastri-text.pdf`, PDF page = printed + 35).
  * Jātaka Pārijāta of Vaidyanātha Dīkṣita, Adhyāya 14 ("The effects of the 7th, 8th and the 9th
    bhavas"), the 7th-house part: ślokas 1-47. V. Subrahmanya Sastri's translation, printed pp.845-869
    (`455383441-kupdf-net-jataka-parijata-vol-1-3-pdf.pdf`, PDF page = printed + 10). Ślokas 34-37
    stand under the text's own heading for joining the charts of bride and groom.

Read on 2026-12-14 from the PAGE IMAGES (pypdfium2 renders), every registered verse. The scans' text
layers were used only to find the pages. ⚠ They are not safe: JP 14.41's text layer reads "in the 6th"
where the page (and its Sanskrit, पञ्चमे) has "in the 5th".

THE GISTS ARE OURS: a rendering of the translation in the site's sentence style, per
docs/classical-sources-policy.md §4-5. The Sanskrit is not re-translated. "Wife" is rendered "spouse"
except where the verse itself separates a man's chart from a woman's.

SENSITIVE (shown whole, and only when the reader asks): every verse that names a death or loss of a
spouse, childlessness, a spouse's character or fidelity. That is most of both chapters. A verse is
sensitive as a WHOLE: its favourable half is held with it, never cut out and shown alone.

LEFT OUT OF A REGISTERED VERSE, and named in its `left_out` line: a count of wives or partners, a caste
verdict on a spouse ("base-born"; policy §5 drops caste verdicts), a clause on sexual appetite.

NOT REGISTERED AT ALL (see NOT_REGISTERED): verses that are only a count of wives, verses on sexual
conduct or anatomy, verses whose every condition needs strength, combustion or a Vaiśeṣikāṁśa, verses
that DATE a spouse's death (CLAUDE.md rule 2), and JP 14.32's marriage age (it gives the 9th to the
20th year of life: the text's own time, not shown as a date for a reader today).

HOW A CONDITION IS READ (declared, the same throughout; see kalatra.py):
  * houses are whole-sign from the Lagn; "aspected" = a FULL graha dṛṣṭi; the nodes cast none;
  * benefic / malefic = the site's standing natural classing (BPHS ch.3 v.11; the Moon by her phase).
    These two texts' own lists are not registered;
  * a "benefic sign" is owned by Mercury, Jupiter, Venus or the Moon; a "malefic sign" by the Sun,
    Mars or Saturn (ours);
  * "varga" is read as the rāśi or the navāṁśa, and the line says which one fired (ours);
  * strength, combustion ("eclipsed by the Sun"), drekkāṇa names and the Vaiśeṣikāṁśas are NOT
    evaluated: a clause that needs one is skipped and the verse's note says so.
"""
PD = {"id": "phaladipika", "text": "Phaladīpikā", "author": "Mantreśvara", "date": "~13th c. CE",
      "translator": "V. Subrahmanya Sastri", "edition": "2nd ed., 1950", "tier": "classical",
      "chapter": "Adhyāya 10, the 7th house"}
JP = {"id": "jataka_parijata", "text": "Jātaka Pārijāta", "author": "Vaidyanātha Dīkṣita", "date": "~15th c. CE",
      "translator": "V. Subrahmanya Sastri", "tier": "classical",
      "chapter": "Adhyāya 14, the 7th house (ślokas 1-47)"}
SOURCES = {"pd": PD, "jp": JP}

N_STRENGTH = "A clause of this verse depends on a planet's strength. Strength is not assessed here."
N_COMBUST = "A clause of this verse depends on a planet being eclipsed by the Sun. That is not assessed here."
N_FULL = "Only full aspects are counted."
N_VARGA = "The verse says varga. It is read here as the Raashi or the Navamsha, and the line says which."
N_ROLE = "The verse separates a man's chart from a woman's. Each line says whose chart it is for."


def _v(src, n, page, gist, sensitive=False, left_out="", notes=()):
    name = SOURCES[src]["text"]
    ch = 10 if src == "pd" else 14
    off = 35 if src == "pd" else 10
    first = int(str(page).split("-")[0])
    return {"id": f"{src}.{n}", "src": src, "verse": str(n), "citation": f"{name} {ch}.{n}",
            "page": str(page), "pdf_page": first + off, "sensitive": sensitive, "gist": gist,
            "left_out": left_out, "notes": list(notes), "confidence": "page_image"}


VERSES = {v["id"]: v for v in [
    # ── Phaladīpikā, Adhyāya 10 ────────────────────────────────────────────────
    _v("pd", 1, 105,
       "The 5th and 7th houses are counted from the Lagn or from the Moon. They do well when the 9th lord, benefics "
       "or their own lords occupy or aspect them. Otherwise they bear no fruit. The spouse is lost when malefics "
       "hold the 12th, 4th and 8th from Venus. The same follows when malefics hem Venus in, join it or aspect it.",
       sensitive=True, notes=[N_FULL, "Only the 7th house is tested here, from the Lagn and from the Moon."]),
    _v("pd", 2, 105,
       "The 7th lord in the 5th house means the loss of the spouse or no children. The loss is certain when the "
       "5th or the 8th lord is in the 7th. A weak Moon in the 5th with malefics in the 12th, 7th and 1st means "
       "no spouse and no children. The Sun and Rahu in the 7th mean wealth lost through women.",
       sensitive=True, notes=[N_STRENGTH]),
    _v("pd", 3, 106,
       "The spouse dies when Venus is in Scorpio as the 7th house, or Mercury in Taurus as the 7th. The same "
       "follows when Jupiter is in the 7th in its fall, or Saturn or Mars is in Pisces as the 7th. Saturn and "
       "Mars in Cancer as the 7th give a chaste, fortunate and beautiful spouse.", sensitive=True),
    _v("pd", 4, 106,
       "The spouse is lost when the 7th house or its lord is joined, aspected or hemmed in by malefics. The same "
       "follows when the lord is in its fall, in an enemy's sign or eclipsed by the Sun. Venus with a malefic in "
       "the 7th, 5th or 9th means no spouse, or a spouse with a disabled limb. Venus in a varga of Mars or "
       "Saturn, or aspected by them, means a liaison with another person's spouse.",
       sensitive=True, notes=[N_COMBUST, N_FULL, N_VARGA]),
    _v("pd", 5, 107,
       "Venus and the Moon opposite Mars and Saturn mean no spouse or no children.",
       sensitive=True, left_out="The rest of the verse counts wives. That count is not carried."),
    _v("pd", 6, 107,
       "A benefic and strong 7th lord gives a good-natured partner and good children. Even a malefic does good "
       "to the spouse when it is in the 7th as its own lord. Benefics in the 7th do good, unless they rule the "
       "6th, 8th or 12th house.",
       left_out="The verse opens with a count of partners from the planets in the 7th. That count is not carried.",
       notes=[N_STRENGTH]),
    _v("pd", 7, 108,
       "Malefics in or aspecting the 2nd and 7th houses mean the loss of the wife. Malefic aspects make it "
       "certain. The same is read for the husband from the 7th and 8th houses of a woman's chart. Benefics in or "
       "aspecting those two houses make the couple lucky and comfortable.",
       sensitive=True, notes=[N_FULL, N_ROLE]),
    _v("pd", 8, 108,
       "The Moon with Saturn in the 7th of a woman's chart means she marries again. In a man's chart it means no "
       "wife or no children. Malefics in their fall or in an enemy's sign in the 7th, 8th or 2nd mean the death "
       "of the wife or the husband.", sensitive=True, notes=[N_ROLE]),
    _v("pd", 10, "108-109",
       "The spouse has every happiness and has children in two cases. One is when Jupiter aspects the lords of "
       "the 2nd, 7th and 12th and they sit in an angle or a trine. The other is when benefics hold the 2nd, 7th "
       "and 11th counted from the 7th lord.", notes=[N_FULL]),
    _v("pd", 11, 109,
       "Take the Raashi and the Navamsha of the 1st lord and of the 7th lord. The spouse's Moon sign is a sign in "
       "trine to one of them. It may also be the exaltation or fall sign of those two lords. It may also be the "
       "sign with the most points in the Moon's Ashtakavarg."),
    _v("pd", 12, 109,
       "The marriage may come when Venus or the 7th lord passes through a sign in trine to the Raashi or Navamsha "
       "of the Lagn lord.",
       left_out="The verse's first half gives the direction of the spouse's country by the strongest of three planets. "
                "Strength is not assessed, so it is not carried."),
    _v("pd", 13, 109,
       "A spouse may be gained in the Dasha of a planet in the 7th, of one aspecting the 7th, or of the 7th lord. "
       "It may also come when the Lagn lord passes through the sign of the 7th house.", notes=[N_FULL]),
    _v("pd", 14, 110,
       "Take the stronger of the lords of the Raashi and Navamsha that hold the 7th lord. Or take the stronger of "
       "Venus and the Moon. In that planet's Dasha, the marriage may come when Jupiter passes a sign in trine to "
       "the Raashi or Navamsha of the 7th lord.",
       notes=["The verse takes the stronger of each pair. Strength is not assessed, so both are listed."]),
    _v("pd", 15, 110,
       "The spouse is lost when two things hold together. The 7th lord is in an enemy's sign or its fall, or "
       "eclipsed, or aspected by malefics. And the 7th house is joined or aspected by malefics.",
       sensitive=True, notes=[N_COMBUST, N_FULL]),

    # ── Jātaka Pārijāta, Adhyāya 14 ────────────────────────────────────────────
    _v("jp", 1, 845,
       "Journeys, children, the spouse and enjoyment are all read from the 7th house. Venus in the 7th, or the "
       "7th lord with Rahu or Ketu, makes an adulterer. This does not follow when the 7th is a benefic sign that "
       "Jupiter occupies or aspects.", sensitive=True, notes=[N_FULL]),
    _v("jp", 2, 846,
       "The 7th house gives only middling results when three things hold for its lord. It is in the 6th, 8th or "
       "12th, in a malefic sign, and joined or aspected by a malefic. With these conditions reversed its results are wholly good. The 7th "
       "lord in a benefic sign, joined or aspected by a benefic, brings the white umbrella of high authority.",
       left_out="One clause of the verse is about sexual appetite. It is not carried.", notes=[N_FULL]),
    _v("jp", 4, 848,
       "The lords of the 10th, 2nd and 7th together in the 10th mean affairs outside the marriage. The lords of "
       "the 5th, 9th and 7th in the 6th, 8th or 12th, with a malefic aspecting the 5th, mean no children.",
       sensitive=True, left_out="The verse's last two clauses count women and wives. They are not carried.", notes=[N_FULL]),
    _v("jp", 5, 848,
       "Venus and Mars in the 7th mean no spouse. The same follows when they are in the 9th and the 5th. "
       "Malefics in the 1st, 7th and 12th with a weak Moon in the 5th mean a childless marriage or no spouse.",
       sensitive=True, left_out="One clause counts sons. It is not carried.",
       notes=[N_STRENGTH, "The 9th and the 5th are read here as both planets in either house, or one in each."]),
    _v("jp", 6, "849-850",
       "Venus and the Sun in the 7th or in the 1st mean a spouse who bears no children. The Moon in an even sign "
       "gives a wife of womanly form, and in an odd sign one of manly form.",
       sensitive=True, notes=["The verse's last clause, a mixed form, needs its own list of male and female planets. It is not tested."]),
    _v("jp", 8, 850,
       "The spouse is virtuous when the house is in the sign or Navamsha of a benefic. A benefic aspect on it makes "
       "the spouse more amiable still. In the sign or Navamsha of a weak Moon, the wife causes her husband's "
       "death. With a strong Moon she is faithful.",
       sensitive=True, notes=[N_STRENGTH, N_FULL, "The verse reads the 7th house for a man and the 1st for a woman. "
                                                  "Only the sign of the house is tested, not its Navamsha."]),
    _v("jp", 9, "850-851",
       "This verse is about the Moon in the 1st or the 7th house. In a Navamsha of the Sun, the spouse is "
       "unchaste. In its own or exaltation sign with a benefic aspect, the spouse is virtuous. In its fall or an "
       "enemy's sign, the spouse is unfaithful or widowed.",
       sensitive=True, notes=[N_FULL, "The verse's eclipse, Drekkana and junction conditions are not tested."]),
    _v("jp", 10, 851,
       "The Lagn lord in the 7th with a benefic gives a spouse from a good family. The spouse's colouring, form "
       "and features are read from the sign of the 7th house.",
       left_out="The verse also gives a caste verdict and a line on sexual attraction. They are not carried."),
    _v("jp", 11, 851,
       "A malefic or an Upagraha in the 7th makes the spouse wicked. The Sun there means a spouse who bears no "
       "children. A waning Moon there means an unfaithful spouse.",
       sensitive=True, notes=["Which Upagrahas the verse means is defined in another chapter. Only the planets are tested."]),
    _v("jp", 12, 852,
       "Mars in the 7th means the spouse dies. Saturn there means a spouse who is disliked. Rahu there means the "
       "native turns to others, takes no delight in the spouse and has no child by them.", sensitive=True),
    _v("jp", 13, 852,
       "The 7th house with Dhuma in it means no marriage. With Karmuka, the native or the spouse dies. With "
       "Parivesha, the spouse behaves badly. With Ketu, the spouse bears no children but is virtuous.",
       sensitive=True, notes=["The verse's Ketu may be the Upagraha of that name. That clause is not tested."]),
    _v("jp", 14, 852,
       "Kala in the 7th means no spouse. A malefic there means the spouse miscarries. A Moon growing full there "
       "gives a virtuous spouse who bears children.", sensitive=True),
    _v("jp", 15, 852,
       "Mercury in the 7th gives a spouse who bears good children. Jupiter there gives a virtuous spouse and "
       "excellent children. A strong Venus there gives the spouse a happy and prosperous married life.",
       notes=[N_STRENGTH]),
    _v("jp", 17, 853,
       "Jupiter in the 7th in its fall means the loss of the spouse. So does Saturn in Pisces as the 7th. Jupiter "
       "in a Raashi or Navamsha of Saturn or Mars means affairs with others. So does Jupiter joined with Saturn "
       "or Mars.", sensitive=True),
    _v("jp", 19, 855,
       "The Lagn lord joined with the 7th lord gives a mature and excellent spouse. If the Sun eclipses the Lagn "
       "lord there, the spouse lacks good features.", notes=[N_COMBUST]),
    _v("jp", 22, 856,
       "The spouse is devoted to religious vows when the 7th lord is in an angle and a benefic aspects it. "
       "A benefic Navamsha or Raashi of the lord serves in place of the aspect.",
       notes=[N_FULL, "The verse is read here as the angle joined to any one of the three other conditions."]),
    _v("jp", 23, "856-857",
       "This verse is for Mercury as the 7th lord. It must be in its fall or an enemy's varga, with a malefic, "
       "in the 6th or 8th. It must also be between two malefics and aspected by a malefic. Then the wife kills her husband and "
       "ruins his family.", sensitive=True, notes=[N_FULL, "The varga is read here as the Raashi."]),
    _v("jp", 24, 857,
       "The 7th lord in a benefic Navamsha, aspected by a benefic, gives a spouse from a good family.",
       left_out="The verse's second half is a caste verdict. It is not carried.", notes=[N_FULL]),
    _v("jp", 27, 859,
       "Add the longitudes of the Lagn lord and the 7th lord. The marriage may come when Jupiter crosses the sign "
       "that the sum gives. The same is done with the lord of the Moon's Nakshatr and the 7th lord.",
       left_out="The verse then counts wives from Jupiter's Navamsha. That count is not carried."),
    _v("jp", 28, 860,
       "Take the stronger of the lords of the Raashi and Navamsha that hold the 7th lord. In its Dasha the "
       "marriage may come, when Jupiter crosses a trine of the 7th lord's Raashi and Navamsha. The stronger of "
       "Venus and the Moon is used in the same way.",
       notes=["The verse takes the stronger of each pair. Strength is not assessed, so both are listed."]),
    _v("jp", 29, 860,
       "The Dasha and Bhukti of the 7th lord may bring marriage when it is joined with Venus. Next comes the lord "
       "of the sign that holds the 2nd lord. Then come the lords of the 10th and the 9th. Last comes a planet "
       "joined with the 7th lord or sitting in the 7th.",
       notes=["The translator notes that each later choice is taken when the one before it is too weak."]),
    _v("jp", 30, 861,
       "A benefic in a benefic sign brings the marriage at the start of its Dasha. A benefic in a malefic sign "
       "brings it in the middle. A malefic in a malefic sign brings it at the end. A planet in a benefic sign "
       "with a benefic works for good through its whole Dasha."),
    _v("jp", 31, "861-862",
       "A spouse may be gained when the Moon and Jupiter reach the 2nd place from the lord of the Lagn lord's "
       "Navamsha. It may also come when Jupiter reaches the sign of the 7th lord or of Venus. A third case is "
       "the Moon and Jupiter in an angle."),
    _v("jp", 32, 862,
       "Add the longitudes of the 7th lord and the 1st lord. A girl born in the Raashi and Navamsha of that sum "
       "wins the man's heart. The husband must be found acceptable to the wife in the same way.",
       left_out="The verse's first half names a year of life for a man's marriage, between the 9th and the 20th. "
                "It is not carried."),
    _v("jp", 33, "862-863",
       "Note the planets in or aspecting the 7th from the Moon. A girl born in a sign of one of these planets is "
       "a fortunate wife, dear to her husband. A husband is found the same way from a woman's chart.",
       left_out="The verse's last line gives the direction of the bride's country. It is not carried.", notes=[N_FULL]),
    _v("jp", 34, "863-864",
       "Mars in the 2nd, 12th, 7th, 4th or 8th house of a man's chart may cause the death of his wife. Mars in "
       "the same places in the wife's chart is harmful to the husband.", sensitive=True),
    _v("jp", 35, 864,
       "A malefic in the 8th house of a woman's chart, in its fall, an enemy's or a malefic varga, is fatal to "
       "the husband.", sensitive=True, notes=[N_ROLE, "The varga is read here as the Raashi."]),
    _v("jp", 36, 864,
       "Malefics in the 2nd and in the 7th bring grief through the loss of the wife. A man joined to a woman born "
       "in such a yoga lives with children, wealth and other blessings.", sensitive=True),
    _v("jp", 37, 864,
       "The husband has children when the wife's Moon sign is in his Kalatra triad, or in trine to the sign of "
       "his 7th lord. With any other Moon sign he has no child by her.",
       sensitive=True,
       notes=["The triad is defined only in the translator's note, from another text. It is the exaltation sign "
              "and the fall sign of the 7th lord, and the sign of the 7th house."]),
    _v("jp", 41, "866-867",
       "Mars in the 7th in a Navamsha of Venus, with the 7th lord in the 5th, means the death of the wife. The "
       "Sun in the 7th gives a spouse and wealth.",
       sensitive=True, left_out="The verse's last clauses count the wives lost. They are not carried.", notes=[N_STRENGTH]),
    _v("jp", 45, 868,
       "A man is joined to a woman when Jupiter is in a sign of the planet that owns the Navamsha of his Lagn lord.",
       left_out="The rest of the verse dates the loss of a wife. It is not carried."),
]}

# Verses of the two chapters that are not registered, with the reason. An absence is not a gap to fill later.
NOT_REGISTERED = [
    {"citation": "Phaladīpikā 10.9", "reason": "Every clause needs strength and freedom from combustion, which are not assessed."},
    {"citation": "Jātaka Pārijāta 14.3", "reason": "Sexual conduct."},
    {"citation": "Jātaka Pārijāta 14.7", "reason": "It needs the Navamsha of the 7th house itself and a planet's strength."},
    {"citation": "Jātaka Pārijāta 14.16", "reason": "It needs a planet's strength. It also names a child by another partner."},
    {"citation": "Jātaka Pārijāta 14.18, 20, 21, 25, 26", "reason": "Counts of wives."},
    {"citation": "Jātaka Pārijāta 14.38-40, 42-44", "reason": "Sexual conduct and anatomy."},
    {"citation": "Jātaka Pārijāta 14.46", "reason": "It dates a spouse's death."},
    {"citation": "Jātaka Pārijāta 14.47", "reason": "It needs the Parijata and higher divisional dignities, which are not computed."},
]

# The Hindi (kalatra_rules_hi.py): our rendering of our own gists, never of the Sanskrit.
import kalatra_rules_hi as _hi  # noqa: E402

for _id, _x in VERSES.items():
    _x["gist_hi"] = _hi.GIST_HI[_id]
    _x["left_out_hi"] = _hi.LEFT_OUT_HI[_id] if _x["left_out"] else ""
    _x["notes_hi"] = [_hi.NOTE_HI[n] for n in _x["notes"]]
    _x["citation_hi"] = _hi.CITE_HI[_x["src"]] + _x["verse"]
for _n in NOT_REGISTERED:
    _n["reason_hi"] = _hi.NOT_REGISTERED_HI[_n["citation"]]

# What these two chapters do NOT contain, said plainly on the page.
SILENT = ("Neither chapter gives a score, a point table or a way to weigh one verse against another. "
          "Each verse is its own statement.")
