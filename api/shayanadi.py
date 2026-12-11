"""Shayanadi avasthas: the twelve states of a planet at birth. BPHS Vol I ch.45 vv.30-155.

Source: R. Santhanam's translation (Ranjan Publications), read from the PAGE
IMAGES of the owner's scan, printed pp.454-482. Every result below is the
translator's sentence for that verse, whole.

THE CALCULATION (vv.30-37, p.454; the translator's formula and worked example
pp.454-455):

    (s x p x n) + (a + g + r), divided by 12; the remainder is the state.

    s  the planet's star counted from Aswini
    p  the planet's number: Sun 1, Moon 2, Mars 3, Mercury 4, Jupiter 5,
       Venus 6, Saturn 7, Rahu 8, Ketu 9
    n  the planet's Navamsa, 1 to 9
    a  the birth star (the Moon's)
    g  the ghati in which birth took place ("20gh 2vigh is 21gh")
    r  the ascendant's sign counted from Aries

    Remainder 1 Sayana ... 11 Kautuka, 0 Nidra. The book's example (Sun in
    Krittika, 3rd Navamsa, birth star Krittika, 30gh 33vigh, Scorpio rising)
    gives 51, remainder 3, Netrapani: test_shayanadi pins it.

WHAT IS OURS
  * A ghati is 24 minutes counted from sunrise. The verse does not say which
    sunrise. The state is computed with this engine's sunrise (disc centre,
    refraction) and with the geometric one. When the two give different ghatis
    every planet is marked `uncertain` and no result is stated.
  * A planet within one arc-minute of a Navamsa boundary is marked `uncertain`
    too: its `n` (and at every fourth boundary its `s`) changes there, and two
    programs' ayanamsas differ by more than that. The one-minute width is ours.
  * Which verses are withheld (WITHHELD): sexual conduct, the number of wives,
    loss of or harm to a spouse or child, a parent's lifespan. They are
    counted, never quoted (CLAUDE.md rule 2).
  * The general verses use the natural benefics and malefics that need no
    further test (ch.3 v.11): Guru and Shukr benefic. Surya, Mangal, Shani,
    Rahu and Ketu malefic. Chandra and Budh are not tested there.

NOT BUILT / NOT REGISTERED
  * The sub-state (Drishti, Cheshta, Vicheshta; vv.30-37 second half) needs
    the Anka value of the first syllable of the native's personal name in
    Devanagari. This site does not collect that. vv.38-39 (how the sub-state
    grades a result) are shown as the text's own caution.
  * The translator's Notes after each planet (Balabhadra's additions from the
    Adbhuta Sagara) are not Parasara's verses and are not registered.
  * v.148 (a malefic in Bhojana: "everything ... destroyed"), vv.151-152 (an
    untimely death) are never shown. v.149 needs "no aspect from another
    malefic" and is not evaluated.
  * Mercury has eleven verses for twelve states: v.80 covers Gamana and
    Agamana together.

Slips in the print that are repaired here: the errata page (p.483) corrects
p.462 line 13 "if" to "it" (v.63); plain misprints "wills ubdue" (v.58,
withheld), "fortnignt" (v.61), "endowod", "Marcury" (v.84, withheld), "of
friendly sign" for "or" (v.102), "royl", "deviod" (v.124), "numreous" (v.127),
"pronounded" (vv.38-39).
"""
from __future__ import annotations

import math


import swisseph as swe

import upagraha
import vedic

SOURCE = {"id": "bphs", "text": "Bṛhat Parāśara Horā Śāstra", "author": "Parāśara",
          "translator": "R. Santhanam", "tier": "sloka"}
CALC_CITATION = "BPHS Vol I ch.45 vv.30-37 (printed pp.454-455)"

GRAHAS = ("sun", "moon", "mars", "mercury", "jupiter", "venus", "saturn", "rahu", "ketu")
GRAHA_HI = {"sun": "सूर्य", "moon": "चंद्र", "mars": "मंगल", "mercury": "बुध", "jupiter": "गुरु",
            "venus": "शुक्र", "saturn": "शनि", "rahu": "राहु", "ketu": "केतु"}
STATES = ("sayana", "upavesana", "netrapani", "prakasana", "gamana", "aagamana",
          "sabha", "aagama", "bhojana", "nrityalipsa", "kautuka", "nidra")
