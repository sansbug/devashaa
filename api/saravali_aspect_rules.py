"""
Sārāvalī of Kalyāṇa Varma, tr. R. Santhanam (Ranjan) — CLASSICAL tier.

The ASPECT verses of chs 22-29: a graha in a sign (or in the signs of one lord), aspected by
each of the other grahas. Read from the PAGE IMAGES of the registered edition (the owner's
scans in C:\\books\\astro: "164157307-Saravali-Vol-1.pdf" for chs 22-26,
"109734406-46053780-Saravali-Vol-2.pdf" for chs 27-29), 2026-12-14.

Each entry is a short GIST of what the translation prints, in our words: a rendering, never
a reproduction, and never our own translation of the Sanskrit. The whole result is kept, the
unflattering with the flattering. The translator's Notes are not used.

Policy renderings (docs/classical-sources-policy.md §5): "sons" → children, "wife" → spouse,
"women" / "fair sex" → the opposite sex, "king" → the ruler, "servants" → helpers,
"prostitutes" → courtesans, "Sastras" → branches of learning. Disease and poverty stay as the
text's own dated view, not advice.

`sensitive: True` marks an entry that names a death, a short life, the loss or lack of a
child, a spouse or a parent, a spouse's character or fidelity, or the native's own adultery.
The page shows such an entry WHOLE and only when the reader asks.

Shape: ASPECTS[graha][group][aspector] = entry. A group is the set of signs the verse block
names (sign index 0 = Aries … 11 = Pisces), in the chapter's order.
The chart test is in `aspects_for()`: the graha is in one of the group's signs and the
aspector casts a FULL graha dṛṣṭi on it (BPHS ch.26 vv.2-5, the engine's `drishti`). The
texts do not say here which strength of aspect is meant: the full aspect is the strict reading.

Not registered: 23.15 (the parents' span of life), ch.24 (the Moon's navāṁśa aspects) and the
translator's Notes. 25.40's translation prints "Mars in Taurus/Libra" inside the block for
Mercury's signs: the verse and its heading are followed. 29.46 is printed twice on the page.
"""
SOURCE = {
    "id": "saravali", "text": "Sārāvalī", "author": "Kalyāṇa Varma",
    "date": "~9-10th c. CE", "translator": "R. Santhanam (Ranjan Publications)",
    "tier": "classical",
}

MARS_S, VENUS_S, MERC_S, JUP_S, SAT_S = (0, 7), (1, 6), (2, 5), (8, 11), (9, 10)


def _e(ch, verse, gist, sensitive=False, classes=(), note=""):
    return {
        "citation": f"Sārāvalī {ch}.{verse}",
        "gist": gist,
        "adaptation": {"classes": list(classes), "action": "neutralise" if classes else "clean", "note": note},
        "confidence": "page_image",
        "sensitive": sensitive,
    }


def _block(ch, first, rows):
    """Six verses in the chapter's fixed order of aspectors. `rows` maps aspector -> (gist, ...)."""
    out = {}
    for i, (asp, row) in enumerate(rows.items()):
        gist, *rest = row if isinstance(row, tuple) else (row,)
        sens = bool(rest and rest[0])
        classes = rest[1] if len(rest) > 1 else ()
        note = rest[2] if len(rest) > 2 else ""
        out[asp] = _e(ch, first + i, gist, sens, classes, note)
    return out


G = ("gender",)
H = ("health",)
A = ("archaic",)

ASPECTS = {}

