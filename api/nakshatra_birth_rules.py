"""
The description of a person by the BIRTH NAKSHATR (the Moon's Nakshatr), from two
classical texts. CLASSICAL tier, each text on its own line, never blended.

1. Bṛhat Jātaka of Varāhamihira, ch.16 (Nakṣatra-phala), B. Suryanarain Row tr., 1919
   (public domain) — the edition already registered for chs 17, 18 and 20. Read from
   the PAGE IMAGES on 2026-12-14: printed pp.187-188 = PDF pp.183-184 (the scan has
   no text layer).
   ⚠ PRINTED p.186 IS MISSING FROM THE SCAN (PDF p.182 is printed p.185, PDF p.183 is
   printed p.187). It carries stanzas 1-4: Ashwini, Bharani, Krittika, Rohini,
   Mrigashira, Ardra and Punarvasu. Those seven have NO Bṛhat Jātaka entry here and
   the payload says so (`missing`). Do not fill them from memory or another site.
2. Horā Sāra of Pṛthuyaśas, ch.28 vv.1-27, R. Santhanam tr. (Ranjan Publications).
   Read from the PAGE IMAGES on 2026-12-14: printed pp.308-313 = PDF pp.314-319 of
   "Hora Sara RSanthanam Eng.pdf". All 27 Nakshatrs.

The gists are site-authored renderings of each translation, per
docs/classical-sources-policy.md §5. The WHOLE description is kept, the unflattering
with the flattering ("a thief", "a cheat", "cruel" stay). Gendered terms are
neutralised ("sons" → children, "wife" → spouse, "many wives" → more than one
marriage, "after women" → amorous, "king" → ruler, "Brahmins" → the learned).
An undated "long-lived" is kept as the text's word. No lifespan is dated.

SENSITIVE (CLAUDE.md rule 2): three Horā Sāra verses name harm to or the loss of a
loved one (Rohini: ominous to the mother. Dhanishta: loss of the spouse. Shatabhisha:
loss of children and siblings). They carry `sensitive: True`. The page shows such a
passage only when the reader asks, and then WHOLE.

NOT REGISTERED from Horā Sāra ch.28: v.28 (the fortnight and the star's strength) and
v.29 (female births in eight Nakshatrs "to be avoided": a verdict on a person and a
death line).

The Sanskrit on the pages is not re-translated here.
"""

SOURCES = {
    "brihat_jataka": {
        "id": "brihat_jataka", "text": "Bṛhat Jātaka", "author": "Varāhamihira",
        "date": "~550 CE", "translator": "B. Suryanarain Row, 1919 (public domain)",
        "tier": "classical",
    },
    "hora_sara": {
        "id": "hora_sara", "text": "Horā Sāra", "author": "Pṛthuyaśas",
        "date": "after Varāhamihira (traditionally his son)", "translator": "R. Santhanam",
        "tier": "classical",
    },
}

NAMES = ["Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu",
         "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta",
         "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha", "Mula", "Purva Ashadha",
         "Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha", "Purva Bhadrapada",
         "Uttara Bhadrapada", "Revati"]

_CLOSE = "Rendered closely from the translation; the whole description is kept."


def _hs(verse, gist, note="", sensitive=False):
    return {"source": "hora_sara", "citation": f"Horā Sāra 28.{verse}", "gist": gist,
            "confidence": "page_image", "sensitive": sensitive,
            "adaptation_note": note or _CLOSE}


def _bj(stanza, gist, note=""):
    return {"source": "brihat_jataka", "citation": f"Bṛhat Jātaka 16.{stanza}", "gist": gist,
            "confidence": "page_image", "sensitive": False,
            "adaptation_note": note or _CLOSE}