STATE_NAME = {
    "sayana": ("Shayan", "शयन"), "upavesana": ("Upaveshan", "उपवेशन"),
    "netrapani": ("Netrapani", "नेत्रपाणि"), "prakasana": ("Prakashan", "प्रकाशन"),
    "gamana": ("Gaman", "गमन"), "aagamana": ("Aagaman", "आगमन"), "sabha": ("Sabha", "सभा"),
    "aagama": ("Aagam", "आगम"), "bhojana": ("Bhojan", "भोजन"),
    "nrityalipsa": ("Nrityalipsa", "नृत्यलिप्सा"), "kautuka": ("Kautuk", "कौतुक"),
    "nidra": ("Nidra", "निद्रा"),
}
FIRST_VERSE = {"sun": 40, "moon": 52, "mars": 64, "mercury": 76, "jupiter": 87,
               "venus": 99, "saturn": 111, "rahu": 123, "ketu": 135}
NAK = 360.0 / 27.0
NAV = 10.0 / 3.0
BOUNDARY_TOL = 1.0 / 60.0          # one arc-minute (ours)


def state_number(s: int, p: int, n: int, a: int, g: int, r: int) -> int:
    """1 Sayana ... 12 Nidra (a remainder of 0)."""
    return ((s * p * n + a + g + r) % 12) or 12


def verse_for(graha: str, number: int) -> int:
    if graha == "mercury":             # v.80 holds Gamana and Agamana
        return 75 + number if number <= 5 else 74 + number
    return FIRST_VERSE[graha] + number - 1


# printed page of each verse's translation
PAGE = {}
for _rng, _pg in (((40, 45), "458"), ((46, 46), "458-459"), ((47, 51), "459"),
                  ((52, 59), "461"), ((60, 60), "461-462"), ((61, 63), "462"),
                  ((64, 66), "463"), ((67, 67), "463-464"), ((68, 75), "464"),
                  ((76, 82), "467"), ((83, 83), "467-468"), ((84, 86), "468"),
                  ((87, 96), "470"), ((97, 97), "470-471"), ((98, 98), "471"),
                  ((99, 100), "472"), ((101, 101), "472-473"), ((102, 110), "473"),
                  ((111, 119), "475"), ((120, 120), "475-476"), ((121, 122), "476"),
                  ((123, 123), "477-478"), ((124, 134), "478"),
                  ((135, 144), "480"), ((145, 145), "480-481"), ((146, 146), "481"),
                  ((147, 151), "481"), ((152, 155), "482")):
    for _v in range(_rng[0], _rng[1] + 1):
        PAGE[_v] = _pg