# --- ch.22: the Sun (Vol 1, printed pp.243-258) ---------------------------------------
ASPECTS["sun"] = {
    MARS_S: _block(22, 4, {
        "moon": ("Fond of giving gifts, many helpers, charming, dear to the opposite sex, a soft physique.", False, G),
        "mars": "Shows courage in battle, cruel, eyes, hands and legs of a blood-red colour, splendid, strong.",
        "mercury": ("In service, does the work of others, not much wealth, without strength, much grief, a dirty body.", False, ("slavery",)),
        "jupiter": ("Plenty of money, a giver, a minister of the ruler, a judge, a foremost person.", False, A),
        "venus": ("The spouse of a bad partner, many enemies, few relatives, poor, afflicted by leprosy.", True, G + H,
                  "'Husband of a bad woman' rendered as the spouse of a bad partner. It judges the spouse, so it is shown only on request."),
        "saturn": ("Grief from bodily ailments, intense passion in undertakings, dull-witted.", False, H),
    }),
    VENUS_S: _block(22, 12, {
        "moon": ("Addicted to courtesans, soft-spoken, many women as dependents, a livelihood through water.", False, G),
        "mars": "Brave, fond of battle, bright in appearance, wealth and fame through valour, deformed.",
        "mercury": "Skilful in drawing, writing, poetry, authorship and singing, a good physique.",
        "jupiter": ("Many foes and friends, a minister of the ruler, beautiful eyes, splendid, a pleased ruler.", False, A),
        "venus": ("A ruler or a minister of the ruler, with spouse, wealth and many pleasures, wise, timid.", False, G + A),
        "saturn": ("Mean, indolent, unions with aged partners, wicked, troubled by diseases.", False, G + H,
                   "'Cohabit with aged women' rendered as unions with aged partners."),
    }),
    MERC_S: _block(22, 20, {
        "moon": "Troubled by enemies and relatives, distressed by visits to foreign countries, given to wailing.",
        "mars": "Fear from enemies, quarrels, grief over a loss in battle, poor, bashful.",
        "mercury": ("A history like that of a ruler, famous, with relatives, free from enemies, eye diseases.", False, A + H),
        "jupiter": ("Knowledge of many branches of learning, a messenger of the ruler, travel to foreign countries, fierce, always bewildered.", False, A),
        "venus": ("With money, spouse and children, fewer friends, free from sickness, happy, fickle-minded.", False, G),
        "saturn": ("Many helpers, anxious, maintains many relatives, delighted, crafty.", False, ("slavery",)),
    }),
    (3,): _block(22, 28, {
        "moon": ("A ruler or equal to a ruler, rich by business through water, cruel.", False, A),
        "mars": ("Consumption and fistula, dejected on account of relatives, a slanderer.", False, H),
        "mercury": ("Famous for learning and honour, dear to the ruler, skilful, destroys enemies.", False, A),
        "jupiter": ("Pre-eminent, a ruler, a minister or an army chief, very famous, learned in the arts.", False, A),
        "venus": ("Leads the spouse, money through the spouse, helpful to others, fierce in battle, sweet in speech.", False, G,
                  "'Subordinate his wife (or women)' rendered as leads the spouse."),
        "saturn": ("Phlegmatic and windy disorders, wicked, a tale-bearer.", False, H),
    }),
    (4,): _block(22, 36, {
        "moon": ("A scholar, a good spouse, phlegmatic disorders, dear to the ruler.", False, G + H + A),
        "mars": ("Interested in the spouses of others, courageous, valorous, revolutionary, formidable, a chief.", True, G,
                 "'Others' wives' rendered as the spouses of others. It names adultery, so it is shown only on request."),
        "mercury": "A scholar, a writer, a gambler, wandering by nature, mean, of great strength.",
        "jupiter": "Builds temples, gardens and tanks, predominant strength, likes loneliness, highly intelligent.",
        "venus": ("A bad name, troubled by leprosy, unkind, shameless.", False, H),
        "saturn": ("Skilful in creating obstacles, a eunuch, a cause of grief to others.", False, G),
    }),
    JUP_S: _block(22, 50, {
        "moon": ("Eloquent speech, wisdom, wealth and children, equal to a ruler, without misery, a pleasing body.", False, G + A),
        "mars": "Fame through battle, clear speech, money and happiness, short-tempered.",
        "mercury": "Sweet speech, knowledge of writing, literature, the arts, assembly, journeys and minerals.",
        "jupiter": ("Moves in the palaces of rulers or is a ruler, with elephants, horses and wealth, ever after learning.", False, A),
        "venus": ("Enjoys partners of a superior class, with scents and garlands, peaceful.", False, G,
                  "'Women of superior class' rendered as partners of a superior class."),
        "saturn": "Unclean, eats the food of others, joins bad company, breeds animals.",
    }),
    SAT_S: _block(22, 58, {
        "moon": ("Highly cunning, loss of wealth and happiness through befriending the opposite sex.", False, G),
        "mars": ("Troubled by diseases and enemies, wounded by weapons through quarrels, deformed.", False, H),
        "mercury": ("Brave, the nature of a eunuch, takes the wealth of others, all limbs without strength.", False, G + H),
        "jupiter": "Does auspicious deeds, wise, a patron of all, widely famous, intelligent.",
        "venus": ("Deals in conch, coral and ruby, abundant wealth through courtesans and women, happy.", False, G),
        "saturn": ("Destroys enemies, prospers through the honours of the ruler.", False, A),
    }),
}