# index 0-26 (Ashwini … Revati)
HORA_SARA = [
    _hs(1, "Scholarly; steady; expert; faithful to one's duties; an important person of the family; self-respecting; a small eater; much respected; of medium standing."),
    _hs(2, "A quiet mind; unsteady in thinking; amorous; dear to siblings; self-respecting; courageous; helpful to friends; long-lived; few children.",
        "'After women' rendered as amorous; 'brothers' as siblings; 'sons' as children."),
    _hs(3, "Unable to correct a wrong course; strong; fickle-minded; many kinds of food at hand; extremely brilliant; many dwelling places; very talkative."),
    _hs(4, "Plenty of hair on the upper part of the body; the head of a group; marks on the back, face and sides; a cheat of others; ominous to the mother; wealthy; learned.",
        "Kept whole. It names harm to the mother, so it is shown only on request.", sensitive=True),
    _hs(5, "Fickle-minded; broad-bodied; sickly; prone to several accidents in childhood; enthusiastic; many enemies and miseries."),
    _hs(6, "A wavering mind; a crafty speaker; one who takes others' money by theft; self-respecting; few children; long-lived; money from the ruler.",
        "'Sons' rendered as children; 'royal money' as money from the ruler."),
    _hs(7, "Liberal in giving; happy; of good qualities; a dunce; sick, and troubled by thirst; satisfied with a small income; of little wisdom."),
    _hs(8, "Very quick to anger; intelligent; bold; talkative; learned in many branches; helpful to relatives; a thief; wealthy; independent."),
    _hs(9, "Cruel, or of harmful tendencies; fickle-minded; eloquent; a leader of people; wise; much money, with income in several ways; few children; cunning.",
        "'Sons' rendered as children; 'lead men' as a leader of people."),
    _hs(10, "Wise; modest; lasting enemies; praised by the virtuous; cruel; many people in service; an enjoyer of luxuries; respectful to the gods and to the father; very industrious."),
    _hs(11, "An affable speaker; liberal in giving; mean-minded, or depressed; burdened with varied expenses; obedient helpers; famous; dear to the ruler; afraid of war.",
        "'Servants' rendered as helpers; 'king' as the ruler."),
    _hs(12, "Liked by the spouse, or by the opposite sex; fortunate; a leader of people; wise; income from the ruler; more than one marriage; a liberal mind; fond of luxury; talks much.",
        "'Many wives' rendered as more than one marriage; 'wife (or women)' as the spouse, or the opposite sex."),
    _hs(13, "Sensually disposed; clever; good at speaking; thievishly disposed; rich; intent on living in foreign places; eager in war; very expert; an overcomer of enemies."),
    _hs(14, "A liking for bad company in love; sinful; enthusiastic in several ways; argumentative; luxurious robes; a life in foreign countries; happy.",
        "'Will like bad women' rendered as a liking for bad company in love."),
    _hs(15, "Mild; happy; compassionate; affable; virtuous; in debt; a life in foreign places; hateful towards relatives; simple in dress; few children.",
        "'Sons' rendered as children."),
    _hs(16, "Jealous; talks too much; with children, a spouse, money and much wisdom; respectful to the learned and to teachers; liberal in giving; subject to eye disease.",
        "'Brahmins' glossed as the learned; 'sons, wife' as children, a spouse."),
    _hs(17, "Troubled by hunger and thirst; sorrowful; kind; virtuous; fortunate; wandering, with a life in foreign places."),
    _hs(18, "Contented; virtuous; many children and friends; quite quick to anger; troubled by relatives; foremost in the family.",
        "'Sons' rendered as children."),
    _hs(19, "Wise; happy; rich; prone to disease; a great thief; fortunate; unsteady in mind; the eldest among the siblings; a ruler.",
        "'A king' kept as a ruler: the text's idiom for authority."),
    _hs(20, "Firm in friendship; modest; many children; a leader of people; intelligent; an eater of savoury food; pleasure from the spouse; dear to the ruler.",
        "'Sons' rendered as children; 'wife' as spouse; 'king' as the ruler."),
    _hs(21, "Fond of fun; modest; many enemies; distressed; distinguished knowledge; wandering; more than one marriage; kind.",
        "'Many wives' rendered as more than one marriage."),
    _hs(22, "Knowledge of the sacred learning; a life in foreign countries; an excellent spouse; wealthy and famous; few children; many enemies; troubled by many expenses; a person of authority; happy.",
        "'Vedas' glossed as the sacred learning, the translator's own alternative; 'a lord' as a person of authority."),
    _hs(23, "Wealthy; liberal in giving; courageous; loss of the spouse; happy in foreign countries; untruthful; talkative; fond of dancing and singing.",
        "Kept whole. It names the loss of the spouse, so it is shown only on request.", sensitive=True),
    _hs(24, "Foul-mouthed or garrulous; a cheat; dependent on others; loss of children and siblings; wealthy; fickle-minded; miserly; cunning; an overcomer of enemies.",
        "Kept whole. It names the loss of children and siblings, so it is shown only on request.", sensitive=True),
    _hs(25, "Unfaithful in love; no fixed home; hard to win over; an enjoyer; money from the ruler; base; dutiful; long-lived.",
        "'Adulterous' rendered as unfaithful in love: it is the text's word about the person described."),
    _hs(26, "A good speaker; happy; with children; lasting enemies; virtuous; timid; greedy; intent on amassing money."),
    _hs(27, "A full span of life; fortunate; led by the opposite sex; self-respect and pride; spirited; very courageous; spiteful.",
        "'At the disposal of women' rendered as led by the opposite sex."),
]