TEXT = {
    # the Sun, vv.40-51
    40: "If the Sun is in Sayanavastha, the native will incur digestive deficiency, many diseases, stoutness of legs, bilious vitiation, ulcer in the anus, and heart strokes.",
    41: "If the Sun is in Upavesanavastha, the native will suffer poverty, will carry loads, will indulge in litigations, be hard-hearted, wicked, and will lose in his undertakings.",
    42: "If the Sun is in Netrapani avastha, the native will always be happy, wise, helpful to others, endowed with prowess and wealth, very happy, and will gain royal favours.",
    43: "If the Sun is in Prakasanavastha, the native will be liberal in disposition, will have plenty of wealth, be a significant speaker in the assembly, will perform many meritorious acts, be greatly strong and be endowed with charming beauty.",
    44: "If the Sun is in Gamanavastha the native will be disposed to live in foreign places, be miserable, indolent, bereft of intelligence and wealth, be distressed due to fear and be short-tempered.",
    45: "If the Sun is in Agamanavastha, the native will be interested in others' wives, be devoid of his own men, be interested in movements, skilful in doing evil deeds, be dirty, ill disposed and be tale-bearer.",
    46: "If the Sun is in Sabhavastha, the native will be disposed to help others, be always endowed with wealth and gems, be virtuous, endowed with lands, new houses and robes, be very strong, very affectionate to his friends and be very kindly disposed.",
    47: "If the Sun is in Aagamavastha, the native will be distressed due to enemies, fickle-minded, evil-minded, emaciated, devoid of virtuous acts and intoxicated with pride.",
    48: "If the Sun is in Bhojanavastha, the native will experience pains in joints, will lose money on account of others' females, will have strength declining off and on, be untruthful, will incur head-aches, will eat remnant food and will take to bad ways.",
    49: "If the Sun is in Nrityalipsavastha, the native will be honoured by the learned, be himself a scholar, will have knowledge of poetry etc., and be adored by kings on the earth.",
    50: "If the Sun is in Kautukavastha, the native will always be happy, be endowed with spiritual knowledge, will perform sacrificial rites, will move amidst kings, will have fear from enemies, be charming-faced and be endowed with knowledge of poetry.",
    51: "If the Sun is in Nidravastha, the native will possess eyes laden with sleepiness (i.e. be always drowsy), will live in foreign (or distant) places, will incur harm to wife and will face financial destruction.",
    # the Moon, vv.52-63
    52: "If the Moon is in Sayanavastha, the native will be honourable, sluggish, given to sexual lust, and will face financial destruction.",
    53: "If the Moon is in Upavesanavastha, the native will be troubled by diseases, be dull-witted, be not endowed with mentionable wealth (i.e. will have only negligible wealth), be hard-hearted, will do unworthy acts and will steal others' wealth.",
    54: "If the Moon is in Netrapani avastha, the native will be troubled by great diseases (long lasting in nature), be very garrulous, wicked and will indulge in bad deeds.",
    55: "Should the Moon be in Prakasavastha, the native will be famous in the world, will have his virtues exposed through royal patronage, be surrounded by horses, elephants, females and ornaments and will visit shrines.",
    56: "If the Moon is in Gamanavastha, with decreasing rays, the native will be sinful, cruel and always troubled by afflictions of sight; if with increasing rays, the native will be distressed due to fear.",
    57: "If the Moon is in Agamanavastha, the native will be honourable, will suffer diseases of feet, will secretly indulge in sinful acts, be poor and devoid of intelligence and happiness.",
    58: "If the Moon is in Sabhavastha, the native will be eminent among men, honoured by kings, and kings of kings, be very beautiful, will subdue the passion of women, be skilful in sexual acts and be virtuous.",
    59: "If the Moon is in Agamavastha, the native will be garrulous, and virtuous and if the said Moon is of dark fortnight the native will have two wives, be sick, highly wicked and be violent.",
    60: "If the Moon is in Bhojanavastha, the native will be endowed with honour, conveyances, attendants, social status, wife and daughters, provided she is Full (पूर्ण चन्द्र); if she is in dark fortnight these auspicious effects will fail to come.",
    61: "If the Moon is in Nrityalipsavastha and be endowed with (fortnightly) strength, the native will be strong, will have knowledge of songs and be a critic of beauty of things; if the said Moon is of dark fortnight, the person will be sinful.",
    62: "If the Moon is in Kautukavastha, the native will attain kingship, lordship over wealth and skill in sexual acts and in sporting with harlots.",
    63: "Should increasing Moon conjunct Jupiter be in Nidravastha, the native will be quite eminent. Devoid of Jupiter's conjunction, if the Moon is in the said Avastha, the native will lose his wealth on account of females, and female jackals will be crying around his abode (as though it were a cemetery).",
    # Mars, vv.64-75
    64: "If Mars is in Sayanavastha, the native will be troubled by wounds, itch and ulcer.",
    65: "If Mars be in Upavesanavastha, the native will be strong, sinful, untruthful, eminent, wealthy and bereft of virtues.",
    66: "If Mars be in the ascendant and be in Netrapani Avastha there will be penury; in other houses this state will confer rulership of a city.",
    67: "Should Mars be in Prakasavastha, the native will shine with virtues and will be honoured by the king. Mars in Prakasavastha in the 5th house will, however, cause loss of children and of wife. If Mars is in the said state and be with Rahu, a severe (positional) fall will descend on the native.",
    68: "Should Mars be in Gamanavastha the native will be always roaming, will have fear of multiple ulcers, will incur misunderstandings with females, will be afflicted by boils, itches etc. and will incur financial decline.",
    69: "If Mars be in Agamanavastha, the native will be virtuous, endowed with precious gems, will adore a sharp sword, will walk with the (majestic) gait of an elephant (imparting surprise in the onlooker), will destroy his enemies and will remove the miseries of his people.",
    70: "If Mars be in Sabhavastha and be in exaltation the native will be skilful in conducting wars, will hold the flag of righteousness aloft and be wealthy; if Mars be in the said state in the 5th or 9th, the native will be bereft of learning, if in the 12th childlessness and no wife and no friends will result, and if Mars be in other houses than these in the said Avastha, the native will be a scholar in a king's court (i.e. be a poet laureate), be very wealthy, honourable and charitable.",
    71: "If Mars be in Agamavastha, the native will be devoid of virtues and good deeds, will be distressed by diseases, will acquire diseases of the root of the ears (कर्ण मूल रोग: & C पादमूलं ऊरुमूलं etc.), and severe gout pains, be timid and will befriend evil lot.",
    72: "If Mars be with strength while in Bhojanavastha, the native will eat sweet-food and if be devoid of strength, the native will indulge in base acts and be dishonourable.",
    73: "If Mars be Nrityalipsavastha, the native will earn wealth through king and will be endowed with fullness of gold, diamonds and corals in his house.",
    74: "If Mars be in Kautukavastha the native will be curious in disposition and be endowed with friends and sons, if Mars be simultaneously exalted, the native will be honoured by the king and the virtuous and be himself virtuous.",
    75: "If Mars be in Nidravastha, the native will be short-tempered, devoid of intelligence and wealth, be wicked, fallen from virtuous path and troubled by diseases.",
    # Mercury, vv.76-86 (v.80 covers Gamana and Agamana)
    76: "Should Mercury in Sayanavastha be in the ascendant, the native will be lame and will have reddish eyes (like the black bee); if Mercury be in the said Avastha in other houses, the native will be addicted to licentious pleasures and be wicked.",
    77: "If Mercury be in Upavesanavastha in the ascendant, the native will possess (the seven principle) virtues; if aspected by or conjunct malefics, penury will result and if by benefics financial happiness will follow.",
    78: "If Mercury be in Netrapani Avastha, the native will be devoid of learning, wisdom, wellwishers and satisfaction but be honourable; if Mercury be in the 5th house in the said Avastha, the subject will be bereft of happiness from wife and sons, be endowed with (more) female children and will gain abundant finance through royal patronage.",
    79: "If Mercury be in Prakasavastha, the native will be charitable, merciful, meritorious, will cross the boundaries of ocean in respect of many branches of learning, be endowed with great faculty of discrimination and will destroy evil people.",
    80: "If Mercury be in Gamanavastha the native will visit the court of kings on many occasions and Goddess Lakshmi (denoting wealth) will dwell in his abode. If Mercury be in Agamanavastha, the same effects due to his being in Gamanavastha will fructify.",
    81: "If Mercury be in Sabhavastha and be in exaltation, the native will be affluent and meritorious at all times, be equal to Kubera (the lord of wealth in Hindu mythology) or be a king or a minister, be devoted to Lord Vishnu and Lord Siva, be virtuous and will attain final emancipation.",
    82: "Should Mercury be in Agamavastha, the native will serve base men and gain wealth thereby and will have two sons and one fame-bringing daughter.",
    83: "If Mercury be in Bhojanavastha, the native will face financial losses through litigations, will physically lose on account of fear from king (i.e. will become thin due to royal wrath), fickle-minded and will be bereft of physical and conjugal felicity.",
    84: "If Mercury be in Nrityalipsavastha, the native will be endowed with honour, conveyances, corals (i.e. gems etc.), sons, friends, prowess and recognition in assembly due to his scholarship; if with the said state Mercury be in a malefic's sign the native will be addicted to prostitutes and will long for licentious pleasures.",
    85: "If Mercury be in Kautukavastha, and be in the ascendant, the native will be skilful in music; if be in the 7th/8th with the said Avastha one will be addicted to courtezans and if in the 9th, the native will be meritorious and attain heavens after death.",
    86: "If Mercury be in Nidravastha, the native will not enjoy comfortable sleep, be afflicted by neck or neck joint(समाधि) diseases, be devoid of coborn, afflicted by miseries galore, will enter into litigations with his own men will lose wealth and honour.",
    # Jupiter, vv.87-98
    87: "If Jupiter is in Sayanavastha, the native will be strong but will speak in whispers, be very tawny in complexion, will have prominent cheeks, and will have fear from enemies.",
    88: "If Jupiter be in Upavesanavastha, the native will be garrulous, very proud, be troubled by king and enemies and will have ulcers on feet, shanks, face and hands.",
    89: "If Jupiter be in Netrapani Avastha, the native will be afflicted by diseases, devoid of wealth, be fond of music and dances, libidinous, tawny in complexion and be attached to other castemen.",
    90: "If Jupiter be in Prakasavastha, the native will enjoy virtues, be happy, splendorous and will visit places holy to Lord Krishna; if Jupiter in the said Avastha is exalted, the native will attain greatness among men, be equal to Kubera—the lord of wealth.",
    91: "If Jupiter is in Gamanavastha the native will be adventurous, be happy on account of friends, scholarly and endowed with various kinds of wealth and with Vedic learning.",
    92: "If Jupiter be in Agamanavastha, serving force, excellent women and the goddess of wealth will never leave the native's abode.",
    93: "If Jupiter be in Sabhavastha, the native will attain comparability with Jupiter (the God of speech) in the matter of speech, be endowed with superior corals, rubies and wealth, be rich with elephants, horses and chariots and will be supremely learned.",
    94: "If Jupiter be in Agamavastha, the native will be endowed with various conveyances, honours, retinue, children, wife, friends and learning, be equal to a king, extremely noble, fond of literature and will take to virtuous path.",
    95: "If Jupiter be in Bhojanavastha the native will always beget excellent food and horses, elephants and chariots while Lakshmi, the goddess of Lucre, will never leave his house.",
    96: "If Jupiter be in Nrityalipsavastha, the native will receive royal honours, be wealthy, endowed with knowledge of moral law (धर्म) and Tantra (a branch of learning dealing with magical or mystical formularies to attain superhuman powers), be supreme among the learned and be a great grammarian.",
    97: "If Jupiter be in Kautukavastha, the native will be curious in disposition, very rich, will shine like the Sun in his circles, be exceedingly kind, be happy, honoured by the kings, endowed with sons, wealth and just disposition be very strong and be a scholar in the king's court.",
    98: "If Jupiter be in Nidravastha, the native will be foolish in all his undertakings, will suffer irredeemable penury and will be devoid of righteous acts.",
    # Venus, vv.99-110
    99: "If Venus be in Sayanavastha, the native although strong will incur dental diseases, be very short-tempered, bereft of wealth, will seek union with courtezans and be licentious.",
    100: "If Venus be in Upavesanavastha, the native will be endowed with multitude of nine gems (नवमणि व्रज) and golden ornaments, be ever happy, will destroy enemies be honoured by the king and will have highly increased honours.",
    101: "If Venus be in Netrapani Avastha in the ascendant, the 7th or 10th, there will be loss of wealth on account of sight afflictions (i.e. heavy medical expenses due to severe eye diseases) and if the said Avastha occurs when Venus is in other houses, there will be large houses owned by the native.",
    102: "Should Venus be in Prakasavastha in own sign, exaltation sign or friendly sign, the native will sport like a lofty elephant, be equal to a king and be skilful in poetry and music.",
    103: "If Venus be in Gamanavastha, the native will not have a long living mother, will lament over separation from his own people and will have fear from enemies.",
    104: "If Venus be in Agamanavastha, the native will command abundant wealth, will undertake to visit superior shrines, be ever enthusiastic and will contract diseases of the hand and foot.",
    105: "If Venus be in Sabhavastha the native will earn eminence in the king's court, be very virtuous, will destroy enemies, be equal to Kubera in wealth, charitable, will ride on horses and will be excellent among men.",
    106: "If Venus is in Agamavastha, there will be no advent of wealth but troubles from enemies, separation from children and relatives, diseases and lack of pleasures from the wife.",
    107: "Should Venus be in Bhojanavastha, the native will be distressed due to hunger, diseases and many kinds of fear from enemies and if the said planet is in Virgo in Bhojanavastha, the native will be very rich and will be honoured by scholars.",
    108: "If Venus be in Nrityalipsavastha, the native will be skilful in literature, intelligent, will play musical instruments like lute, taber etc., be meritorious and very affluent.",
    109: "If Venus be in Kautukavastha, the native will be equal to Lord Indra, will attain greatness in the assembly, be learned and will have Lakshmi always dwelling in his abode.",
    110: "If Venus be in Nidravastha, the native will be interested in serving others, will blame others, be heroic, garrulous and wandering all over the earth.",
    # Saturn, vv.111-122
    111: "If Saturn is in Sayanavastha, the native will be troubled by hunger and thirst, will incur diseases in boyhood and later on will become wealthy.",
    112: "If Saturn be in Upavesanavastha the native will be troubled greatly by enemies, will contract dangers, will have ulcers allover the body, be self-respected and be punished by the king.",
    113: "If Saturn be in Netrapani Avastha, the native will be endowed with a charming female, wealth, royal favour and friends, will have knowledge of many arts and be an eloquent speaker.",
    114: "If Saturn be in Prakasavastha, the native will be very virtuous, very wealthy, intelligent, sportive, splendorous, merciful and devoted to Lord Siva.",
    115: "If Saturn be in Gamanavastha, the native will be very rich, endowed with sons; will grab enemie's lands and be a scholar at royal court.",
    116: "If Saturn be in Agamanavastha, the native will be akin to a donkey (i.e. foolish), bereft of happiness from wife and children, will always roam pitiably without anybody's patronage.",
    117: "If Saturn be in Sabhavastha, the native will have surprising (i.e. great) possessions of abundant precious stones and gold, be endowed with great judicial (or political) knowledge and be extremely brilliant.",
    118: "If Saturn be in Agamavastha, the native will incur diseases, and will not be skilful in earning royal patronage.",
    119: "If Saturn be in Bhojanavastha, the native will enjoy tastes of food, be weak-sighted and be fickle-minded due to mental delusion.",
    120: "If Saturn be in Nrityalipsavastha, the native will be righteous, extremely opulent, honoured by the king, brave and be heroic in warfield.",
    121: "If Saturn be Kautukavastha the native will be endowed with lands and wealth, be happy, endowed with pleasures through charming females and learned in poetry, arts etc.",
    122: "If Saturn be in Nidravastha, the native will be rich, endowed with charming virtues, valorous, will destroy even fierce enemies and be skilful in seeking pleasures through harlots.",
    # Rahu, vv.123-134
    123: "If Rahu be in Sayanavastha, the native will experience miseries galore; but if Rahu in the said Avastha be in Taurus, Gemini, Virgo or Aries the native will be endowed with wealth and grains.",
    124: "If Rahu be in Upavesanavastha the native will be distressed due to ulcers, be endowed with royal association, highly honourable and ever devoid of financial happiness.",
    125: "If Rahu be in Netrapani Avastha, the native will be troubled by eye diseases, will have fear from wicked people, snakes and thieves and will incur financial decline.",
    126: "If Rahu be in Prakasavastha, the native will acquire a high position, will perform auspicious acts, will obtain elevation of financial state, be highly virtuous, be a chief in the king's court, be charming like freshly formed clouds (that will cause soon rain) and be very prosperous in foreign places.",
    127: "If Rahu is in Gamanavastha the native will be endowed with numerous children, be scholarly, wealthy, charitable and honoured by the king.",
    128: "If Rahu is in Agamanavastha, the native will be very irritable, bereft of intelligence and wealth, crooked, miserly and libidinous.",
    129: "If Rahu is in Sabhavastha the native will be scholarly, miserly, and endowed with many virtues, wealth and happiness.",
    130: "If Rahu be in Agamavastha, the native will be always mentally distressed, will have fear from enemies and litigations with enemies, be bereft of his own men, will face financial destruction, and be crafty and emaciated.",
    131: "If Rahu be in Bhojanavastha, the native will be distressed without food, dull-witted, be not bold in his acts and be bereft of conjugal and progenic happiness.",
    132: "If Rahu be in Nrityalipsavastha, the native will contract a great and unsubduing disease. will have afflicted eyes and fear from enemies and will decline financially and righteously.",
    133: "If Rahu be in Kautukavastha, the native will be devoid of a position (or a place), be interested in others' females and will steal others' wealth.",
    134: "If Rahu be in Nidravastha, the native will be a repository of virtues, be endowed with wife and children, bold, proud and very affluent.",
    # Ketu, vv.135-146
    135: "If Ketu is in Sayanavastha in Aries, Taurus, Gemini or Virgo, there will be plenty of wealth while in other signs increased diseases will follow.",
    136: "If Ketu be in Upavesanavastha the native will suffer from ulcers and will have fear from enemies. windy diseases snakes and thieves.",
    137: "Should Ketu be in Netrapani Avastha, the native will contract eye diseases, and will have fear from wicked people, snakes, enemies and people of royal family.",
    138: "If Ketu be in Prakasanavastha, the native will be wealthy, righteous will live in foreign places, be enthusiastic and genuine and will serve the king.",
    139: "If Ketu be in Gamanavastha, the native will be endowed with many sons, abundant wealth, be scholarly, virtuous, charitable and be excellent among men.",
    140: "If Ketu be in Agamanavastha, the native will incur many diseases, will face loss of wealth, will hurt (others) with his teeth (दन्तघातिन्), be a talebearer and will blame others.",
    141: "If Ketu be in Sabhavastha, the native will be garrulous, very proud, miserly, licentious and skilful in evil branches of learning.",
    142: "If Ketu be in Agamavastha, the native will be a notorious sinner, will enter into litigations with his relatives be wicked and troubled by diseases and enemies.",
    143: "If Ketu be in Bhojanavastha, the native will always be distressed with hunger, penury and diseases and will roam allover the earth.",
    144: "If Ketu be in Nrityalipsavastha, the native will be distressed due to diseases, will have a floral mark on the eye (i.e. white of the pupil), be impertinent, wicked and will plan evils.",
    145: "If Ketu be in Kautukavastha, the native will seek union with dancing females (i.e. prostitutes), will suffer positional displacement, will take to evil paths and will roam all over.",
    146: "If Ketu be in Nidravastha the native will be endowed with wealth and corns, be virtuous and will spend his time sportively.",
}