# --- ch.23: the Moon, sign by sign (Vol 1, printed pp.264-298) --------------------------
# 23.15 (the parents' span of life by the half of Taurus) and the translator's Notes are not registered.
S_MOTHER = "It names harm to the mother, so it is shown only on request."
S_SPOUSE = "It names the lack or loss of a spouse or a child, so it is shown only on request."
S_ADULT = "It names adultery, so it is shown only on request."
ASPECTS["moon"] = {
    (0,): _block(23, 2, {
        "sun": ("Quite irascible, honoured by the ruler, soft, valorous, fond of war.", False, A),
        "mars": ("Diseases of the eyes and teeth, wounds from arrows, windy diseases, urinary disorders.", False, H),
        "mercury": "Teaches various disciplines, good speech, achieves desires, a great poet, widely famous.",
        "jupiter": ("Helpers and abundant riches, a ruler or a minister of the ruler.", False, A),
        "venus": ("Lucky, with children and wealth, an excellent spouse and costly ornaments, eats little.", False, G),
        "saturn": "Jealous, very miserable, very poor, dirty, untruthful.",
    }),
    (1,): _block(23, 9, {
        "sun": "A farmer, very industrious, very rich with helpers and quadrupeds, lends money at interest.",
        "mars": ("Highly libidinous, loss of spouse and friends on account of another woman, steals the heart of the opposite sex, adverse for the mother.", True, G, S_MOTHER),
        "mercury": "Highly learned, knows the code of speech, of pleasing disposition, dear to everyone, of incomparably good qualities.",
        "jupiter": ("A long-living spouse and children, lasting wealth, respectful to the parents, virtuous, very famous.", False, G),
        "venus": "Ornaments, conveyances and houses, comforts of bed and seat, scents, robes and garlands.",
        "saturn": ("Without wealth, inauspicious for the mother and the spouse, with children, friends and relatives.", True, G, S_MOTHER),
    }),
    (2,): _block(23, 17, {
        "sun": "Quite learned, splendid, very beautiful, charitable, very miserable, not rich.",
        "mars": "Very valorous, very learned, with happiness, conveyances, wealth and beauty.",
        "mercury": ("Skilful in producing money, always successful, a ruler who is not overcome.", False, A),
        "jupiter": "A teacher of the branches of learning, famous, truthful, very beautiful, honourable, an eloquent speaker.",
        "venus": ("The company of excellent partners, garlands, robes, conveyances, ornaments and jewels, sportive.", False, G),
        "saturn": ("Without relatives, spouse, happiness and wealth, inimical to the public.", True, G, S_SPOUSE),
    }),
    (3,): _block(23, 24, {
        "sun": ("In the service of the ruler, not rich, a bearer of letters, a guardian of forts.", False, A),
        "mars": ("Valorous, deformed, ominous to the mother, skilful in work.", True, H, S_MOTHER),
        "mercury": ("Spirited, with political wisdom, wealth, spouse and children, a minister of the ruler, happy.", False, G + A),
        "jupiter": ("A ruler, with royal qualities, happy, a good spouse, well-behaved, modest, valorous.", False, G + A),
        "venus": ("With money, gold, spouse, robes and jewels, a head of courtesans, splendid.", False, G),
        "saturn": "Of wandering disposition, miserable, very poor, a liar, a sinner, mean.",
    }),
    (4,): _block(23, 31, {
        "sun": ("Equal to a ruler, excellent qualities, a majestic voice, valorous, fond of intoxicants, widely famous.", False, A),
        "mars": ("An army chief, an excellent spouse, children, wealth and conveyances, superior among people.", False, G),
        "mercury": ("The characteristics and grace of a woman, in the custody of women, serves women, with money, happiness and pleasures.", False, G,
                    "Kept as the text's own dated view of gender."),
        "jupiter": ("Excellent among own people, wide fame, highly virtuous, equal to a ruler.", False, ("caste",) + A,
                    "The translation prints 'among his castemen'. Rendered as among own people. No rank of caste is carried."),
        "venus": ("A spouse, wealth and high knowledge, sickly, in the service of a woman, skilful in love.", False, G + H),
        "saturn": ("An agriculturist, not wealthy, a liar, a guardian of forts, without happiness from the spouse, mean.", False, G),
    }),
    (5,): _block(23, 38, {
        "sun": ("In charge of the wealth of the ruler, famous, keeps the given word, does distinguished acts.", False, A),
        "mars": ("Skilful in mechanical or fine arts, famous, affluent, disciplined, courageous, inauspicious for the mother.", True, (), S_MOTHER),
        "mercury": "Expert in astrology and literature, successful in disputes, highly skilful to a surprising extent.",
        "jupiter": ("Supreme among relatives, happy, carries out the duties of the ruler, keeps the given word, wealthy.", False, A),
        "venus": ("More than one marriage, many kinds of adornment, pleasures and wealth, always blessed with fortune.", False, G),
        "saturn": ("No firm memory, poverty, no happiness, bereft of the mother, controlled by the opposite sex, wealth through women.", True, G, S_MOTHER),
    }),
    (6,): _block(23, 45, {
        "sun": ("Bereft of wealth, diseased, a wanderer, insulted, bereft of enjoyment, children and strength.", True, G + H, S_SPOUSE),
        "mars": ("Sharp, a thief, mean, adulterous, enjoys scents and garlands, wise, eye diseases.", True, H, S_ADULT),
        "mercury": "Skilful in the arts, abundant riches and grains, an auspicious speaker, highly learned, famous in own country.",
        "jupiter": "Always honoured, skilful in the sale and purchase of gems.",
        "venus": "Beautiful, free from sickness, fortunate, strong-bodied, learned, knows many means.",
        "saturn": "Very affluent, sweet in speech, with conveyances, much given to sexual affairs, without happiness, favourable to the mother.",
    }),
    (7,): _block(23, 52, {
        "sun": "Hates people, learned, wandering by nature, rich but not happy.",
        "mars": ("Incomparable courage, equal to a ruler, wealthy, valorous, unconquerable in battle, a voracious eater.", False, A),
        "mercury": "Not skilful, hard in speech, twins as children, tricky, makes fictitious things, an expert singer.",
        "jupiter": "Intent on duties, partial towards people, wealthy, beautiful.",
        "venus": ("Highly intelligent, fortunate, with riches, conveyances and beauty, loss of strength on account of the opposite sex.", False, G),
        "saturn": ("Base children, a tale-bearer, sick, poor, untruthful.", False, G + H),
    }),
    (8,): _block(23, 59, {
        "sun": ("A ruler, affluent, valorous, famous, with incomparable happiness and conveyances.", False, A),
        "mars": "An army chief, very rich, fortunate, famous for valour, a large working force.",
        "mercury": ("Many helpers, an expert astrologer and artist, a skilful dancer.", False, ("slavery",)),
        "jupiter": ("A very attractive physique, a minister of the ruler, with wealth, virtues and happiness.", False, A),
        "venus": ("Happy, beautiful and fortunate, with children, wealth and desire, good friends and a good spouse.", False, G),
        "saturn": ("Sweet in speech, speaks good words, wide knowledge of the branches of learning, truthful, soft, in the service of the ruler.", False, A),
    }),
    (9,): _block(23, 66, {
        "sun": "Penniless, miserable, wandering by nature, interested in the work of others, dirty, clever.",
        "mars": "Abundant riches, highly liberal, fortunate, wealthy, with conveyances, brave.",
        "mercury": ("Dull, fond of living in other places, bereft of the spouse, fickle-minded, without happiness and money.", True, G, S_SPOUSE),
        "jupiter": ("A ruler, incomparably brave, royal qualities, more than one marriage, many children and friends.", False, G + A),
        "venus": ("Joins the spouses of others, with wealth, ornaments, conveyances and garlands, blameworthy, childless.", True, G, S_ADULT),
        "saturn": ("Indolent, dirty, with money, troubled by desire, joins the spouses of others, untruthful.", True, G, S_ADULT),
    }),
    (10,): _block(23, 73, {
        "sun": ("Very dirty in disposition, valorous, like a ruler in appearance, virtuous, an agriculturist.", False, A),
        "mars": "Quite truthful, no inheritance from the mother and elders, indolent, mysterious, interested in the work of others.",
        "mercury": ("Skilful in treating guests well, proficient in music, liked by the opposite sex, less money and less happiness.", False, G),
        "jupiter": ("Owns villages, farm lands and trees, superior houses and fine partners, devoted to enjoyment.", False, G,
                    "'Superior ladies' rendered as fine partners."),
        "venus": ("Base, childless, friendless, timid, censured by preceptors, sinful, a bad spouse, least happy.", True, G, S_SPOUSE),
        "saturn": ("Prominent nails and hair, dirty, seeks union with the partners of others, dull, irreligious, rich in immovable property.", True, G, S_ADULT),
    }),
    (11,): _block(23, 80, {
        "sun": ("Highly libidinous, happy, an army chief, very affluent, a delighted spouse.", False, G),
        "mars": ("Insulted, without happiness, the child of an unchaste mother, interested in sins, valorous.", True, G,
                 "It judges the mother's character, so it is shown only on request."),
        "mercury": ("A ruler, highly intelligent, happy, surrounded and controlled by excellent women.", False, G + A),
        "jupiter": ("Beautiful, fierce, head of a district, very affluent, surrounded by many women.", False, G),
        "venus": ("Skilful in love, fond of dance, instrumental music and song, steals the hearts of the opposite sex.", False, G),
        "saturn": ("Deformed, unfavourable to the mother, distressed by desire, without children, spouse and intelligence, attached to mean partners.", True, G + H, S_MOTHER),
    }),
}
# 23.86, the chapter's own condition, in our words.
MOON_NOTE = {
    "text": "These results come in full when the Moon, its sign and the lord of that sign are all strong.",
    "citation": "Sārāvalī 23.86",
}

