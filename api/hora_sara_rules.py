"""
Horā Sāra of Pṛthuyaśas (son of Varāhamihira), tr. R. Santhanam — CLASSICAL tier.

Two chapters, both read from the PAGE IMAGES of the registered edition (the owner's PDF
in C:\\books\\astro, "Hora Sara RSanthanam Eng.pdf"), 2026-12-14:

  * ch.29, "Results of Moon Signs at Birth": printed pp.315-319 (PDF pp.321-325).
    IN_SIGN["moon"], twelve signs, vv.1-12. Verse 13 is MOON_SIGN_NOTE.
  * ch.21, "Results of planets in the several Bhavas": printed pp.233-242 (PDF pp.239-248).
    IN_HOUSE, the seven grahas, vv.1-46. Verses 9, 46 and 47 give HOUSE_NOTE.

Each entry is a short GIST of what the translation prints, clause by clause, in our words.
It is a rendering, never a reproduction, and never our own translation of the Sanskrit.
The WHOLE description is kept, the unflattering clauses with the flattering ones.

Policy renderings (docs/classical-sources-policy.md §5): "sons" → children, "wife" → spouse,
"women" → the opposite sex, "many wives" → more than one marriage, "king" → the ruler,
"brothers" / "co-born" → siblings, "servants" → helpers. "Sons" and "daughters" stay where
the verse sets one against the other.

`sensitive: True` marks an entry that names a death, a short life, the lack or loss of a
child or a spouse, harm to a loved one, killing, or a spouse's character. The page shows
such an entry WHOLE and only when the reader asks. "Long-lived" alone is not marked.

NOT registered, on purpose:
  * 21.2-3: the Sun by sign (Aries, Libra, Leo, Cancer, Pisces, Virgo). The Sanskrit reads
    as the Sun RISING in those signs, the translation as the Sun in them. Left out.
  * Mars in the 3rd house. In 21.18 the Sanskrit on the page has "sahaje" (in the 3rd)
    before the second line, but the translation prints that line as part of the 2nd-house
    result. Mars in the 2nd carries only the first sentence, which both agree on. The second
    sentence is not assigned to either house.
  * 29.12 (Moon in Pisces): the printed translation is far shorter than the verse. Only
    what is printed is registered. The rest of the verse is not filled in.
  * The translator's Notes, and the Rahu / Ketu results (the chapter has none).

English only so far. No Hindi module.
"""
SOURCE = {
    "id": "hora_sara", "text": "Horā Sāra", "author": "Pṛthuyaśas",
    "date": "~6th century CE", "translator": "R. Santhanam",
    "tier": "classical",
}

# Notes of the text itself, in our words. Each carries the verse it rests on.
MOON_SIGN_NOTE = {
    "text": ("These results hold when no planet joins or aspects the Moon's sign. "
             "A planet that does so brings its own results."),
    "citation": "Horā Sāra 29.13",
}
HOUSE_NOTE = {
    "text": ("A planet in its sign of fall or in an enemy's sign spoils the result stated for the house. "
             "The same results are also read with the houses counted from the Moon."),
    "citation": "Horā Sāra 21.47",
}

_ACTIONS = {"clean": "clean", "n": "neutralise", "h": "historicise", "g": "gloss"}


def _e(chapter, verse, gist, classes=(), action="clean", note="", sensitive=False):
    return {
        "citation": f"Horā Sāra {chapter}.{verse}",
        "gist": gist,
        "adaptation": {"classes": list(classes), "action": _ACTIONS[action], "note": note},
        "confidence": "page_image",
        "sensitive": sensitive,
    }


def _m(verse, gist, classes=(), action="clean", note="", sensitive=False):
    return _e(29, verse, gist, classes, action, note, sensitive)


def _h(verse, gist, classes=(), action="clean", note="", sensitive=False):
    return _e(21, verse, gist, classes, action, note, sensitive)