# the general verses that are evaluated (see the docstring for those that are not)
GENERAL = {
    147: "O Brahmin, if a benefic planet is in Sayanavastha, there will be benefic effects at all times according to the learned.",
    150: "Declare without a second thought auspicious effects following the location of a malefic in the 5th but with Nidravastha or Sayanavastha.",
    153: "If there be a malefic in the 10th house in Sayana or Bhojanavastha, the native will face many miseries on account of his own deeds.",
    154: "O excellent of the Brahmins, doubtlessly a Rajayoga will come to pass if the Moon is in the 10th in Kautukavastha or Prakasanavastha.",
}
BENEFIC = ("jupiter", "venus")
MALEFIC = ("sun", "mars", "saturn", "rahu", "ketu")

CAUTION = [
    {"verses": "38-39", "citation": "BPHS Vol I ch.45 vv.38-39 (printed pp.456-457)",
     "text": ("If the sub state is Drishti in an Avastha, the results being stated for the Avastha will be "
              "medium, full in Cheshta and negligible in Vicheshta. The good and bad effects of planets be "
              "deciphered based on the strength and weakness of the planets. In exaltation, the planets "
              "reveal effects in a pronounced manner due to (good) avasthas.")},
    {"verses": "155", "citation": "BPHS Vol I ch.45 v.155 (printed p.482)",
     "text": ("Thus the good and bad effects be guessed assessing the strength and weakness of the planets "
              "concerning all the Bhavas.")},
]