# --- ch.25: Mars (Vol 1, printed pp.324-333) ---------------------------------------------
ASPECTS["mars"] = {
    MARS_S: _block(25, 25, {
        "sun": ("With wealth, spouse and children, a minister of the ruler, a justice, famous, a charitable ruler.", False, G + A),
        "moon": ("Bereft of the mother, a wounded body, hates own people, no friends, jealous, daughters as children.", True, G, S_MOTHER),
        "mercury": ("Expert in taking the money of others, a liar, highly libidinous, hostile, a frequent visitor of courtesans.", False, G),
        "jupiter": ("Learned, sweet-spoken, fortunate, dear to the parents, very affluent, an eminent ruler.", False, A),
        "venus": ("Imprisoned on account of the opposite sex, loss of money through them more than once.", False, G),
        "saturn": ("Able to hinder thieves though not valorous, without own people, maintains another woman.", True, G, S_ADULT),
    }),
    VENUS_S: _block(25, 31, {
        "sun": ("Moves in forests and hills, hates the opposite sex, many enemies, a fierce appearance, courageous.", False, G),
        "moon": ("Does not honour the mother, wicked, the lord of many women and dear to them, fears war.", False, G),
        "mercury": ("Promotes quarrels, talks much, a soft body, few children and little wealth, learned in the branches of learning.", False, G),
        "jupiter": "Skilful in music and in playing instruments, fortunate, dear to relatives, pure.",
        "venus": ("A minister of the ruler, liked by the ruler, an army chief, a famous name, happy.", False, A),
        "saturn": "Happy, famous, wealthy, with friends and own people, learned, head of a group of villages, towns or people.",
    }),
    MERC_S: _block(25, 37, {
        "sun": "Learning, wealth and courage, fond of hills, forests and fortresses, highly strong.",
        "moon": ("Happy, wealthy, splendid, guards the women's apartments, with women, manages the residence of the ruler.", False, G + A),
        "mercury": "Skilful in writing, mathematics and poetry, garrulous, a liar, a sweet speaker, a messenger, endures much misery.",
        "jupiter": ("A representative of the ruler, bright, goes to foreign countries as an envoy, skilful in all doings, a leader.", False, A,
                    "The translation prints 'Mars in Taurus/Libra' in this sentence. The verse and its heading are for Mercury's signs."),
        "venus": ("Does the work of women, very fortunate, enjoys food and robes.", False, G),
        "saturn": "Fond of wandering in mines, hills and forests, husbandry as livelihood, highly miserable, very valorous, dirty, without wealth.",
    }),
    (3,): _block(25, 43, {
        "sun": ("Bilious diseases, splendid, a justice in position, valorous.", False, H),
        "moon": ("Troubled by various diseases, mean conduct, an unsightly body, miserable.", False, H),
        "mercury": "Dirty, sinful, a mean family, rejected by own people, shameless.",
        "jupiter": ("Famous, a minister of the ruler, learned, charitable, wealthy, bereft of carnal pleasures.", False, A),
        "venus": ("Grieved by the company of women, insulted by women, loss of wealth on account of women.", False, G),
        "saturn": ("Money through journeys on water, equal to a ruler, sportive in acts, always bright.", False, A),
    }),
    (4,): _block(25, 49, {
        "sun": "Humble, helpful to friends, with own people, fond of wandering in cow-houses, forests and hills.",
        "moon": ("Ominous for the mother, intelligent, a hard body, widely famous, money through women.", True, G, S_MOTHER),
        "mercury": "Clever in many arts, a miser, skilful in poetry and fine arts, wicked.",
        "jupiter": ("Close to the ruler, highly learned, of pure mind, an army chief.", False, A),
        "venus": ("Unions with many women, fortunate in respect of the spouse, ever youthful.", False, G),
        "saturn": "The look of an old person, poor, wanders in the houses of others, miserable.",
    }),
    JUP_S: _block(25, 55, {
        "sun": "Honoured by the world, fortunate, lives in forests, hills and fortresses, cruel.",
        "moon": ("Deformed, belligerent, learned, always inimical to the ruler.", False, H + A),
        "mercury": "A scholar, skilful, learned in fine arts, highly learned in general.",
        "jupiter": ("Without spouse and happiness, beyond the reach of enemies, wealthy, fond of exercise.", True, G, S_SPOUSE),
        "venus": ("Very dear to the opposite sex, fond of cosmetics and adornment, charitable, libidinous, fortunate.", False, G),
        "saturn": ("A defective body, sinful, wandering by nature, without happiness, interested in the religion of others.", False, H),
    }),
    SAT_S: _block(25, 61, {
        "sun": ("A very dark body, courageous, more than one marriage, many children, abundant wealth, very sharp.", False, G),
        "moon": "Fickle-minded, not well disposed to the mother, fond of adornment, charitable, not firm in friendship, rich.",
        "mercury": "Walks very slowly, not rich, no profession, not strong, not outspoken, not virtuous.",
        "jupiter": ("Very beautiful, royal qualities, fulfils undertakings, long-lived, with relatives.", False, A),
        "venus": ("Various pleasures, fond of supporting women, belligerent.", False, G),
        "saturn": ("A ruler, very affluent, hates the opposite sex, many children, learned, without happiness, timid in war.", False, G + A),
    }),
}

