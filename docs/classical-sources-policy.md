# Classical Sources — Provenance & Adaptation Policy

**Status:** foundational. Written *before* any classical content is embedded, the same
way `bphs-rules.md` was written before the BPHS layer. Nothing from Sārāvalī,
Jātaka Pārijāta, Bṛhat Saṁhitā, Phaladīpikā or any other classical text ships until
it has been extracted, cited, and **classified against §5 below**.

The site's founding discipline is **cite-or-refuse**: every judgement traces to a
locus in a named text, and *"the text is silent"* is a valid answer. This document
extends that discipline in two directions the BPHS-only layer did not need:

1. **Many sources** — several classical texts, never blended, each on its own tier.
2. **A temporal/ethical dimension** — these texts are 700–2,000 years old and carry
   social assumptions (caste, gender, slavery, fatal prediction) that must **not** be
   shipped to a modern reader as advice. §5 is how we handle that.

---

## 1. Provenance tiers

A claim's tier says *what kind of authority stands behind it*. Tiers are **never
blended** — a reading is shown under exactly one tier, with its source and citation.

| Tier | Meaning | Sources |
|---|---|---|
| `sloka` | Root Horā authority | **BPHS** (Parāśara, R. Santhanam tr.) — the backbone |
| `classical` | **NEW.** A dated primary/near-primary Sanskrit text with a trusted published translation | Sārāvalī, Jātaka Pārijāta, Bṛhat Saṁhitā, Bṛhat Jātaka, Phaladīpikā |
| `traditional` | Muhūrta/nakṣatra attribute tradition (post-Vedic, multi-witness) | Sunil John, Ram Babu Sao, Komilla Sutton … |
| `jaimini` | Jaimini-system doctrine | Chara daśā etc. |
| `tajika` | **NEW.** Annual-chart (Tājika) doctrine — a separate school, never blended with BPHS | Tājika-Nīlakaṇṭhī (root); Charak, Raman (modern) |
| `modern` | A named modern author's method or pointer | K.N. Rao, Sarajit Poddar … |

**Rule:** the `classical` tier is for the *primary texts themselves*, cited by
chapter-and-verse. A modern author *summarising* a classical text is `modern`, not
`classical` — the tier tracks the locus we can actually cite, not the ideas' age.

---

## 2. Source registry

Every classical source is registered once, here, before its content is used. A claim
may only cite a registered source.