# --- ch.29: the Moon's sign at birth. sign index 0 = Aries … 11 = Pisces -------------
IN_SIGN = {
    "moon": {
        0: _m(1, "Round eyes; liked by people; very fickle-minded; owns cows; troubled by expenses; a wanderer; "
                 "talkative; eats little; a crooked gait; wise; respected in a gathering; bilious; dear to the "
                 "opposite sex; few children; quick to anger; courageous; eldest among the siblings; miserly; "
                 "troubled by relatives.",
              ["gender", "health"], "n",
              "'Dear to women' rendered as dear to the opposite sex; 'sons' as children; 'brothers' as siblings."),
        1: _m(2, "Tall; strong; prominent thighs and face; enjoys pleasures; happy and wise; sits in mountains and "
                 "caves; an able orator who knows many meanings; given up by children and relatives; many "
                 "daughters; forgiving; happy from the middle of life to its end; fond of the spouse; brilliant.",
              ["gender"], "n", "'Sons' rendered as children; 'wife' as spouse."),
        2: _m(3, "Looks like the god of love; a grand face; a clear voice; fickle-minded; impotent, or else highly "
                 "sensual; few children; fond of betting and music; hates relatives; phlegmatic and windy; "
                 "self-willed; fond of the spouse; liberal in gifts; witty; fond of food and drink; courageous.",
              ["gender", "health", "archaic"], "n",
              "'A cupid' glossed as the god of love; 'sons' rendered as children; 'wife' as spouse."),
        3: _m(4, "Very intelligent; of good qualities; superior among relatives; troubled by windy complaints and "
                 "by fire; talkative; a strong body; steady in quarrels; very strong; few children; many houses; "
                 "an astrologer; fast in action; happy; declined wealth; secret children, which the translator "
                 "glosses as children outside the marriage; wise; never lonely; much to say; wealth through the ruler.",
              ["gender", "health", "archaic"], "n",
              "'Issues' and 'sons' rendered as children; 'kings' as the ruler. The translator's gloss on the "
              "secret children is kept, in our words."),
        4: _m(5, "Profound; exalted; broad-faced; wise, virtuous and given to pleasures; cunning; a lovely "
                 "appearance; compassionate; works without fear; anger that lasts a short while; lean; "
                 "self-willed; very wealthy; dear to the mother; stubborn; stronger than enemies; apart from own "
                 "people; few children.",
              ["gender"], "n", "'Issues' rendered as children."),
        5: _m(6, "Dirty; limited happiness and little wealth; very intelligent; virtuous; hates relatives; "
                 "comfortable; phlegmatic and windy in temperament; more daughters and few sons; a beautiful face; "
                 "fond of the opposite sex; very fickle-minded; dear to relatives; wise; long-lived; sweet in "
                 "talk; intent on gathering money; a peaceful end to life; an eye on others' money.",
              ["gender", "health"], "n",
              "'Will like women' rendered as fond of the opposite sex. Kept whole. It names the end of life, "
              "so it is shown only on request.", sensitive=True),
        6: _m(7, "Virtuous; of good qualities; broad-minded; smiling; has a spouse; distressed; an expert trader; "
                 "fond of fun; wise; helpful to relatives; no sons; not stout in body; rich; a name after a god; "
                 "fond of liquid food; the last child of the family.",
              ["gender"], "n",
              "'Wife' rendered as spouse. Kept whole. It names the lack of sons, so it is shown only on request.",
              sensitive=True),
        7: _m(8, "Honey-coloured eyes; without preceptors; expert in arguments; long-faced; given to vicious "
                 "deeds; a peaceless end; dear to the ruler; sick in childhood; short-lived; unfavourable to "
                 "relatives; a poet; a religious advocate; strong; troubles of the blood vessels; attached to "
                 "mean people.",
              ["health", "archaic"], "h",
              "'Sovereign' rendered as the ruler. Kept whole. It names a short life and the end of life, so it "
              "is shown only on request.", sensitive=True),
        8: _m(9, "Long-faced; beautiful; many enemies; dark-eyed; profound knowledge of the sacred learning; "
                 "self-controlled; declined wealth; heavy expenses; not well-disposed to own children; highly "
                 "respected by the learned; self-respecting; virtuous; greatly strong; very long-lived; a miser; "
                 "without spouse and children.",
              ["gender"], "n",
              "'Sastras' glossed as the sacred learning; 'sons' rendered as children; 'wife' as spouse. Kept "
              "whole. It names the lack of a spouse and children, so it is shown only on request.",
              sensitive=True),
        9: _m(10, "Short in stature; expert; very valorous; no wealth in the middle part of life; a wanderer who "
                  "travels long distances; fickle-minded; subject to calamities and troubles; greatly sattvic in "
                  "disposition; dear to people; defective organs of the five senses; attached to the opposite "
                  "sex; troubled by own children; rheumatic; the affection of older women.",
              ["gender", "health"], "n",
              "'Attached to women' rendered as attached to the opposite sex; 'sons' as children. 'Older ladies' "
              "is kept as the text's own dated phrase."),
        10: _m(11, "A long body; an appearance like a pot; does wrong in secret; talkative; many children; happy; "
                   "no ancestral property; a wanderer; hated by the virtuous; deaf; heart disease; lazy and "
                   "sensual; mentally deranged; brings trouble through own acts and speech; holds others' money.",
               ["gender", "health"], "n",
               "'Sons' rendered as children. Deafness, heart disease and the deranged mind are the text's own "
               "dated view, not advice."),
        11: _m(12, "Beautiful; strong-spirited in speech; sick; lives in foreign places; wins the opposite sex; "
                   "more than one marriage.",
               ["gender", "health"], "n",
               "'Win women' rendered as wins the opposite sex; 'many wives' as more than one marriage. The "
               "printed translation is shorter than the verse. Only what it prints is given."),
    },
}