# --- ch.26: Mercury (Vol 1, printed pp.352-358) ------------------------------------------
S_PARTNER = "It judges the spouse, so it is shown only on request."
ASPECTS["mercury"] = {
    MARS_S: _block(26, 25, {
        "sun": ("Truthful, very happy, honoured by the ruler, patient.", False, A),
        "moon": ("Steals the hearts of the opposite sex, serves others, dirty, bereft of virtues.", False, G),
        "mars": ("A liar, a sweet speaker, promotes quarrels, learned, affluent, dear to the ruler, valorous.", False, A),
        "jupiter": "Happy, a glossy and hairy physique, attractive hair, very rich, commands others, sinful.",
        "venus": ("In the service of the ruler, fortunate, principal among people or in own town, speaks skilfully, trustworthy, with a spouse.", False, G + A),
        "saturn": "Miseries, fierce, intent on cruel acts, without own people.",
    }),
    VENUS_S: _block(26, 31, {
        "sun": ("Penury and acute grief, a sick physique, interested in serving others, censured.", False, H),
        "moon": ("Trustworthy, affluent, firmly pious, free of sickness, lasting family ties, famous, a minister of the ruler.", False, A),
        "mars": ("Troubled by diseases and enemies, distressed, insulted by the ruler, deprived of all worldly objects.", False, H + A),
        "jupiter": "Highly learned, fulfils a promise, a leader of a country, a city or a group of people, famous.",
        "venus": ("Fortunate, soft in disposition, happy, good robes and adornment, steals the hearts of the opposite sex.", False, G),
        "saturn": ("Without happiness, dirty, many diseases and evils, grief on account of relatives, distressed.", False, H),
    }),
    MERC_S: _block(26, 37, {
        "sun": ("Speaks the truth, fortunate, dear to the ruler, a lord, polite in activities, liked by all.", False, A),
        "moon": "Sweet in disposition, garrulous, promotes quarrels, fond of learning, firm, succeeds in all undertakings.",
        "mars": ("An injured body, dirty, a genius, serves the ruler and is dear to the ruler.", False, H + A),
        "jupiter": ("A minister of the ruler, excellent, beautiful, charitable, rich, with own people, courageous.", False, A),
        "venus": ("Highly learned, in the service of the ruler, a messenger, honours friendship, interested in base partners.", False, G + A),
        "saturn": "Progressive-minded, modest, success in undertakings begun, wealthy with money and clothes.",
    }),
    (3,): _block(26, 43, {
        "sun": "A washer of clothes, a gardener, a house-builder or a worker of gems.",
        "moon": ("Loss of wealth or vigour on account of the opposite sex, and misery for the same reason.", False, G),
        "mars": "Not much learning, garrulous, a great liar, makes fictitious things, a thief, affectionate in speech.",
        "jupiter": ("A great scholar, very dear, fortunate, dear to the ruler, crosses the boundaries of learning.", False, A),
        "venus": "Like the god of love in appearance, an attractive physique, versed in singing and in playing instruments, fortunate, soft.",
        "saturn": "Fond of vanity, sinful, faces imprisonment, without virtues, hates siblings and elders.",
    }),
    (4,): _block(26, 49, {
        "sun": "Jealous, rich, virtuous, cruel, mean, fickle-minded, shameless.",
        "moon": "Very beautiful, very skilful, fond of poetry, fine arts, music and dance, wealthy, virtuous.",
        "mars": ("Base, miserable, physically injured, unskilful, impotent.", False, H),
        "jupiter": "Beautiful, very learned, a gifted speaker, very famous, with attendants and conveyances.",
        "venus": ("Unparalleled beauty, soft, an attractive face, many conveyances, very courageous, a minister.", False, A),
        "saturn": "Tall, without splendour, ugly, a bad smell of sweat, miserable.",
    }),
    JUP_S: _block(26, 55, {
        "sun": ("Urinary diseases and epilepsy, peaceful in disposition.", False, H),
        "moon": "A writer, very beautiful, very affluent, trustworthy, amiable, happy.",
        "mars": "A leader of townspeople or of thieves, lives in forests, a famous writer.",
        "jupiter": ("Rich in memory, intelligence and descent, beautiful, noble, knowledgeable, a minister or treasurer of the ruler, a writer.", False, A),
        "venus": "A teacher of boys and girls, wealthy, soft in disposition, brave.",
        "saturn": "Intent on living in forests, eats much, wicked, dirty, unsuccessful in all undertakings.",
    }),
    SAT_S: _block(26, 61, {
        "sun": "A boxer, very strong, eats abundantly, censured, speaks sweetly, famous.",
        "moon": "A livelihood through water, plentiful, sells flowers, liquor and bulbs, a fierce appearance, firm.",
        "mars": "Infirm in speech, calm in disposition, bashful, happy.",
        "jupiter": "Abundant money and grains, honoured in own village or town and by own people, happy, famous.",
        "venus": ("The spouse of a base partner, ugly, unintelligent, troubled by passion, many children.", True, G, S_PARTNER),
        "saturn": "Sinful, very poor, miserable, mean.",
    }),
}