# index 0-26. None = the page that carries the stanza is missing from the registered scan.
BRIHAT_JATAKA = [None] * 7 + [
    _bj(5, "Control over the passions; popular; learned; rich; charitable."),
    _bj(5, "A dissembler; clever in selfishness; sinful; ungrateful; a cheat."),
    _bj(6, "Many people in service and great wealth; an enjoyer; respectful to elders and to the gods; very enterprising."),
    _bj(6, "Sweet in speech; liberal; handsome; fond of travelling; in the service of the ruler.",
        "'Royal servant' rendered as in the service of the ruler."),
    _bj(7, "Popular; property earned by one's own effort; an enjoyer; happy."),
    _bj(7, "Enterprising; intelligent, or by the other sense the translator prints, shameless; given to drink; cruel; thievish.",
        "The translator prints 'intelligent or (shameless)'. Both are kept."),
    _bj(8, "A wearer of varied clothes and garlands; good looks and well-formed limbs."),
    _bj(8, "Polite; a merchant; kind-hearted, or by another reading unable to bear thirst; sweet-tongued; generous.",
        "The translator notes two readings in this stanza: generous, and thirsty. Both are kept."),
    _bj(9, "Jealous; avaricious; handsome; a clever speaker, or by another reading clever at earning money; quarrelsome.",
        "The translator notes two readings: a clever speaker, and clever in earning money. Both are kept."),
    _bj(9, "A master or chief; a life in foreign countries; unable to bear hunger; fond of travelling."),
    _bj(10, "Few friends; contented; charitable; very irritable."),
    _bj(10, "Proud; rich; happy; good; steady; an enjoyer."),
    _bj(11, "A good and pleasant spouse; proud; a steady friend.", "'Wife' rendered as spouse."),
    _bj(11, "Polite; knowing; virtuous; many friends; grateful; popular."),
    _bj(12, "Prosperous surroundings; learned; good; liberal, or by the other sense the translator prints, liberal to the spouse; wealthy; renowned.",
        "The translator prints 'liberal or liberal to wife'. Both are kept; 'wife' rendered as spouse."),
    _bj(12, "Liberal; rich; courageous; fond of music; fond of money."),
    _bj(13, "Plain and truthful; struck by sorrow through the opposite sex; an overcomer of enemies; adventurous; irreconcilable.",
        "'Through females, etc.' rendered as through the opposite sex; 'killer of enemies' as an overcomer of enemies."),
    _bj(13, "Sorrowful; loss of money through the opposite sex; skilful; miserly.",
        "The translator notes two readings here: overcome by the opposite sex and wealthy and clever, or one whose wealth is won away by them. His printed text is the second."),
    _bj(14, "A good speaker; happy; many children and grandchildren; successful over enemies; charitable."),
    _bj(14, "Well-formed limbs; popular; courageous; clean; wealthy.", "'Well developed organs' rendered as well-formed limbs."),
]

# The translator's note at the end of Bṛhat Jātaka ch.16 (printed p.188).
STRENGTH_NOTE = {
    "source": "brihat_jataka", "citation": "Bṛhat Jātaka ch.16, translator's note (p.188)",
    "gist": "These results follow the strength of the Moon. A weak Moon gives faint traces of them. A strong Moon gives them more fully.",
    "confidence": "page_image",
}

MISSING_BJ = ("The registered scan of this edition lacks printed p.186, which carries "
              "stanzas 1-4 (Ashwini to Punarvasu).")


def birth_nakshatra(index: int) -> dict:
    """The registered descriptions for the Moon's Nakshatr. `index` is 0-26."""
    if not isinstance(index, int) or not 0 <= index <= 26:
        raise ValueError("nakshatra index must be 0-26")
    readings, missing = [], []
    bj = BRIHAT_JATAKA[index]
    if bj is None:
        missing.append({"source": "brihat_jataka", "reason": MISSING_BJ})
    else:
        readings.append(dict(bj))
    readings.append(dict(HORA_SARA[index]))
    # "source" (not "sources"): prose.scrub_payload leaves that key alone, so the
    # author names survive the references-off scrub for the references-on view.
    return {"index": index, "name": NAMES[index], "source": SOURCES,
            "readings": readings, "missing": missing, "note": STRENGTH_NOTE}