# --- ch.21: each graha in each house. house 1-12 ----------------------------------------
IN_HOUSE = {
    "sun": {
        1: _h(1, "Not quiet or calm, not many children, unkind, fond of war, weak-sighted, of few words, a life in "
                 "other countries, happy.", ["gender", "health"], "n", "'Sons' rendered as children."),
        2: _h(4, "Diseases of the face, wealthy, the anger of the ruler, fear of theft.",
              ["health", "archaic"], "g", "'Royal wrath' glossed as the anger of the ruler."),
        3: _h(4, "Irascible, strong, famous, with death coming among the relatives.", ["health"], "h",
              "Kept whole. It names the death, so it is shown only on request.", sensitive=True),
        4: _h(5, "No money of one's own, distressed, wise, valorous."),
        5: _h(5, "A fast speaker, a sharp memory, few children, not wealthy.", ["gender"], "n",
              "'Sons' rendered as children."),
        6: _h(6, "A minister of the ruler or a leader, learned, famous.", ["archaic"], "g",
              "'King's minister' glossed as a minister of the ruler."),
        7: _h(6, "Playful, not attached to the spouse, an unquiet disposition.", ["gender"], "n",
              "'Wife' rendered as spouse."),
        8: _h(7, "Defective eyesight, not many children, both sickness and fame in life.", ["health"], "h",
              "The illness is the text's own dated view, not advice."),
        9: _h(7, "Virtuous, with spouse and children, a dislike of the father.", ["gender"], "n",
              "'Wife and sons' rendered as spouse and children."),
        10: _h(8, "Always at the work of the ruler, brave, fond of battle, widely famous.", ["archaic"], "g",
               "'Royal duties' glossed as the work of the ruler."),
        11: _h(8, "Very rich, amicable helpers, dear to the ruler.", ["slavery", "archaic"], "g",
               "'Servants' rendered as helpers; 'king' as the ruler."),
        12: _h(9, "No money, disabled, afflicted, a life in other countries.", ["health"], "h",
               "The second half of the verse is a general rule and is in the house note."),
    },
    "moon": {
        1: _h(10, "With Aries, Taurus or Cancer rising: wealthy, happy, equal to a ruler. With any other sign "
                  "rising: no gift of speech, wisdom, wealth or strength.", ["archaic"], "g",
              "Both halves of the verse are given, each with its own condition. 'King' glossed as a ruler."),
        2: _h(11, "Courageous, rich, dear to the opposite sex, happy with little.", ["gender"], "n",
              "'Dear to women' rendered as dear to the opposite sex."),
        3: _h(11, "A tendency to slander, unkind, cunning."),
        4: _h(12, "Sweet food, modest, addicted to the opposite sex, happy.", ["gender"], "n",
              "'Addicted to women' rendered as addicted to the opposite sex."),
        5: _h(12, "A spouse, wisdom and strength, with wealth that is hard earned.", ["gender"], "n",
              "'Wife' rendered as spouse."),
        6: _h(13, "Idle, poor, many enemies, one who overpowers the siblings.", ["health"], "h",
              "'Co-borns' rendered as siblings."),
        7: _h(13, "Close to the spouse, a leading person in the service of the ruler, liberal.",
              ["gender", "archaic"], "n", "'Wife' rendered as spouse; 'king' as the ruler."),
        8: _h(14, "Wealthy, enjoys luxuries, wise, very courageous."),
        9: _h(14, "Virtuous, talkative, goes after the opposite sex, presides over money.", ["gender"], "n",
              "'Go after women' rendered as goes after the opposite sex."),
        10: _h(15, "Gathers money by all fair means, with an artful and clever spouse.", ["gender"], "n",
               "'Wife' rendered as spouse."),
        11: _h(15, "Rich, a good scholar, owns cows, acceptable to the ruler, modest.", ["archaic"], "g",
               "'King' glossed as the ruler."),
        12: _h(16, "Afflicted eyes, a defective limb, suffering through the opposite sex, fickle-minded. In its "
                   "own or exaltation sign there, or when waxing: happiness and wealth.",
               ["gender", "health"], "n",
               "'Sufferings from women' rendered as suffering through the opposite sex. Both halves of the "
               "verse are given, each with its own condition."),
    },
    "mars": {
        1: _h(17, "An injured limb, brave, strong, respected, mighty, fickle-minded, short-lived, wild, idle, "
                  "troubled by bilious disease.", ["health"], "h",
              "Kept whole. It names a short life, so it is shown only on request.", sensitive=True),
        2: _h(18, "High expenses, a crippled limb, harsh in speech.", ["health"], "h",
              "Only the first sentence of the printed translation. Its second sentence stands under the "
              "3rd-house word in the Sanskrit on the page, so it is assigned to neither house."),
        4: _h(19, "Wishes to live in the houses of others, sick, wealthy.", ["health"], "h",
              "The illness is the text's own dated view, not advice."),
        5: _h(19, "Grieved, ill-natured, quite intelligent."),
        6: _h(20, "Base and idle."),
        7: _h(20, "Subdued by the spouse, a life in foreign countries.", ["gender"], "n",
              "'Wife' rendered as spouse."),
        8: _h(20, "A difficult existence, forsaken by spouse and children.", ["gender"], "n",
              "'Wife and sons' rendered as spouse and children. Kept whole. It names the loss of the family, "
              "so it is shown only on request.", sensitive=True),
        9: _h(21, "One who kills people on the road.", [], "h",
              "Kept whole, as the text's own dated view. It names killing, so it is shown only on request.",
              sensitive=True),
        10: _h(21, "Dear to the public, highly intelligent."),
        11: _h(21, "Excellent qualities."),
        12: _h(21, "A fallen person, and disabled.", ["health"], "h",
               "The disability is the text's own dated view, not advice."),
    },
    "mercury": {
        1: _h(22, "Learned, wealthy, kind."),
        2: _h(22, "Rich and lucky."),
        3: _h(22, "Rich through one's own good qualities."),
        4: _h(22, "Scholarly and learned."),
        5: _h(23, "Very intelligent, sweet in speech, wise, accepted even by scholars."),
        6: _h(23, "Argumentative, hates the public, lives in foreign countries."),
        7: _h(24, "A student of Mimamsa who knows the right and wrong course of action, liberal-minded, widely famous."),
        8: _h(24, "Famous, a lord of money, a ruler, wise.", ["archaic"], "g", "'King' glossed as a ruler."),
        9: _h(25, "Very brave, wealth and grain, very enthusiastic."),
        10: _h(25, "A lord of money, gives donations, intelligent, famous."),
        11: _h(26, "Earns in several fair ways, rich, dear to the opposite sex, of good qualities.", ["gender"], "n",
               "'Dear to women' rendered as dear to the opposite sex."),
        12: _h(26, "Cruel, unkind, a spendthrift."),
    },
    "jupiter": {
        1: _h(27, "Long-lived, wise, happy. The verse says this does not apply when the planet is in its sign of fall."),
        2: _h(27, "Wealthy, a good speaker, kind, interested in worshipping the gods."),
        3: _h(28, "A bad disposition, no wealth, ominous to siblings and relatives.", [], "h",
              "'Co-born' rendered as siblings. Kept whole. It names harm to loved ones, so it is shown only on request.",
              sensitive=True),
        4: _h(28, "Happy, a good spouse, good food, residence and conveyances.", ["gender"], "n",
              "'Wife' rendered as spouse."),
        5: _h(29, "A good spouse and children, fortunate, a scholar, an able speaker.", ["gender"], "n",
              "'Wife and sons' rendered as spouse and children."),
        6: _h(29, "No enemies, a minister of the ruler, prudent.", ["archaic"], "g",
              "'Minister of the king' glossed as a minister of the ruler."),
        7: _h(30, "A good spouse and children, a better scholar than before.", ["gender"], "n",
              "'Wife and sons' rendered as spouse and children."),
        8: _h(30, "A long life, a ruler, learned, the force of enemies destroyed.", ["archaic"], "g",
              "'King' glossed as a ruler."),
        9: _h(31, "All kinds of happiness, learned, splendid, virtuous, wealthy."),
        10: _h(31, "Wide fame, engaged in good acts, very wealthy."),
        11: _h(32, "Gains from various sources, head of a treasury, a principal member of the clan, well versed."),
        12: _h(32, "A defective limb, money spent on charity and dances.", ["health"], "h",
               "The defect is the text's own dated view, not advice."),
    },
    "venus": {
        1: _h(33, "Beauty like the god of love, good qualities, won over by the opposite sex, wealthy, well versed.",
              ["gender", "archaic"], "n",
              "'Manmatha' glossed as the god of love; 'won by women' rendered as won over by the opposite sex."),
        2: _h(33, "Conscientious, wealthy, a cheerful face, kind."),
        3: _h(34, "Joins base partners for the sake of pleasure, without wealth and luxuries.", ["gender"], "n",
              "'Base women' rendered as base partners."),
        4: _h(34, "Happy, forgiving, kind, with spouse and children.", ["gender"], "n",
              "'Wife and sons' rendered as spouse and children."),
        5: _h(35, "A minister of the ruler or a leader, daughters, learned.", ["archaic"], "g",
              "'King's minister' glossed as a minister of the ruler."),
        6: _h(35, "Without enemies, cunning, sickly, with loss of wealth and children.", ["health", "gender"], "n",
              "'Sons' rendered as children. Kept whole. It names the loss of children, so it is shown only on request.",
              sensitive=True),
        7: _h(36, "Infatuated with passion, hates friends, close to chief persons."),
        8: _h(36, "Of varied nature, sick, with spouse and children, delighted.", ["health", "gender"], "n",
              "'Wife' rendered as spouse."),
        9: _h(37, "When strong there: wisdom, virtues, luxuries, a spouse and children.", ["gender"], "n",
              "The verse's own condition, strength, is stated and not tested. 'Wife and sons' rendered as a "
              "spouse and children."),
        10: _h(37, "Dear to the opposite sex, a minister of the ruler, digs wells and tanks for the public.",
               ["gender", "archaic"], "n",
               "'Dear to women' rendered as dear to the opposite sex; 'king's minister' as a minister of the ruler."),
        11: _h(38, "Superior knowledge, wealth, kindness, gains, satisfaction."),
        12: _h(38, "Goes after the opposite sex, otherwise righteous, but undutiful. In its own or exaltation "
                   "sign there: wealthy, and married to a famous person.", ["gender"], "n",
               "'Go after women' rendered as goes after the opposite sex; 'a famous lady' as a famous person. "
               "Both halves of the verse are given, each with its own condition."),
    },
    "saturn": {
        1: _h("39-40", "Very sick in childhood, dirty, a wanderer, wicked in nature, not loyal to the opposite sex, "
                       "windy in temperament, disabled. In its own or exaltation sign there: principal in the "
                       "clan, wise, wealthy, a ruler.", ["gender", "health", "archaic"], "n",
              "'Not loyal to the fair sex' rendered as not loyal to the opposite sex; 'king' as a ruler. Both "
              "halves are given, each with its own condition."),
        2: _h(41, "No money left by the father, self-respect, courage, wealth, learned."),
        3: _h(41, "Brave, unkind, witty, disrespected."),
        4: _h(42, "Troubled by own relatives, not many children, unhappy.", ["gender"], "n",
              "'Sons' rendered as children."),
        5: _h(42, "Dull, a limited number of children, eye diseases, a wanderer.", ["gender", "health"], "n",
              "'Sons' rendered as children."),
        6: _h(43, "Helpful, free from enemies and diseases, very famous."),
        7: _h(43, "Mean, fickle-minded, grieved, fond of the spouse though the spouse is wicked.", ["gender"], "n",
              "'Wife' rendered as spouse. Kept whole. It judges the spouse's character, so it is shown only on request.",
              sensitive=True),
        8: _h(44, "Wealthy, sick, not many children, weak-sighted, fickle-minded.", ["gender", "health"], "n",
              "'Sons' rendered as children."),
        9: _h(44, "Holds the flag of dharma aloft, a great expert, greatly wise and just, with children.",
              ["gender"], "n", "'Sons' rendered as children."),
        10: _h(45, "A good mental disposition, wealthy, chief among own people, happy.", ["caste"], "n",
               "The translation prints 'chief of his caste'. Rendered as chief among own people. No rank of "
               "caste is carried."),
        11: _h(45, "Of lordly disposition, famous, a scientist, expert in the use of weapons and in surgery."),
        12: _h(46, "Blames others, burdened with heavy expenditure, unhappy."),
    },
}