# --- ch.27: Jupiter (Vol 2, printed pp.395-404) ------------------------------------------
ASPECTS["jupiter"] = {
    MARS_S: _block(27, 25, {
        "sun": ("Charitable, truthful, famous children, very fortunate, abundant hair on the body.", False, G),
        "moon": ("A writer of history and poetry, many precious stones, dear to the opposite sex, a ruler, highly learned.", False, G + A),
        "mars": ("Of royal descent, valorous, fierce, knows politics, modest, affluent, a disobedient spouse and disobedient helpers.", True, G + A, S_PARTNER),
        "mercury": "A liar, crafty, sinful, skilful in detecting the defects of others, serves others, grateful, modest, not outspoken.",
        "venus": ("Very happy in respect of houses, comforts of bed, robes, scents, garlands, ornaments and spouse, very timid.", False, G),
        "saturn": ("Dirty, miserly, sharp, adventurous, amiable, famous, no lasting children or friendship.", True, G, S_SPOUSE),
    }),
    VENUS_S: _block(27, 31, {
        "sun": ("Attendants and quadrupeds, a wanderer, a long body, learned, a minister of the ruler.", False, A),
        "moon": ("Abundantly rich, very calm, sweet, dear to the mother and the spouse, much pleasure.", False, G),
        "mars": ("Dear to the opposite sex, learned, courageous, affluent, happy, of royal descent.", False, G + A),
        "mercury": "Learned, skilful, sweet, fortunate, with riches, highly virtuous, splendid.",
        "venus": "Very attractive, affluent, excellent ornaments, merciful, excellent comforts of bed and excellent robes.",
        "saturn": ("A scholar, abundant wealth and grains, excellent among the people of own village or town, dirty, ugly, without a spouse.", True, G, S_SPOUSE),
    }),
    MERC_S: _block(27, 37, {
        "sun": ("Great, important in own village, a householder, with spouse, children and money.", False, G),
        "moon": ("Affluent, dear to the mother, fortunate, happy, with spouse and children, incomparable.", False, G),
        "mars": "Easily successful at all times, ugly, rich, amiable to all.",
        "mercury": ("A skilful astrologer, many children, more than one marriage, an exponent of many aphorisms and precepts, of excellent speech.", False, G),
        "venus": ("Undertakes the building of temples, visits courtesans, wins the hearts of the opposite sex.", False, G),
        "saturn": "The head of a group, a state or a village, beautiful.",
    }),
    (3,): _block(27, 43, {
        "sun": ("Famous, ahead of others, at first without happiness, wealth and spouse, all of which come later.", False, G),
        "moon": ("Very rich, splendid, a ruler, abundant wealth and conveyances, an excellent spouse and children.", False, G + A),
        "mars": ("An early marriage, gold and ornaments, learned, valorous, a wounded physique.", False, G + H),
        "mercury": ("With relatives and friends, rich, promotes quarrels, free of sins, a minister, trustworthy.", False, A),
        "venus": ("More than one marriage, extraordinary riches, various ornaments, happy, fortunate.", False, G),
        "saturn": "Important in own village, army or town, talkative, very affluent, garrulous, pleasures in old age.",
    }),
    (4,): _block(27, 49, {
        "sun": ("Dear to good people, famous, a ruler, extremely affluent, virtuous.", False, A),
        "moon": ("Very beautiful, dirty, very rich through the fortunes of the spouse, a master of the five senses.", False, G),
        "mars": "Honours elders at all times, does distinguished acts, very skilful, pure, adventurous, cruel.",
        "mercury": ("Knows the works of building, worldly knowledge, virtuous, a sweet speaker, a minister, highly learned.", False, A),
        "venus": ("Dear to the opposite sex, fortunate, honours from the ruler, very strong.", False, G + A),
        "saturn": ("Garrulous, an eloquent speaker, without happiness, sharp, mean children and a mean spouse.", True, G, S_PARTNER),
    }),
    JUP_S: _block(27, 55, {
        "sun": ("Inimical to the ruler, miserable, bereft of wealth and relatives.", False, A),
        "moon": ("Many kinds of happiness, very fortunate in respect of the spouse, the pride of honour, wealth and possessions.", False, G),
        "mars": ("Injured in war, cruel, causes torture, harms others, loses children.", True, G + H, S_SPOUSE),
        "mercury": ("A minister or a ruler, happy with wealth, fortune and children, all kinds of delight.", False, G + A),
        "venus": "Happy, learned, free of blemishes, long-lived, fortunate, blessed with prosperity.",
        "saturn": "Dirty, fear-stricken, neglected by the people of own village or town, without happiness, pleasures and virtues.",
    }),
    SAT_S: _block(27, 61, {
        "sun": ("Learned, a ruler, rich by birth, various pleasures, very courageous.", False, A),
        "moon": ("Devoted to the parents, of good birth, learned, rich, virtuous, very charitable.", False, ("caste",),
                 "The translation prints 'superior by birth'. Rendered as of good birth. No rank of caste is carried."),
        "mars": ("Valorous, an army chief with the ruler, splendid, well-dressed, famous, honoured.", False, A),
        "mercury": "Highly libidinous, important among own people, rich in conveyances and wealth, famous, many friends.",
        "venus": ("Food, drinks, an excellent house, comforts of bed, wealth, conveyances, an excellent spouse, ornaments and robes.", False, G),
        "saturn": ("Incomparable learning, supreme, a ruler of own country, rich in attendants and quadrupeds, with pleasures.", False, A),
    }),
}