| id | Text | Author | ~Date | Edition / translator | Citation scheme | Format on hand | Copyright | Status |
|---|---|---|---|---|---|---|---|---|
| `bphs` | Bṛhat Parāśara Horā Śāstra | Parāśara | received | R. Santhanam (Ranjan) | ch.verse | full PDF + in-repo rules | modern tr. © | **live** (`sloka`) |
| `saravali` | Sārāvalī | Kalyāṇa Varma | ~9–10th c. | **R. Santhanam** (Ranjan) | ch.śloka | Vol 1 PDF (auth.) + partial .doc text | modern tr. © | **pilot** |
| `jataka_parijata` | Jātaka Pārijāta | Vaidyanātha Dīkṣita | ~15th c. | V. Subramanya Sastri, 1932 (Ranjan) | adhyāya.śloka | PDF (scanned) | modern tr. © | **partly registered 2026-12-14**: Adhyāya 14 śl.1-47 (the 7th house), from the page images, as chart tests (`api/kalatra_rules.py`, `api/kalatra.py`). The rest is planned |
| `brihat_samhita` | Bṛhat Saṁhitā | Varāhamihira | ~550 CE | V. Subrahmanya Sastri & Ramakrishna Bhat, 1947 | ch.verse | PDF (scanned) | old tr. | planned (→ nakṣatra) |
| `phaladipika` | Phaladīpikā | Mantreśvara | ~13–15th c. | V. Subrahmanya Sastri, 2nd ed. 1950 (the owner's scan, `C:\books\astro`) | ch.verse | PDF (scanned) | modern tr. © (gists in our words) | **registered in part**: ch.8 (grahas and nodes in the houses), ch.9 (the Lagn), and since 2026-12-14 ch.10 śl.1-15 (the 7th house), from the page images, as chart tests (`api/kalatra_rules.py`) |
| `kalaprakasika` | Kālaprakāśikā | author and date not checked by us |  | N.P. Subramania Iyer, English translation, 1917 (archive.org `in.ernet.dli.2015.45999`; scan in `C:\books\astro\kalaprakasika-1917`, PDF = printed + 37) | chapter + printed page (the translation is running prose, no verse numbers) | PDF (scanned) | 1917 translation (gists in our words) | **registered in part 2026-12-14**: ch.13 pp.68-77, the ten Poruthams, from the page images (`api/porutham.py`). A tier of its own (South Indian matching), never added to the Kootas. Declared faults: Ganam lists 23 of 27 stars |
| `brihat_jataka` | Bṛhat Jātaka | Varāhamihira | ~550 CE | **B. Suryanarain Row, 1919** | ch.verse | PDF (scanned) | **public domain** (pub. 1919, tr. d. 1936) | on hand |
| `tajika_nilakanthi` | Tājika-Nīlakaṇṭhī | Nīlakaṇṭha Daivajña | 1587 CE | **D.P. Saxena** (Ranjan) | page + śloka (Saṁjñā-tantra) | PDF (scanned; Sanskrit + English) | modern tr. © | **live** (`tajika`) — calculation rules only |
| `charak_varshaphala` | A Textbook of Varshaphala | K.S. Charak | 1996 | — (modern author) | ch./page/table | PDF (scanned) | © | **live** (`modern`) — its Example Chart is the fixture in `test_tajika.py`; ch. IX (pp. 93-106) and pp. 73-75, 106-107 extracted as cited §5-classified gists in `charak_annual_rules.py` (2026-09-29; §7.5 independent pass pending) |
| `raman_varshaphal` | Varshaphal or the Hindu Progressed Horoscope | B.V. Raman | 2nd ed. | — (modern author) | Art./page | PDF (scanned) | © | on hand — corroborates the unit table and tri-rāśi lords |
| `gita` | Bhagavad-gītā | (Mahābhārata, Bhīṣma-parva) | received | **Swami B.G. Narasingha** — translation + *Anuvṛtti* commentary (Gosai Publishers) | ch.verse — this edition numbers ch.1 with 46 and ch.13 with 35 (700 in all) | PDF, text-extractable (legacy diacritic font, decoded) — **all 700 verses indexed** with transliteration + page | Skt public domain; modern tr. © | on hand — indexed; **cited on the site** (Pūjā & Havan, 2026-10-05): 13 verses, Sanskrit checked against sanskritdocuments.org, briefs after Narasingha's translation — `web/src/pooja/sources.json`. ⚠ his transliteration has slips of its own (15.14 "pachāmy"): a difference from it passes only when declared |
| `bhagavata` | Śrīmad Bhāgavata Mahāpurāṇa | (Vyāsa) | received | **Gita Press, Gorakhpur** — Sanskrit with Hindi translation, 2 vols (1,617 + 1,520 pp.) | skandha.adhyāya.śloka | PDF ×2, an e-book conversion (its conjunct glyphs were unmapped — decoded with per-font glyph tables read off the embedded font) | Skt public domain; Hindi tr. © Gita Press | on hand — **decoded and searchable** (2026-10-05): all 335 adhyāyas, 14,099 ślokas with Sanskrit + Hindi + page, numbering gap-free. ⚠ the e-book has keying errors of its own (11.1.1 `पदुभिः` for `यदुभिः`): **check a verse against an independent text before it is quoted**; pages are PDF pages. **Cited on the site** (Pūjā & Havan, 2026-10-05): 16 passages, Sanskrit checked against GRETIL, briefs after the Gita Press Hindi — `web/src/pooja/sources.json`; and 2 verses of the **Bhāgavata Māhātmya** (Padma Purāṇa, printed at the head of vol 1: 6.23–24), checked against sanskritdocuments.org (`bhagpur-00-mahatmyam`) |
| `bhagavata_skt` | Śrīmad Bhāgavata — Sanskrit, with a Sanskrit commentary (not yet identified) | — | old pothī-format printing (Digital Library of India scan 2015.327535) | — | skandha.adhyāya.śloka | PDF scan, 1,538 pp., image only, pages rotated | old printing — public domain to be confirmed from the title page | on hand — unread (needs OCR) |
| `bhrigu_phalita` | Bhṛgu Saṁhitā — *Phalita-Darpaṇa (Phalita-Prakāśa)* | attributed to Bhṛgu; a modern Hindi compilation | 20th c. | Dehati Pustak Bhandar, Delhi | page | PDF scan, 638 pp., image only, pages rotated | © | on hand — unread (needs OCR). **A predictive (phalita) text for the chart side, not a ritual source** — and it speaks in fated verdicts, so anything from it passes §5 first |
| `chalisa_murty` | Śrī Hanumān Cālīsā — a commentary (*vyākhyā*: word-meaning, *bhāva*, discussion under every verse) | Dr. Ramak Lakshmana Murty (in Telugu) | 1999 | **Hindi tr. Dr. Shiv Satyanarayana** — Hanamkonda (Warangal), 1st ed. April 1999 | printed page (each verse's *bhāva*: pp. 23–170) | read online — Internet Archive `xmal_shri-hanuman-chalisa-of-tulasi-das-with-commentary-by-dr.-ramak-lakshmana-murty-` (scan + OCR; pages checked against the scan's page map) | © the author | **cited on the site** (2026-10-05): the Hindi gist of each of the Cālīsā's 43 verses, in our own words after its *bhāva* — `web/src/pooja/chalisa.js` (`BHAV_SOURCE`). The Cālīsā's own text is not from it (checked against sanskritdocuments.org + Kavitā Kośa). ⚠ never its sentences; verses on what recitation brings are reported as the poet's word |

Notes carried by the registry, not to be forgotten:
- **The Sanātana sources (added 2026-10-05)** are for the Pūjā section's explanations of
  rituals and concepts. The rule for them is §4, unchanged: *the Sanskrit verse in full +
  a concise site-authored gist + the citation* — never a translator's prose wholesale, and
  never a meaning the verse does not state. The Gita Press Bhāgavata's own front matter is
  directly on point (vol 1: *pūjana-vidhi* p.26, *saptāha* procedure p.37, the list of
  materials p.53; vol 2: *pāṭha-vidhi* p.1462). Working files — the Gītā verse index, the
  Bhāgavata contents — live on the workstation at `C:\proj\_reading\sanatan\`, not in this
  repository.
- The file first labelled "Brihat Jataka" was **Bṛhat *Saṁhitā*** — a different work. The
  real **Bṛhat Jātaka** is now on hand (Suryanarain Row 1919) and, being public domain,
  is the one text whose full translation we may reproduce.
- Phaladīpikā is **Sanskrit-only**. Translating terse technical ślokas ourselves is the
  exact fabrication risk cite-or-refuse forbids — it stays blocked until paired with a
  published translation.
- The Sārāvalī `.doc` is the Santhanam text but **partial and unverified**; the **Vol 1
  PDF is the source of truth**. The .doc may seed a draft, never the final citation.

---

## 3. Citation rule

Every `classical` claim carries `(source_id, chapter, verse)`. No locus → it does not
ship. Ranges are allowed where the edition groups verses (e.g. `saravali 22.5-6`).
`"the text is silent"` remains a first-class answer; absence is never padded from
general knowledge.

---

## 4. Copyright handling

The translations we hold (Santhanam, Sastri) are **modern copyrighted works**. The
existing BPHS layer already quotes cited verse-effects with attribution — fair dealing
for scholarship/criticism. Scaling to whole books, we tighten this:

- **Do not reproduce a translator's full prose wholesale.** For each verse we ship a
  **concise, site-authored gist** in our own words + the citation — a *rendering*, not a
  reproduction. (This doubles as the §5 adaptation.)
- **Sanskrit originals are public domain** and may be shown in full where we have a
  clean source (e.g. the Phaladīpikā e-text). Prefer *Sanskrit verse + our cited gist*
  over reproducing a copyrighted English paragraph.
- One-quote discipline, attribution always, source and translator named.

---

## 5. Adaptation policy — "the times have changed"

Classical phala encodes the social order of its age. Some of it is neutral and ages
fine; some would be false, discriminatory, or harmful presented to a modern person as
advice. **Every extracted verse is classified before it can ship**, into one of three
actions per content-class:

| Content class | Typical wording | Action |
|---|---|---|
| **Caste** (varṇa/jāti) | "will be a śūdra / serve low people" | **omit** the caste verdict; keep only non-caste substance, flagged |
| **Gender & marriage** | "number of wives", wife's character, widowhood | **neutralise** to partner-neutral where the *principle* survives; **refuse** value-laden/gendered judgements |
| **Slavery / servitude / rank** | "owns slaves", "master of servants" | **omit** or **historicise** |
| **Occupation status** | professions ranked high/low | keep the theme ("livelihood via X"); **drop** the status judgement |
| **Death / disease / poverty timing** | "will die at X", "will be blind/poor" | present as *the text's stated effect*, cited + dated — **never** as fate; **refuse** outright death-timing; health disclaimer (not medical advice) |
| **Remedies / ritual / gemstones** | mantra, yantra, dāna, stone | **exclude** (site-wide policy, unchanged) |
| **Archaic referent** | king, minister, elephant, specific rite | **preserve + gloss** ("rāja-yoga = authority in its context") |

**Actions defined:** `omit` = not shown; `historicise` = shown with a historical-context
badge and neutral framing; `refuse` = shown as an explicit refusal *with the reason*
(the cite-or-refuse move); `neutralise` = the underlying structural principle is kept,
the value-laden social claim dropped; `gloss` = original preserved, archaic referent
explained.

### Governing principles

1. **Attribution over endorsement.** Everything is *"Sārāvalī 22.4 states…"* — cited,
   **dated**, never the site asserting it as truth or as *your* destiny.
2. **The date is always visible.** The reader knows they are reading a ~10th-century
   (or older) view, so a modern claim is never implied.
3. **Refusal stays first-class.** Where content is harmful or we choose not to
   reproduce it, we say so *with the reason* — exactly like "the text is silent".
4. **This policy is published.** It ships as a Methodology-page section, "How we handle
   historical material." Transparency is the point; it is a trust signal, not a hedge.

### The historical-context badge

One new UI badge joins the existing provenance/confidence badges. It marks any reading
carrying `historicise`d content, and on tap explains: *"This reflects the social world
of its time (~Nth c.); shown for completeness, not as a judgement."*

Every stored classical entry therefore carries: `adaptation: { classes: [...],
action: omit|historicise|refuse|neutralise|gloss|clean, note }`. `clean` = no dated
content; ships plainly.

---

## 6. Serving model — the classical concordance

Classical readings are served as a **concordance**, never a blend. For a placement
(e.g. Sun in Siṁha) the panel shows each source's cited line **side by side**:

- BPHS (`sloka`) · Sārāvalī (`classical`) · Jātaka Pārijāta (`classical`) …
- each tier-badged, source-named, chapter/verse-cited, date-shown;
- **agreements and disagreements left visible** — the concordance's honesty is the
  feature. No composite, no averaged verdict (same rule as the Signal Stack).

This is deliberately hard to copy: verse-cited, multi-source, with a stated adaptation
policy. That combination is the moat.

---

## 7. Extraction & verification protocol

1. **Source of truth is the published edition** (the PDF), not a convenience text. A
   machine-readable `.doc`/e-text may *seed* a draft; the citation and final wording are
   verified against the edition.
2. **Extract** per verse: `{source, chapter, verse, sanskrit?, literal_sense,
   topic_tags}`.
3. **Render** a concise site-authored gist (§4) — our words, not the translator's.
4. **Classify** against §5 — assign content-classes + action.
5. **Adversarially verify** — an independent pass checks: does the gist match the verse,
   is the citation right, are the §5 flags correct? Disagreement → the entry is held,
   not shipped (same discipline that moved doubtful antardaśā conditions to
   `unavailable`).
6. **Confidence** per entry: `corroborated` (checked against edition) / `single_source`
   / `uncertain`. `uncertain` never ships as fact.

---

## 8. Deliberate exclusions (recorded so they are not "fixed" later)

- **No remedies** — mantras/yantras/stones/dāna are out, site-wide, including from these
  texts' remedy sections.
- **No death-timing, no medical/financial/legal directives** — historical statements
  only, framed and disclaimed.
- **No tier-blending** — a classical line is never merged into a BPHS statement or a
  composite score.
- **No self-translation of untranslated Sanskrit** — Phaladīpikā stays blocked until a
  trusted translation is paired to it.
- **No Western material presented as Vedic** — unchanged from the existing doctrine.