_SEX = "on sexual conduct"
_LOSS = "on the loss of or harm to a spouse or child"
WITHHELD = {45: _SEX, 48: _SEX, 52: _SEX, 58: _SEX, 62: _SEX, 76: _SEX, 84: _SEX, 85: _SEX,
            89: _SEX, 99: _SEX, 122: _SEX, 128: _SEX, 133: _SEX, 141: _SEX, 145: _SEX,
            59: "on the number of wives", 51: _LOSS, 67: _LOSS, 70: _LOSS, 106: _LOSS,
            103: "states a parent's lifespan"}

UNCERTAIN_REASON = {
    "ghati": {"en": "The birth falls in one ghati by one sunrise and in the next by the other. "
                    "The verse says sunrise and does not say which. No result is stated.",
              "hi": "एक सूर्योदय से जन्म एक घटी में पड़ता है और दूसरे से अगली में। "
                    "श्लोक केवल सूर्योदय कहता है, कौन-सा यह नहीं। इसलिए फल नहीं बताया गया।"},
    "boundary": {"en": "This planet is within one minute of arc of a Navamsa boundary. "
                       "Its state changes across that line. No result is stated.",
                 "hi": "यह ग्रह नवांश की सीमा से एक कला के भीतर है। "
                       "सीमा के पार इसकी अवस्था बदल जाती है। इसलिए फल नहीं बताया गया।"},
}