# --- ch.28: Venus (Vol 2, printed pp.430-438) --------------------------------------------
ASPECTS["venus"] = {
    MARS_S: _block(28, 25, {
        "sun": ("Miserable on account of the opposite sex, loss of wealth and happiness through them, a ruler, learned.", False, G + A),
        "moon": ("Imprisoned, very fickle-minded, libidinous, marries a base partner, bereft of children.", True, G, S_SPOUSE),
        "mars": "Without wealth, honour and happiness, does the work of others, does dirty work.",
        "mercury": "Foolish, profligate, unworthy, not on good terms with own relatives, immodest, thievish, mean, cruel.",
        "jupiter": ("Beautiful eyes, a charitable spouse, a beautiful and long body, many children.", False, G),
        "saturn": "Very dirty, lazy, wandering by nature, serves others, a thief.",
    }),
    VENUS_S: _block(28, 31, {
        "sun": ("An excellent spouse and abundant wealth, becomes a great person, subdued by the opposite sex.", False, G),
        "moon": ("Born of an excellent mother, with happiness, wealth, respect and children, excellence, splendid.", False, G),
        "mars": ("Marries a bad partner, loss of home and wealth on account of the opposite sex, sensuous.", True, G, S_PARTNER),
        "mercury": "Splendid, sweet, fortunate, happy, bold, wise, virtuous, distinguished strength.",
        "jupiter": ("With spouse, children, houses, conveyances and riches, achieves desired objects.", False, G),
        "saturn": ("Little happiness, little wealth, reprobate, marries a mean partner, diseases.", True, G + H, S_PARTNER),
    }),
    MERC_S: _block(28, 37, {
        "sun": ("Well disposed towards the ruler, the mother and the spouse, learned, rich.", False, G + A),
        "moon": "Dark eyes, beautiful hair, comforts of bed and conveyances, splendid, beautiful in appearance, fortunate.",
        "mars": ("Highly sensuous, fortunate, destroys own wealth through the opposite sex.", False, G),
        "mercury": ("Learned, sweet in disposition, wealthy, with conveyances and children, fortunate, a leader of people or a ruler.", False, G + A),
        "jupiter": "Highly happy, radiant, courageous, learned, a preceptor.",
        "saturn": "Very miserable, insulted, fickle-minded, green-eyed, dull.",
    }),
    (3,): _block(28, 43, {
        "sun": ("The spouse is attached to duties, of spotless body, the child of a ruler, short-tempered, wealthy.", True, G + A, S_PARTNER),
        "moon": ("Keeps the step-mother happy, a daughter first and later many sons, happy, fortunate, beautiful.", False, G),
        "mars": ("Skilful in the arts, very rich, suffers on account of the opposite sex, fortunate, promotes the cause of relatives.", False, G),
        "mercury": ("Marries a learned partner, miseries on account of relatives, a wanderer, wealthy, learned.", False, G),
        "jupiter": ("Many helpers, children, happiness, relatives and friends, dear to the ruler.", False, G + A + ("slavery",)),
        "saturn": ("Subdued by the opposite sex, poor, base, ugly, fickle-minded, unhappy.", False, G),
    }),
    (4,): _block(28, 49, {
        "sun": ("Jealous, dear to the opposite sex, libidinous, money through women, owns elephants.", False, G),
        "moon": ("Offers the funeral water to the step-mother, miserable on account of the opposite sex, rich, of varied disposition.", True, G,
                 "It names a death in the family, so it is shown only on request."),
        "mars": ("A person of the court, famous, dear to the opposite sex, affluent, fortunate, attached to the spouses of others.", True, G + A, S_ADULT),
        "mercury": ("Ever engaged in earning, miserly, addicted to the opposite sex, joins the spouses of others, courageous, crafty, false, wealthy.", True, G, S_ADULT),
        "jupiter": ("Conveyances, wealth and helpers, more than one marriage, a minister of the ruler.", False, G + A),
        "saturn": ("A ruler or equal to a ruler, famous, abundant wealth and conveyances, marries a courtesan or a widowed partner, beautiful, miserable.", True, G + A, S_PARTNER),
    }),
    JUP_S: _block(28, 55, {
        "sun": "Very short-tempered, learned, wealthy, liked by all, goes to foreign countries.",
        "moon": ("Famous, royal, eats rich food, distinguished, incomparable strength.", False, A),
        "mars": ("Much ill-disposed towards the opposite sex, both happy and miserable, rich, owns cows.", False, G),
        "mercury": "All kinds of robes, ornaments, foods and drinks, plenty of money and conveyances.",
        "jupiter": ("Rich in elephants, horses and cows, more than one marriage, many children, very happy, very wealthy.", False, G),
        "saturn": "Always amassing gains, happy, with pleasures and abundant wealth, fortunate.",
    }),
    SAT_S: _block(28, 61, {
        "sun": ("Firm, very dear to the opposite sex, very wealthy, very happy, truthful, courageous.", False, G),
        "moon": "Very splendid, very valorous, very affluent, fortunate.",
        "mars": ("Loses the spouse, many evils and diseases, difficulties, happy later.", True, G + H, S_SPOUSE),
        "mercury": "Learned, rich, skilful in sacred precepts, highly scholarly, truthful, happy.",
        "jupiter": ("Robes and garlands, beautiful, skilful in music and instruments, a good spouse.", False, G),
        "saturn": ("Helpers, conveyances and wealth, dirty, a dark, beautiful and broad physique.", False, ("slavery",)),
    }),
}

# --- ch.29: Saturn (Vol 2, printed pp.465-472) -------------------------------------------
ASPECTS["saturn"] = {
    MARS_S: _block(29, 25, {
        "sun": "Interested in agriculture, very affluent, with cows, buffaloes and horses, fortunate, industrious.",
        "moon": ("Fickle-minded, base, joins mean partners, without happiness and wealth.", False, G),
        "mars": ("Kills animals, base, a leader of robbers, famous, fond of joining other women, of meat and of wine.", True, G, S_ADULT),
        "mercury": "Untruthful, not virtuous, eats much, a famous thief, without happiness and riches.",
        "jupiter": ("Happiness, wealth and fortune, a minister of the ruler, a chief.", False, A),
        "venus": ("Quite unsteady in disposition, very ugly, joins other women and courtesans, bereft of pleasures.", True, G, S_ADULT),
    }),
    VENUS_S: _block(29, 31, {
        "sun": ("Clear in speech, loses wealth, a scholar, eats in the houses of others, weak in constitution.", False, H),
        "moon": ("Wealth through women, honoured by the ministers of rulers, dear to the opposite sex, with a family.", False, G + A),
        "mars": "Skilful in the preparations for war but away from war, talks much, with wealth and family.",
        "mercury": ("Always jocular, like a neuter, serves women, base.", False, G,
                    "Kept as the text's own dated view of gender."),
        "jupiter": "Shares the happiness and misery of others, does the work of others, dear to people, charitable, industrious.",
        "venus": ("Happy on account of the opposite sex and of wine, with gems, very strong, dear to the ruler.", False, G + A),
    }),
    MERC_S: _block(29, 37, {
        "sun": "Without happiness and wealth, virtuous, free of anger, endures difficulties, valorous.",
        "moon": ("Equal to a ruler, a bright physique, wealth and honour through women, does the work of women.", False, G + A),
        "mars": ("A famous boxer, stupefied, carries heavy loads, an ugly body.", False, H),
        "mercury": "Rich, skilful in war, a dance master, a skilful singer, an expert in the arts.",
        "jupiter": ("Trustworthy in the circle of the ruler, all kinds of good qualities, liked by good people, earns wealth through virtues.", False, A),
        "venus": ("Skilful in the adornment of women, a teacher of yoga or a saint, dear to the opposite sex.", False, G),
    }),
    (3,): _block(29, 43, {
        "sun": ("Loses the father in early childhood, bereft of wealth, spouse and happiness, eats bad food, sinful.", True, G,
                "It names the death of a parent, so it is shown only on request."),
        "moon": ("A source of harm to the mother, wealthy, troubled by siblings.", True, (), S_MOTHER),
        "mars": ("Enjoys the wealth of the ruler, a defective body, gold and gems, with a family, bad relatives and a bad spouse.", True, G + H + A, S_PARTNER),
        "mercury": "Hard-hearted, garrulous, conquers enemies, shows vanity, does noble acts.",
        "jupiter": ("Lands, houses, friends, children, wealth, gems and spouse.", False, G),
        "venus": "Of noble descent, but bereft of beauty, grace and happiness.",
    }),
    (4,): _block(29, 49, {
        "sun": ("Without wealth, happiness and nobility, a liar and a drunkard, a bad physique, in service, very miserable.", False, H + ("slavery",)),
        "moon": ("Abundant wealth, precious stones and partners, widely famous, dear to the ruler.", False, G + A),
        "mars": ("Moves from place to place every day, unfortunate, lives in fortresses and hills, base, bereft of spouse and children.", True, G, S_SPOUSE),
        "mercury": ("Not outspoken, lazy, poor, does the work of women, dirty, miserable.", False, G),
        "jupiter": ("Chief and rich in own town or among own people, with children, trustworthy.", False, G),
        "venus": ("Averse to the opposite sex, splendid, slow, happy, rich, attains a good end.", False, G),
    }),
    JUP_S: _block(29, 55, {
        "sun": ("A parent to the children of others, and through them wealth, name, fame and honour.", False, G),
        "moon": ("Bereft of the mother, two names, with spouse, children and wealth.", True, G, S_MOTHER),
        "mars": ("Troubled by windy diseases, dislikes people, sinful, mean, blameworthy.", False, H),
        "mercury": ("Equal to a ruler, happy, a preceptor, honourable, rich, fortunate.", False, A),
        "jupiter": ("A ruler or equal to a ruler, or a minister or an army chief, free from all kinds of danger.", False, A),
        "venus": "Two mothers and two fathers, lives in forests and hills, unsteady, many kinds of assignments.",
    }),
    SAT_S: _block(29, 61, {
        "sun": ("Sick, an ugly spouse, eats the food of others, miserable, wandering by nature, carries loads.", True, G + H, S_PARTNER),
        "moon": "Fickle-minded, untruthful, sinful, not on good terms with the mother, rich, sorrowful from wandering.",
        "mars": "Very valorous, famous, superior among great people, sharp.",
        "mercury": "Carries loads, of clouded mind, good-looking, wandering by nature, learned, not quite wealthy, fortunate.",
        "jupiter": ("Famous for good qualities, a ruler or of royal descent, long-lived, free from diseases.", False, A),
        "venus": ("Rich, addicted to other women, fortunate, happy, enjoys food and drinks.", True, G, S_ADULT),
    }),
}

GRAHAS = ("sun", "moon", "mars", "mercury", "jupiter", "venus", "saturn")

# What an "aspect" means here, in our words (the chapters do not grade it).
ASPECT_NOTE = {
    "en": "These verses give the result of one planet aspecting another in a named sign. "
          "An aspect is counted here only when it is a full aspect by sign. "
          "Two planets in the same sign are joined, which is not an aspect.",
    "hi": "ये श्लोक बताते हैं कि किसी राशि में बैठे ग्रह पर दूसरे ग्रह की दृष्टि का क्या फल है। "
          "यहाँ केवल राशि से गिनी पूर्ण दृष्टि मानी गई है। "
          "एक ही राशि में बैठे दो ग्रह युति में हैं, वह दृष्टि नहीं है।",
}


def entry_for(graha: str, sign: int, aspector: str):
    """The registered verse for `graha` in `sign` aspected by `aspector`, or None."""
    for signs, block in ASPECTS.get(graha, {}).items():
        if sign in signs:
            return block.get(aspector)
    return None


def aspects_for(positions: dict) -> list[dict]:
    """Every registered aspect verse this chart meets. `positions` maps graha -> {"rasi": int}.
    The test is strict: a FULL graha dṛṣṭi by sign (BPHS ch.26 vv.2-5). Rahu and Ketu are in
    neither role (the chapters do not name them)."""
    import drishti as dr
    out = []
    for g in GRAHAS:
        p = positions.get(g)
        if p is None:
            continue
        for a in GRAHAS:
            q = positions.get(a)
            if a == g or q is None:
                continue
            if dr.graha_drishti(q["rasi"], p["rasi"], a) < 1.0:
                continue
            e = entry_for(g, p["rasi"], a)
            if e:
                out.append({"graha": g, "sign": p["rasi"], "aspector": a, "from_sign": q["rasi"],
                            "house_from": dr.house_distance(q["rasi"], p["rasi"]), "entry": e})
    return out