_EN_ORD = ["", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th", "10th", "11th", "12th"]


def citation_for(verse: int) -> str:
    return f"BPHS Vol I ch.45 v.{verse} (printed p.{PAGE[verse]})"


def _near_boundary(lon: float) -> bool:
    off = lon % NAV
    return min(off, NAV - off) < BOUNDARY_TOL


def states_for(grahas: dict[str, float], moon_longitude: float, lagna_rasi: int,
               ghati: int, alt_ghati: int | None = None) -> list[dict]:
    """One row per planet. `grahas` maps key → sidereal longitude; `ghati` is the
    ghati in progress (1-60); `alt_ghati` the same by the other sunrise."""
    a = int(moon_longitude // NAK) + 1
    r = lagna_rasi + 1
    rows = []
    for p, key in enumerate(GRAHAS, start=1):
        if key not in grahas:
            continue
        lon = grahas[key] % 360.0
        s = int(lon // NAK) + 1
        n = int((lon % 30.0) // NAV) + 1
        num = state_number(s, p, n, a, ghati, r)
        row = {"key": key, "number": num, "state": STATES[num - 1],
               "name": STATE_NAME[STATES[num - 1]][0], "name_hi": STATE_NAME[STATES[num - 1]][1],
               "uncertain": None}
        if alt_ghati is not None and alt_ghati != ghati:
            alt = state_number(s, p, n, a, alt_ghati, r)
            row.update(uncertain="ghati", alt_state=STATES[alt - 1])
        elif _near_boundary(lon):
            row["uncertain"] = "boundary"
        rows.append(row)
    return rows


def effects(rows: list[dict], houses: dict[str, int], names: dict[str, str]) -> dict:
    """The verse for each planet's state, whole. A withheld verse is named with
    its reason and never quoted; an uncertain state carries no verse."""
    matches, withheld, uncertain, general = [], [], [], []
    by = {}
    for row in rows:
        k = row["key"]
        if row["uncertain"]:
            uncertain.append({"key": k, "reason": UNCERTAIN_REASON[row["uncertain"]], "kind": row["uncertain"]})
            continue
        by[k] = row
        v = verse_for(k, row["number"])
        if v in WITHHELD:
            withheld.append({"key": k, "state": row["state"], "chapter": 45, "verse": v,
                             "citation": citation_for(v), "reason": WITHHELD[v]})
            continue
        matches.append({"key": k, "state": row["state"], "chapter": 45, "verse": v,
                        "citation": citation_for(v), "text": TEXT[v],
                        "why": {"en": f"{names.get(k, k)} is in the {row['name']} state.",
                                "hi": f"{GRAHA_HI[k]} {row['name_hi']} अवस्था में है।"}})

    def _gen(verse, key, en, hi):
        general.append({"key": key, "chapter": 45, "verse": verse, "citation": citation_for(verse),
                        "text": GENERAL[verse], "why": {"en": en, "hi": hi}})

    for k, row in by.items():
        nm, h, st = names.get(k, k), houses.get(k), row["state"]
        if k in BENEFIC and st == "sayana":
            _gen(147, k, f"{nm} is a natural benefic in the {row['name']} state.",
                 f"{GRAHA_HI[k]} नैसर्गिक शुभ ग्रह है और {row['name_hi']} अवस्था में है।")
        if k in MALEFIC and h == 5 and st in ("nidra", "sayana"):
            _gen(150, k, f"{nm} is a natural malefic in your 5th house in the {row['name']} state.",
                 f"{GRAHA_HI[k]} नैसर्गिक पाप ग्रह है, आपके पाँचवें भाव में {row['name_hi']} अवस्था में है।")
        if k in MALEFIC and h == 10 and st in ("sayana", "bhojana"):
            _gen(153, k, f"{nm} is a natural malefic in your 10th house in the {row['name']} state.",
                 f"{GRAHA_HI[k]} नैसर्गिक पाप ग्रह है, आपके दसवें भाव में {row['name_hi']} अवस्था में है।")
        if k == "moon" and h == 10 and st in ("kautuka", "prakasana"):
            _gen(154, k, f"{nm} is in your 10th house in the {row['name']} state.",
                 f"{GRAHA_HI[k]} आपके दसवें भाव में {row['name_hi']} अवस्था में है।")
    return {"source": SOURCE, "registered": len(TEXT) - len(WITHHELD) + len(GENERAL),
            "matches": matches, "general": general, "withheld": withheld,
            "uncertain": uncertain, "caution": CAUTION}


def _ghati(jd_ut: float, geopos, extra_flag: int = 0) -> int:
    sunrise, _sunset, _next = upagraha._sun_events(jd_ut, geopos, extra_flag)
    return int(math.floor((jd_ut - sunrise) * 60.0)) + 1


def for_chart(chart: "vedic.VedicChart") -> dict:
    """States and ch.45 results for a computed chart. No clock time and no ghati
    is returned: the result rides in `analysis`, which a shared link carries."""
    vedic._configure_thread()
    geopos = (chart.longitude, chart.latitude, 0.0)
    ghati = _ghati(chart.jd_ut, geopos)
    try:
        alt = _ghati(chart.jd_ut, geopos, swe.BIT_NO_REFRACTION)
    except Exception:  # noqa: BLE001 — the cross-check must not cost the states
        alt = None
    lons = {g.key: g.longitude for g in chart.grahas if g.key in GRAHAS}
    rows = states_for(lons, lons["moon"], chart.lagna_rasi, ghati, alt)
    houses = {g.key: g.bhava for g in chart.grahas}
    names = {g.key: g.name for g in chart.grahas}
    return {"states": rows, "effects": effects(rows, houses, names), "citation": CALC_CITATION}
