# devashaa — working notes for Claude

Vedic astrology (jyotiṣa) engine. **Live: https://devashaa.com** · API:
`https://devashaa-api.onrender.com`

Python/Flask + Swiss Ephemeris backend, React (Vite) frontend, bilingual
English/Hindi. Read `DEPLOY.md` for the hosting split and `docs/` for doctrine.

## The two rules that govern everything

1. **Cite or refuse.** Every judgement traces to a locus in a named text; *"the
   text is silent"* is a valid, preferred answer. Never fabricate a classical
   rule, never paraphrase a śloka into a meaning it does not state, never fill a
   missing cell from general knowledge of the classics. Provenance tiers stay
   separated and are never blended: `sloka` (BPHS) · `jaimini` · `classical`
   (other texts, each on its own tier) · `synthesis` (our weights/heuristics).
   See `docs/classical-sources-policy.md` §5 for the adaptation rules
   (gender-neutralise, gloss archaic "rāja" as authority, keep disease/poverty
   as the text's own dated view, drop caste verdicts).
2. **Say what the kundli says; sell nothing, frighten no one.** Owner, 2026-11-26
   (supersedes the old "never a dated event"): "dated event is fine. all i dont
   want is selling a remedy or fear. but stating what kundli analysis can say, we
   should. we should not hide something from kundli just because its in our
   rules." So: a text's dated event or age window, and the Daśā dates, MAY be shown
   (cited); chart-based guidance ("be careful with speculation": Rahu weak in a
   house of money) is allowed when it states its basis in the chart. Still out: any
   remedy, gem, ritual or charity we RECOMMEND, and anything sold. (The one exception
   is the Yog & Rin tab's check-only list of what Lal Kitab 1952 contains: see below.) Two sensitive readings — a
   partner's fidelity, loss of a loved one — ship only as opt-in ♥ *care-signals*,
   never as verdicts. **Lifespan is never dated**, for the native or anyone else,
   past or future (no-fear; ask the owner before changing that). Dated verses that
   are DEATHS, diseases or dangers stay unregistered for the same reason (BPHS
   16.21-23, 20.5, 20.13-25, ch.17 vv.13-28; see bhava_effects.py's docstring).

**Never self-translate Sanskrit.** Extract from a published translation (or, for
Phaladīpikā, Ojha's Hindi *artha*) and label whose words they are.

## Layout

- `api/` — Flask app (`app.py`) + ~79 engine modules. Key ones: `matrix.py`
  (the projection engine: natal matrix → 4-clock ensemble → events → change
  engine → life arc), `explain.py` (the "Ask your chart" router), `vedic.py`
  (chart computation), `*_rules.py` (extracted, cited text corpora — treat as
  generated data, not prose to edit by hand).
- `web/src/` — React. `App.jsx` (shell/sections), `RasiChart.jsx` (South+North
  charts, bhāva hover cards), `SkyWheel.jsx`, `MatrixPanel.jsx`,
  `ExplainPanel.jsx`, `i18n.js` (every user string, `en` + `hi`).
- `docs/` — doctrine and policy. Read before touching classical content.
  `docs/projection-reference.html` is the engineering reference for the whole
  projection stack + Ask feature (mirror of the claude.ai artifact; open it in a
  browser). Keep it in step with the artifact when either is updated.

## Running locally

```bash
# backend (venv at .venv; PYTHONUTF8=1 matters on Windows)
PYTHONUTF8=1 PYTHONIOENCODING=utf-8 .venv/Scripts/python.exe api/app.py   # :5199
# frontend
npm run dev --prefix web
```

**Tests: there is no pytest in the venv.** Run them by importing:

```bash
cd api && PYTHONUTF8=1 ../.venv/Scripts/python.exe -c "
import test_matrix_ensemble as T, test_ashtakavarga as A
for m in (T, A):
    for n in dir(m):
        if n.startswith('test_'): getattr(m, n)()
print('ok')"
```

## Yog & Rin tab (`YogRinPanel.jsx`, `lalkitab.js`)

Owner, 2026-12-08: "remedies is not i want to sell but i want to always cross check what others
recommending so that we can remain authentic". Chosen: **public, check-only**; Lal Kitab + the classical
texts, Ravan Samhita labelled as a modern compilation.
- **Ravan Samhita's Yogs** (`ravansamhita.js`, owner 2026-12-09): its chapter on the Yogs (PDF pp.864-891) as
  chart checks, a section of its own after the classical Yogs. Paraphrase + PDF page only; lifespan, death and
  poison lines dropped; hardships are cautions (`care`); a Yog the book leaves unclear, or that needs Mandi, sex
  or the lunar fortnight, is listed as not checked with the reason. Notes: `docs/ravansamhita-yog-notes.md`.
  `node web/test_ravansamhita.mjs [port]`. ⚠ The site's global `td { white-space: nowrap }`: `.lk-table` overrides it.
- **Popular doshas** (`doshas.js`, owner 2026-12-09): Mangal, Kaal Sarp, Sade Sati, Dhaiya (Kantaka + Ashtama Shani, Sutton p.163), Shani, Guru, Rahu and Ketu Maha-Dashas (dates from `chart.dasha`; periods are labelled Running now / Not running now and counted apart from chart patterns), Guru-Chandal, Grahan, Pitru,
  Shrapit, Angarak, Vish, Kemadrum, Nadi, + Hora Sara's Chandala. Each card names its tier: classical / modern
  author / "No source in our books" (owner: a dosh with no source is still checked, labelled). Mangal dosh's
  result (spouse's loss) only behind a click. Sade Sati uses the `/api/gochara` payload App already fetches; its dates (start, end, phases, retrograde breaks; the last, running and next one) come from `api/sadesati.py` as `sade_sati` in that payload (Dhaiya's as `dhaiya`).
  Sources and the search record: `docs/dosh-sources.md`. `node web/test_doshas.mjs [port]`.
- This is the ONE place the site names remedies, and only as **what Lal Kitab (1952) contains, with its
  page**, so a reader can check advice they were given. Never "do this", never a fee, nothing sold. The
  site-wide "No remedies" promise still stands: we prescribe none.
- Source: Pt. Roop Chand Joshi, *Lal Kitab*, 1952 Urdu edition (archive.org scans), read page by page;
  `docs/lalkitab-1952-notes.md` holds every paraphrase, page and uncertain reading (?). Paraphrase only,
  never the book's text.
- **The 1952 book has no chapter of nine rins.** Pitri-rin is named on pp.154, 159, 161, 830, 1099, 1153.
  The tab checks the two conditions the book states (p.250 Guru's weak state, p.1099 Ketu 6 + Rahu 12) and
  lists no rin the book does not state. p.1153 is a lifespan passage: never shown.
- The Khairat-nama (pp.1086-1087) lists charities harmful for one placement each. Only the charity, the
  placement and the page are shown. The book's stated results (children, death) are NOT carried at all.
- Lal Kitab houses = the chart's whole-sign bhava. Exalted / debilitated are marked by SIGN; whether the
  book reads them by house is not yet checked, and the page says so.
- `node web/test_lalkitab.mjs [port]` pins: a page on every line, style, nothing prescribed or priced,
  no fear words, no harm text in the charity list, all nine planets in both languages.

## Pūjā & Havan (`/pooja`)

A separate section: guided ceremonies, muhūrta, family rooms, a pandit roster.
Frontend `web/src/pooja/`, Worker `web/pooja-worker.js` (D1 + a Durable Object
per room + R2 `devashaa-recordings`), engine `api/muhurta.py`.

- **Voice is human.** Mantras (and explanations) are played from the voice
  library a pandit records at `/pooja/desk`; the device voice never reads a
  mantra unless the family switches the "pronunciation aid" on. A clip id
  carries a hash of its text (`guide.js clipId`), so editing a mantra or an
  explanation orphans its recording — it must be re-recorded, by design.
- **The explanations are not translations** (rule above): they say what a step
  is and why it is done.
- **Scripture behind them**: `web/src/pooja/sources.json` — each verse's
  Sanskrit, a brief IN OUR WORDS of what the named edition's translation says
  (Gītā: Swami B.G. Narasingha; Bhāgavata: Gita Press Hindi), and which steps /
  ceremonies cite it. Shown in the guide's Detailed mode and on each ceremony
  page; edition and page only on /references (or with references switched on).
  ⚠ A verse's Sanskrit is entered only after it is checked against an
  independent text (`C:\proj\_reading\sanatan\tools\refs_verify.py`, GRETIL /
  sanskritdocuments.org); its `checked` fingerprint makes the test fail if the
  text is later edited without re-checking. The Gita Press e-book has typos.
  Every ceremony has at least one verse (the test checks it). Where the books do
  not describe a ceremony (annaprāśana, muṇḍana, gṛha-praveśa, a vehicle pūjā),
  its verse carries a `note` saying so plainly and what the verse is instead —
  never presented as the rite's own authority.
- **The Hanumān Cālīsā** (`chalisa.js`): every one of its 43 verses carries a
  Hindi gist in our own words, after the *bhāva* of Dr. Ramak Lakshmana
  Murty's commentary (Hindi tr. Dr. Shiv Satyanarayana, 1999 — `BHAV_SOURCE`,
  page per verse). A verse on what recitation brings is reported as the poet's
  word ("कवि कहते हैं कि …"). The gists are display-only: the chanted text and
  its clip ids are unchanged (the test checks the verses join back exactly).
- **A pandit is public by `pid`, never by `userid`** (which may be an email).
- **TURN relay**: on when the Worker has secrets `TURN_KEY_ID` and
  `TURN_KEY_API_TOKEN` (Cloudflare Realtime TURN key); STUN-only otherwise.
- Tests: `node web/test_pooja.mjs` (relay, audio clean-up, clip ids, service
  worker) and, against a local Worker, `node web/test_pooja_worker.mjs` (see
  its header). `api/test_muhurta.py` for the engine.
- ⚠ `public/sw.js` must never answer for `/api/*` — a cache is keyed by URL,
  not by who is signed in.
- A machine (device) voice is off unless the family asks for it, and the wrong
  gender is never played (`voices.js`). The owner wants human voices: the admin
  can add a "voice" (a pandit with no account) and record or upload for him.

## Planetary Positions table (`ChartDeck.jsx`, `PositionsCard`)

Each graha's nakṣatra, pāda and degree in the nakṣatra, in two orders (planets, or
houses 1–12 with empty houses shown; the choice stays in localStorage). The nakṣatra's
colour comes from its muhūrta class (`nakshatra.quality` in the chart payload, from
`api/nakshatra_attrs.py`): Soft/Light/Fixed/Mutable green (the owner's call), Mixed neutral, Fierce/Sharp
red. ⚠ The seven classes are the tradition's (`traditional` tier, not BPHS); the
three-way grouping (`NAK_TONE`) is OURS, and it describes the nakṣatra, not the planet
in it. No registered text gives planet-in-nakṣatra results. The word for the class is
shown under the name so the colour is never the only cue.
- ⚠ With references off, `t()` runs `scrubProse`, which strips hedges such as "not a
  prediction" from UI strings: state the fact instead.
- A chart shared before this existed has no `quality`: no colour, nothing breaks.

## Kundli Milan (`/match`, `MatchPage.jsx`, `api/ashtakoota.py`, `api/ashtakoota_rules.py`)

Owner, 2026-12-14: a fully traceable 36-Guna engine from Muhurta Chintamani, then a SEPARATE D1 / D9 comparison.
"Do not invent a single overall compatibility percentage … Those belong to different traditional methods." The page
also says these are cultural, interpretive systems, not scientifically tested predictors.
- **Three sections, never blended**: (1) the eight Kootas (Muhurta Chintamani ch.6, Sharma's translation, checked
  against the Piyushadhara Sanskrit edition's verse numbers), (2) Mangal dosh for each person (`doshas.js`, BPHS ch.80
  vv.47-49: when both have it, vv.48-49 say it has no effect), (3) the D1 and D9 side by side: the 7th house, its lord,
  Shukr, Guru, the D9 Lagn, and the registered 7th-house passages (ch.24 lord-in-house held under `CARE`). No score
  in (2) or (3).
- **Where each number comes from.** The verses give the classes, friendships and bad distances. The POINTS (1-8, 36)
  and every point table are the TRANSLATOR's notes and specula, and each Koota says which. The 36 total is the plain
  sum. An exception (vv.32, 33, 37, the translator's Varna and Navamsha notes) is listed with its condition and
  met / not met / not determined, and NEVER changes the total. The score band is the translator's quotation of
  Jyotirnibandha (p.157), with its stricter variant when the Bhakoot is bad.
- ⚠ **The printed book has faults, declared in `ashtakoota_rules.py`'s docstring and flagged in each result**: the Yoni
  table's Mahisha and Vyaghra rows are shifted one cell; Ashwa-Mahisha prints 1 though the note scores great enemies 0;
  some Yoni cells differ from their mirror; Capricorn's first half is printed under two Vashya classes; v.23's
  translation and the Vashya table disagree on which half of Sagittarius is human; the Graha-maitri note (friend-enemy
  2, neutral-enemy 0) disagrees with its own table (1, ½) and the table is used. `api/test_ashtakoota.py` pins them.
- The text's method is written for a bride and a groom and is not symmetric: the roles are kept as the text has them.
- ⚠ Sensitive verses (v.30 Gana, v.31 Bhakoot, v.34 Nadi: death, loss of children) are shown only on request.
- Ours, declared on the page: two lords are "friends" when each names the other a friend in vv.27-28 (or one planet
  rules both). v.32's "strong" Navamsha lords are not assessed, so that way reports "not determined".
- `POST /api/match` takes only the two sidereal Moon longitudes; the birth details go to `/api/chart` as usual.
- Muhurta Chintamani is SILENT on Kuja dosha, Rajju, Mahendra, Stree-Deergha and the Poruthams.
- **Section 7: the marriage Muhurta, Muhurta Chintamani ch.6** (owner, 2026-12-15: "now build the marriage muhurta";
  `api/vivaha.py` is the register and the engine, `MuhurtaSection.jsx`, `POST /api/match/muhurta`: `from` + `days`
  (max 190) for the day list, `date` for one day in full). Sharma's translation, verses read from the PAGE IMAGES
  (printed pp.146-224; also 1.46-50 and 5.27). Sent: the wedding place, the dates, each person's Moon longitude and
  Lagn sign. No birth details (/privacy names the request). **No score, no ranking, no "best day".**
  - A stretch is LISTED when the season verses (6.13 Sun's sign, combust Guru / Shukr, added month, 1.48 Guru's sign,
    6.79 the Sun's entry) and 6.55 (Nakshatr, Tithi, weekday, Vedha) accept it, with the junctions of 6.43 and Bhadra
    cut out. A named fault verse met on it (6.45 Moon's company, 6.61, 6.67 Jamitra, 6.70 Dasha-yog) is shown as a
    red tag BESIDE it and does not hide it. Latta, Upagraha and the burnt Tithi are "regional" (6.69 and the note).
  - A rising sign is ok / lifted / avoid: "lifted" = a verse rejects it (6.81 blind, deaf, lame; 6.86 places; 6.44
    Kartari; 6.46-48 eighth and twelfth signs) AND a removal verse of the same text (6.83, 6.88-91) is met. The fault
    and the removal are both shown. A removal never changes what a check reports.
  - 6.12 (Guru for the bride, the Sun for the groom, the Moon for both, by the TRANSLATOR's table) is shown apart
    and is never part of a day's status.
  - ⚠ Ours, declared in the docstring and on the page (`READINGS`): fault verses are reported, not used to reject
    (first run rejected 177 of 180 days); Jamitra is a fault only in the 55th Navamsha (translator's note), a planet
    in the 7th sign is a note; combustion arcs 11° and 9° are the translator's; weekdays are the translator's gloss.
  - ⚠ The book's faults, declared: pp.219-220 the English lags one verse behind the Sanskrit (the dusk hour is cited
    6.99 and 6.101 by the Sanskrit); p.184's note reverses the verse's order for Kartari; p.196's note counts Rahu's
    kick forwards, the verse backwards. The verse is followed each time.
  - Not tested, listed on the page (`NOT_CHECKED`): the childhood / old-age days of Guru and Shukr, portents,
    eclipses, planetary war, strength, the first-born and birth-month rules. Results that speak of a death or a loss
    are NOT carried at all: a check says only that the text rejects the hour.
  - ⚠ `muhurta` is in `prose.EXCLUDE_KEYS` (same reason as `kalatra`). `api/test_vivaha.py`. This is NOT the Pūjā
    section's `api/muhurta.py` (almanac convention, a different engine).
- /match uses the site's shared `siteHead` bar and the theme block at the end of App.css (`--km-ok/bad/mid`).
- **Section 5: the ten Poruthams, Kalaprakasika ch.13** (owner, 2026-12-14: "now do the 10-Porutham system", source
  found online and downloaded with the owner's yes; `api/porutham.py` is the register and the engine,
  `PoruthamSection.jsx`, `porutham` in the `/api/match` answer). N.P. Subramania Iyer's English translation, 1917
  (archive.org `in.ernet.dli.2015.45999`, scan in `C:\books\astro\kalaprakasika-1917`, PDF = printed + 37), printed
  pp.68-77, read from the PAGE IMAGES. Running prose with no verse numbers: cited by chapter and printed page.
  A SEPARATE method, never added to the Kootas. The text gives NO points: each Porutham is agrees / middling / does
  not agree / not stated, and the only count is the text's own (p.76: agree in at least five of the ten). Do not
  add points or a percentage. An exception (pp.70, 72, 74, 76) is listed met / not met and never changes a status.
  Results that speak of a death, widowhood or lost children (Ganam, Raashi, Rajju, some named star pairs) are held
  until asked. ⚠ The book's faults, declared and flagged: the Ganam lists hold 23 of 27 stars (Uttara Phalguni,
  Purva Ashadha, Uttara Ashadha, Purva Bhadra are in none: Ganam is "not stated" for them, never filled from another
  text); no star is given to the Mongoose Yoni; two statements on a shared star in two signs disagree (both shown).
  Ours, declared on the page: lords agree when the same or mutual friends; Shani's line names only Guru as enemy;
  p.70's "bridegroom and bride" order; p.76's three cases read as alternatives; Rajju and Vedhai not stated for one
  shared star. Dropped: the caste sentence of p.76 and p.77 (male / female stars, Gotra, castes of signs).
  ⚠ `porutham` is in `prose.EXCLUDE_KEYS` (same reason as `kalatra`). `api/test_porutham.py`. B.V. Raman's *Muhurtha*
  was NOT used (not downloaded; likely in copyright).
- **Section 6: what each chart brings to the other** (owner, 2026-12-15: "see if partner brings more luck and/or if
  any planet/house is afflicted, the partners kundli/positions are removing bad effects"; `web/src/crosschart.js`,
  `CrossSection.jsx`, browser only, no new request). ⚠ OURS and labelled so: no registered text gives a rule for one
  person's planets on another's chart. It lays one chart's planets on the other's houses with two single-chart
  rules (natural nature, BPHS ch.3 v.11; full aspect by sign, ch.26 vv.2-5; no node aspects). A house is "under
  strain" when a malefic of the person's OWN chart sits in or fully aspects it; a planet is "weak by sign" in its
  fall or an enemy's sign. The partner's benefics there are read as Support, malefics as More pressure, listed apart.
  The 2nd, 5th, 9th and 11th houses are the "luck" rows (2nd and 5th added by the owner, 2026-12-15). The same
  overlay is repeated in the D9 (owner, same day; `navamsha()`: houses from the D9 Lagn, natures from the birth
  chart, weak = sign of fall only) and shown APART from the D1, never merged. Never "removes" or "cancels", no
  score, no net, no ranking (`node web/test_crosschart.mjs` pins all of it). Not used: strength, degrees, Dasha.
  The picture (owner, 2026-12-15): a house map, one tile a house, the partner's benefics as green chips and malefics
  as red chips (filled = sits, outlined with an arrow = aspects, each with + or − so colour is not the only cue).
- **Autosave** (owner, 2026-12-15: "once i give name and results should autosave"; `web/src/matches.js`). After a
  successful run, each NAMED person joins the saved charts (`profiles.js saveProfile`) and the pair joins
  `devashaa.matches` in localStorage (birth details + the Guna total for the label; at most 30). Neither name given =
  nothing saved. The readings are not stored: opening a saved match runs it again. This browser only, nothing sent;
  the key is listed on /privacy. Not synced to an account (the saved charts sync as before, by the user's action).
- **Section 4: Phaladeepika ch.10 and Jataka Parijata ch.14 vv.1-47** (owner, 2026-12-14; `api/kalatra_rules.py` the
  register, `api/kalatra.py` the chart tests, `KalatraSection.jsx`, `analysis.kalatra`). 45 verses read from the PAGE
  IMAGES (Sastri's translations in `C:\books\astro`; Phaladeepika PDF = printed + 35, Jataka Parijata PDF = printed + 10).
  Four lists, no score: the verses each chart meets (a verse that separates a man's chart from a woman's carries
  `who`), the partner's Moon signs (PD 10.11, JP 14.32, 33, 37: the page compares the other person's Moon), marriage
  timing (Dasha candidates with their Maha-Dasha years, and the signs a planet must cross), and JP 14.34-36, the
  text's own Mars rule (houses 2, 12, 7, 4, 8: NOT the 1st), shown apart from section 2. Most verses are `sensitive`:
  held whole until asked. Left out and named on the page: counts of wives, caste verdicts, sexual conduct, dated
  deaths, the marriage age of 14.32, and every clause needing strength, combustion or a Vaiseshikamsa.
  ⚠ The JP scan's text layer is wrong in places (14.41 prints "6th", the page and its Sanskrit have the 5th).
  ⚠ `kalatra` is in `prose.EXCLUDE_KEYS`: the references-off scrub strips "The text says", which would turn a
  verse's result into our own statement. ⚠ The 14.30 Dasha phase is shown on Jataka Parijata's verses only.
  Ours, declared: benefic and malefic signs, "varga" = Raashi or Navamsha, the timing verses run for both charts.
  The gists, the "not carried" lines and the notes are EN + HI (`api/kalatra_rules_hi.py`: our Hindi of our own
  gists, sentence for sentence, never of the Sanskrit). The per-chart "says / why" lines are EN + HI too: each is an
  (English, Hindi) pair in `kalatra.py`, sent as `says_hi` / `why_hi`, with names left as `{g:}` / `{s:}` placeholders.
  `api/test_kalatra.py`.
- Source PDFs: the owner's Downloads (`512429522-Muhurtha-Chinthamani.pdf`: printed page = PDF − 4, JBIG2 pages, render
  with pypdfium2; `595907466-Muhurta-Chintamani.pdf`: printed page = PDF + 3).

## Kundli Milan match list ("Find my best matches": `MatchFinder.jsx`, `kmatch.js`, `web/kmatch-worker.js`)

Owner, 2026-12-14: save kundlis in our own database so anyone can ask for their "top match" or "top 3 matches".
The owner's answers, the design record:
- **Opt-in, account needed.** A signed-in person lists a kundli (off by default); "Remove from matching" deletes the
  row and every interest to or from it at once; "Delete account" deletes every listing (`forgetMatches`, worker.js).
  Two boxes must be ticked: 18 or older (also checked from the birth date) and own kundli / the person's consent.
- **What others see**: display name, age in years, city, the Guna result, Mangal dosh. Never the birth details or
  the userid. **Contact only on a mutual "interested"**. No photos.
- **Live since 2026-12-14** (shipped with the /funzilla deploy; owner 2026-12-15: "Yes, keep it live"). Deploy plain
  main: do not strip this feature from a build.
- **"Best" = ONE method**: the plain 36-Guna total (`ashtakoota.rank`, `POST /api/match/rank`), ties to the higher
  Nadi then Bhakoot points. Mangal dosh and the exceptions are shown BESIDE a match and never change its place.
  Do not add a blended score.
- **Woman with man**, as the text's bride and groom: a woman is scored as the bride, a man as the groom.
- **Storage: Cloudflare D1** (`kmatch_listings`, `kmatch_interest`, created by the Worker's `ensure()`; also in
  `schema.sql`). The Worker sends Render only Moon longitudes and random listing ids to score. Optional Worker var
  `KMATCH_API` (default the Render URL). `/api/kmatch*` is in `run_worker_first`.
- ⚠ **The owner chose to store the FULL birth details** (date, time, place, coordinates, zone) plus the contact, in
  readable rows. This is the one store on the site the server CAN read: /privacy says so, including that D1 Time
  Travel could restore deleted rows readably for 7 days. Birth details go back ONLY to the listing account (`/mine`).
- The Moon longitude and Mangal status come from the lister's browser (its `/api/chart` cast + `doshas.js`): a
  wrong value only misplaces their own listing. Recompute from the stored details if that ever matters.
- Not chosen by the owner (2026-12-14): a Report button / admin hide, rate limits, a minimum pool size. A sanity
  cap of 20 listings per account is in the Worker. Ask the owner before adding moderation.
- ⚠ Every fetch on the site carries `X-Refs`: a Worker's CORS `Allow-Headers` must list it or the browser blocks it.
- Test: `node web/test_kmatch_worker.mjs [worker] [api]` against a local `wrangler dev --var KMATCH_API:<local api>`
  (local hosts only; makes and deletes throwaway accounts). `api/test_ashtakoota.py` pins `rank`.

## Chart matrix (`MatrixPanel.jsx`, Full analysis › Projection)

Owner, 2026-12-14 ("how should a user interpret this?"). It is OUR weighted model (`api/matrix.py compose`: value × weight,
summed) and the page now says so in its title and first line. Each area shows the HOUSES it is built from (the old
column showed row numbers under a "House" heading). No average of the areas (the old "natal balance, mean of the twelve"
was a blended score). The band words are leans ("leans favourable", "balanced", "leans difficult"), and the summary
lists an area on a side only when its number is at least ±0.12. The breakdown's "Adds" column shows value × weight, so
the rows visibly sum to the area's number. The Houses column has a key line: the circle is the main house (two
circles = an equal share), the small numbers the other houses, heaviest first, each with its share on hover.
- "Siblings · courage · effort" (`courage`, owner 2026-12-14, "Key and 3rd area"): the 3rd house had no area. House
  .56, Mangal .14 (BPHS I ch.32), the Jaimini BK .12, D3 .18 (BPHS I ch.6-7). The weights are ours, like every row. ⚠ The engine still computes a Longevity theme: `HIDDEN_THEMES` drops it from
the overview, the forecast events and the calibration list (lifespan is never judged or dated). ⚠ With references off,
`scrubProse` rewrites "not a verdict from a classical text": say "our own model", not what it is not.

## Dasha board (`DashaBoard.jsx`, Full analysis › Dasha)

Owner, 2026-12-14, from a mockup: "i want the one attached. with meaning of dashas … what that dasha brings current
(and next ones)", and "make it interactive … based on what i select, whats the impact/interpretations". For a Dasha of
planets it replaces DashaTimeline.jsx (a Dasha of signs keeps the timeline): snapshot · the running chain as linked
cards + time left · WHAT THESE PERIODS BRING (running and next Maha / Antar) · every Maha-Dasha as a card · the
chosen Maha's Antars and Antar's Pratyantars as tables · next ten Pratyantars · next in sequence · legend.
- Clicking a Maha card, an Antar or Pratyantar row, or a "brings" card opens it in the side panel: the areas it brings
  and why, how BPHS II ch.47 vv.5-6 counts it, the layers (Chalit, D9, the area's D chart: `dashalayers.js`), and for
  an Antar the text's own ch.52-60 lists (`/api/antardasa/plain`; `SubResults` / `Layers` exported from DashaReading.jsx).
- The meaning comes from `dashareading.js periodKit` (shared with the simple view's Dasha reading). No new doctrine.
- ⚠ Status classes are `db-s-run/done/next`: `.db-run` is the navy panel.

## Birth-time check (`BirthTimePanel.jsx`, `api/birthtime.py`, `/api/chart/sensitivity`)

Full analysis, under the birth particulars: the chart re-cast by `compute_chart` at −30, −10, −5, +5, +10, +30 min.
Cards give the clock window in which the Lagn, D9 Lagn, D10 Lagn and the Moon's pada and Nakshatr hold (one-minute steps,
then bisection to about a second). A strip gives the first shift at which each row changes, and the table shows every
column. Facts only: no text, no reading. Today's Maha and Antar use 365.25-day years. All Vimsottari dates move by one
`shift_days` while the starting lord stays the same. The panel sends the CAST chart's time and place, not the form's.
Test: `api/test_birthtime.py`. The /privacy page names this request.

## Hindi mode is all Hindi (owner, 2026-12-16)

"pls make sure when Hindi selected, everything is Hindi". For a passage with no Hindi edition on file the owner
chose **"Our Hindi, labelled"**: devashaa's Hindi of the English translation, never of the Sanskrit.
- `api/hi_passages.py` loads every `hi_passages_<corpus>.py` (`HI = {english: hindi}`, keyed by the EXACT English
  the engine serves) and `swap()`s, when `lang=hi`, the WHOLE `/api/chart` answer, `/api/antardasa/plain`,
  `/api/antardasa`, `/api/varshaphal` and `/api/explain` (each page sends `lang`). A table may also set
  `PATTERNS = [(regex, hindi)]` for a label built from a template with numbers (`hi_passages_engine_labels.py`:
  "Ishta 28.16 and Kashta 31.84, of 60 …", "67.28° short of exact"); the regex must match the whole string. A swapped dict carries `hi_by`: `devashaa` (ours) or `ojha` (a table with
  `BY = "ojha"`). The `en` half of a bilingual pair and the reference fields are never touched.
- The tables are GENERATED from numbered Hindi lines (the English keys are copied from the modules, never retyped).
  A Moon-sign passage's Hindi keeps its "; " clause count (the nature list numbers it).
- Ojha's Hindi Phaladīpikā (`C:\books\astro\442084303-…ojha-hindi-pdf.pdf`, a scan: render with pypdfium2) is the
  source for ch.9 (`phaladipika_lagna_rules_hi.py`, `character(..., lang)`) and ch.8 vv.25-33 Rāhu and Ketu
  (`hi_passages_phaladipika_nodes.py`): condensed from his artha, gender-neutralised, his asides left out.
- The nature list shows who made the Hindi under each block, references on or off (`SimpleView.jsx HI_BY`).
- Yog names: `web/src/yogaHi.js`. English sign names in brackets are not shown in Hindi (style `devanagari`).
- Done 2026-12-16: Nakshatr (BJ 16, HS 28), Horā Sāra 21 + 29, Phaladīpikā 8 nodes + 9, Sārāvalī 45 (dignity) and
  22-29 (aspects), BPHS ch.34 quotes, the ch.47 Dasha verse, the bhava_effects verses (`KEYS={'text'}`) and the ch.52-60
  Antar-Dasha lists, conditions and polarity words (`KEYS` = `results` / `predicate` / `polarity_word`: a table with
  `KEYS` swaps only under those keys, because short words like "adverse" are also code values). "Brahmin" stays
  ब्राह्मण, "Sudra" शूद्र: faithful, not glossed. Full analysis, same day: BPHS ch.25 upagrahas, ch.45 Shayanadi and Deeptadi /
  Lajjitadi, the yoga effects (yoga_rules + extra), the Varshaphal gists, hints, saham glosses and notes, the
  Vimsopaka band words, the Ishta/Kashta and uccha labels, the nodes' reasons, the Shadbala method notes and the
  Chara Dasha rule; on the page the interface labels, varga topics, chart hover cards, theme names, Dasha notes,
  Shadbala explanation, Ask chips (the English query is still what is sent), saham formulas and Tajika yoga names.
  A book's name inside an effect becomes "ग्रंथ के अनुसार" (the references-off scrub knows only English names).
  Then the payload's remaining fields (owner: "translate the remaining English fields too"): every corpus's
  `adaptation.note`, yoga `condition` / `strength_note` / `adaptation` / `name_source`, the ch.34 lordship and
  maraka reasons and notes, the Dasha verdict details, the navamsa techniques, the engine's method notes, and
  the Ask answers. Templated sentences are `PATTERNS` in `hi_passages_engine_labels.py` (a replacement may be a
  function, to name a planet in Hindi). A passage another answer quotes without its last full stop, behind a
  verse number, or under another key is found too (`_near`, sentences of 5+ words). The Ask answer translates a
  passage BEFORE cutting it to 240 characters, and never cuts a held passage (the cut could drop the held word).
  In a field that is not a reference (refs-off shows it) a person's name becomes "अनुवादक" / "एक आधुनिक लेखक";
  `name_source` and `adaptation` are reference keys and keep the name.
  ⚠ LEFT ENGLISH ON PURPOSE: values the page uses as lookup keys and translates itself (yoga names, verdict
  conditions such as "in the 6th, the 8th, or the 12th house", Nakshatr deities, upagraha names, theme names,
  change labels), snake_case codes, and Saturn's vargottama gloss "longevity and self-restraint" (held in
  English; no faithful Hindi carries a held word). `api/test_hi_passages.py` pins what is done.
- ⚠ A passage is held until asked by its WORDS (`findings.js SENSITIVE`, en + hi). The server serves our Hindi of a
  held English passage only if the LIVE page's Hindi pattern holds it (`hi_passages.LIVE_HI_HOLD`); otherwise the
  English goes out. After a frontend deploy that changes `SENSITIVE.hi`, copy the new pattern into `LIVE_HI_HOLD`.
  The test checks every Hindi rendering of a held passage is held by the page's pattern.

## Janm Patrika (`JanmPatrika.jsx`, `patrika.js`, `api/patrika.py`)

Owner, 2026-12-14, from photos of the family patrika: "make any kundli like this … this is my family legacy".
The FIRST page is the cover image the owner supplied (2026-12-14), in the style of their family's printed cover:
`web/public/patrika-cover.jpg` (1086×1448). `PatrikaCover.jsx` writes the NAME only on the cream tile's line (owner:
"name appears in that yellow tile", "no dob either, all the details are inside"). ⚠ Never a date, place or address
there. Bump the `?v=` on the image link when the file changes (Cloudflare's edge keeps the old one).
The pages follow that patrika: birth + calendar page, Lagn and Moon charts + graha spasht, the Chalit chakra
(Surya face) + the twelve Bhaav middles, the varga chakras (Hora as the four-leaf cross; D3, D9, D12, D30, each with the line printed on traditional patrika forms and its BPHS ch.7 topic), the three Maitri
tables, the seven Ashtakavarg tables (rows from the graha's own sign, giver columns from the graha itself, Lagn
last) + Sarva, the Vimsottari table and one Antar-Dasha page per Maha-Dasha. Then the readings as RUNNING TEXT (`PatrikaText.jsx`; owner: "like interpretations in p9 software"): a heading per
item and paragraphs, ONLY what this chart has (owner: "the yogs and rins that are not in the kundli why show?"):
nature, each planet (Surya first) with the texts' passages, the Yogs formed, the doshas present or running, the
rins met, the Dasha reading, the life areas. A page with nothing in it is left out. Built from the simple view's
builders, so a sensitive passage is never printed (only a line saying one was held). Opened by the "ॐ Janm
Patrika" button in both views; printed like the report (`rp` print rules).
- Each period is dated as the patrika does: the Vikram (Chaitradi) year and the Sun's sidereal place at its
  start, from `POST /api/patrika/marks` (times + zone only; listed on /privacy). The rows of words above them
  (हायनः, शरद्, संवत् … / सूर्यः, अर्कः, रविः …) are synonyms for "year" and "the Sun", decoration only.
- ⚠ The patrika's phal VERSES (tithi, vaar, nakshatr, yog, karan, Lagn, graha in Bhaav) are NOT shown: probably
  Dhundhiraj's Jatakabharanam (unconfirmed); no edition is in `C:\books\astro`. Register an edition (Sanskrit
  checked against a second copy, meaning from its translation) before adding them. Some state harm (सूनुस्थ शनि:
  "पुत्रभयं"): sensitive, shown on request only.
- **The site's logo is the patrika's top medallion** (owner, 2026-12-17: "take this as logo from janm patrika"):
  `Logo.jsx LogoMark` draws ॐ in sixteen petals in the patrika vermilion (#d8361b) on its paper (#fff8ec), the same on
  every theme (no Clean coral badge any more). `public/favicon.svg`, the four PNG icons and both og-images are the same
  drawing, rendered with headless Chrome at their exact sizes: change them together.
- The Chalit and D3-D30 chakras are the SQUARE North Indian shape with curved sides (owner 2026-12-17: "change these
  circular to 3rd one. keep color as orginal, take only shape"): straight diagonals, the inner diamond's sides quarter
  circles centred on the corners (`Lotus` in JanmPatrika.jsx). House 1 at the top, anticlockwise. Hora keeps its cross.
- `patrika.js BENEFIC` copies `api/ashtakavarga.py`; `node web/test_patrika.mjs [port]` checks the two agree on a
  real chart. `api/test_patrika.py` pins the marks.

## "Explain my chart" (the plain-words walkthrough)

The owner asked (2026-11-11) for the format of simple explainer reels: one topic at
a time, "the houses that matter", then numbered lines about the reader's own chart.
`web/src/walkthrough.js` builds it from the chart payload alone: the basics, then
one topic per house (sign, its lord and where the lord sits — "so your X is tied to
Y" — the lord's dignity and nakṣatra class, planets in the house, full and ¾
aspects, the natural kāraka), then what is running now (daśā), then "Signs, not
promises". `ChartWalkthrough.jsx` plays it on its own animated North chart (the
house outlined solid, the lord's house dashed — never tinted; a line to the lord,
the aspects), EN/HI, a topic row, an opt-in labelled device voice, "Copy the
script" (one paragraph a topic, for a narrator or a HeyGen-style presenter).
- Planet topics (`graha_<key>`, the Lagna's lord first, between the basics and the houses): the
  owner's brief of 2026-11-16, after ASD-STE100 — fixed sentence patterns, one idea a sentence,
  at most 25 words, no semicolon or dash, a line left out when the chart has no value for it.
  Place and house · what it rules and what that ties together · sign standing · retrograde ·
  degree, Bālādi stage and the text's grade (ch.45 vv.3-4, from `analysis.grahas`) · companions
  · the great-person yoga (said only when the engine detected it; a near miss names the missing
  condition). ⚠ ONE line per planet is OURS (the owner's choice, "Our words, labelled"): it
  opens "Our reading, not from a classical text:" and says what the planet usually stands for
  (`NATURE`) and the area its house holds. Every sentence of it carries "usually"; qualities
  only, never an event or a verdict; a planet word never repeats a house word. No other planet
  sentence states a trait. The nodes get no sign-standing and no yoga line. The test pins all of this.
- The same style holds for EVERY topic since 2026-11-16 (opening, houses, timing, close): the
  test splits every English line into sentences and fails on more than 25 words, a semicolon
  or a dash. A house lord sitting in its own house is named once, not again as an occupant.
- House labels (`HOUSE`) are BPHS ch.11's significations, shortened; longevity
  (8th) and one's own death (12th) are left out of the plain labels on purpose.
- ⚠ The BPHS ch.24 lord-in-house rule is NEVER in the plain lines: it is behind a
  click, word for word, and only when it passes `CARE` (no death, lost child,
  childlessness, wives, vice…; EN and HI regexes must agree); otherwise the click
  points to Bhāvas & Yogas. No book is named in `say`; `cite` shows only with refs
  on. `node web/test_walkthrough.mjs` pins all of this (and walks the reference
  chart in both languages when the local API is up).
- Popular "combination" rules (e.g. 5th–7th lord link = love marriage) are NOT in
  the registered texts and are not used.
- A chart shared without birth details has no daśā: that topic is dropped.

## The site's sentence style (owner, 2026-11-16, after ASD-STE100)

Every sentence WE write for a reader, in the walkthrough and in every simple-view section
(findings, life areas, daśā reading, the backend's "why this verse applies" lines): one idea
a sentence, at most 25 words, no semicolon and no dash, each term used one way, a line left
out when the chart has no value for it. A passage quoted from a text is the text's and is
left exactly as registered. `test_walkthrough.mjs`, `test_findings.mjs`,
`test_lifeareas.mjs` and `test_dashareading.mjs` each split our English lines into sentences
and fail on a break (`styleBreak`). Hindi follows the same shape but is not machine-checked.
The full analysis follows it too: `node web/test_style.mjs` checks every English entry of the
interface table (`i18n.js` + `i18n-chrome.js`; a range of numbers is not a dash; the few
fragments a panel joins to something else are listed in its `FRAGMENTS`). NOT restyled, on
purpose: passages and renderings of the texts, citation lines ("… — Parāśara, tr. …"),
labels such as "Meen (Pisces) — 13°55′", the provenance / scan-audit flags and the
`adaptation.note` fields of the generated corpora (`*_rules.py`), the Pūjā section (an
edited explanation orphans its recording) and the static pages (Compare, References,
Methodology, Privacy, Support).
Before shipping new wording, print it for a real chart and read it.

## The owner's spellings (docs/spelling-list.md, 2026-11-16)

The owner corrected the list in `docs/spelling-list.md`; that file is the record. In OUR
English text, default name style:
- Planets: Surya, Chandra, **Mangal**, **Budh**, Guru, **Shukr**, Shani, Rahu, Ketu
  (`naming.js` + `api/vedic.py`, `dashas.py`, `vimshottari.py`). A chart cast or shared
  earlier still carries Mangala / Budha / Shukra: `naming.js` reads those as the same grahas.
- Terms: **Lagn, Nakshatr, Dasha, Maha-Dasha, Antar-Dasha, Vimsottari, Bhaav, Raashi,
  Mul-Trikon, Yog-Kaarak, Yog**. Stages: **Bal, Kumar**, Yuva, Vriddha, **Passive** (the
  owner’s word for the last stage; Hindi निष्क्रिय). Great-person yogas: **Ruchak**, Bhadra, **Hans**,
  Malavya, **Shush**.
- ⚠ A yoga's engine name is its KEY (`"Ruchaka"`, `"Gajakesari Yoga"`): match on it, show
  `yogaName(name)` from `naming.js`. Never rename the key.
- ⚠ Do not respell by replacing whole quoted strings across the source: `'yoga'` is also a
  code value. Change the table VALUES, and marked (diacritic) words in prose files.
- Words that are one part of a longer Sanskrit compound (Bhāva-phala, navāṁśa, lagneśa,
  pratyantardaśā), the scholarly name style, the texts' passages and the backend's
  provenance notes keep their marks.
- Hindi is COMMON Hindi, not scholarly: a nasal joined to a consonant of its own class is
  the anusvāra (मंगल, चंद्र, अंतर्दशा, केंद्र, कुंभ, पंचांग, ग्रंथ, संबंध). In the Pūjā section this
  covers interface labels and explanations only: a mantra (`dev` / `iast` / `roman`), a
  verse's Sanskrit, the Cālīsā's text, a word quoted from a mantra ("शान्तिः") and
  `voices.js` (it matches a DEVICE's voice name, e.g. "Google हिन्दी") are never respelled.
  Not applied to the texts' translations, or a regular expression matching Hindi from elsewhere.

## Chart findings (the simple view's "What would you like to understand?")

`web/src/findings.js` builds them from the chart payload alone; `Findings.jsx` shows them;
`node web/test_findings.mjs` pins the rules (with the local API up it checks the reference
chart). The owner's provenance rules for them (2026-11-15) — interpretation is wanted, with
its source beside it:

1. **Direct**: a passage is shown when it is in the registered library (BPHS ch.24 lord-in-house,
   ch.34 by ascendant, the yoga chapters; the classical concordance for a graha in a house or a
   sign), its condition matches the calculated chart, and its text, translator and locus are
   named. It is always "what the text says" (`texts`), never a fact about the person.
2. **Derived**: only with its chain of cited steps and the factors on both sides, labelled
   "our inference" (`inference`). No chain, no inference (the nodes get none).
3. **Modern**: only from a registered author and passage, on its own tier, never mixed in.
4. **Unsupported**: left out. A placement with no registered passage says so.
- Each finding reads: what your chart shows · what the classical texts say (+ why each applies)
  · how the placement is read · what other factors must be considered · our inference · exact
  references (the last only with References on — see below).
- ⚠ `SENSITIVE` (a death, a lifespan, a bereavement, a partner's fidelity) is never shown
  unasked — rule 2 at the top of this file still governs. The passage is listed with its
  reference and a "Show the whole passage" button (opt-in). It is shown WHOLE or not at all:
  never cut down to its favourable clause.
- ⚠ The reading ORDER and its weights are ours (synthesis), and the panel says so.
- Registered 2026-11-15 from the scans in `C:\books\astro` (the source books now live there):
  - `api/dhana_bhava.py` — BPHS ch.13 vv.1-7 (2nd house / wealth), Santhanam's words read
    from the PAGE IMAGES; each verse is matched on its own stated conditions and returned
    WHOLE with the clause that fired (`analysis.dhana_bhava`). Its docstring lists what is
    deliberately not evaluated (vv.4-5 when one planet rules both houses; v.5's ambiguous
    alternative; v.7's combustion, which has no orb in the text). `test_dhana_bhava.py`.
  - `api/phaladipika_nodes_rules.py` — Phaladīpikā 8.25-33, Rāhu and Ketu in the bhāvas, with
    śloka numbers. ⚠ confidence `ocr_text`: read from the scan's text layer, not yet checked
    against the page images (the Sastri PDF is mixed-raster and nothing here can render it —
    no poppler / PyMuPDF) nor adversarially verified like the seven-graha entries.
  - The running daśā lords' findings carry BPHS Vol II ch.47 vv.5-6 (`dasha.verdicts`).
  - `api/bhava_effects.py` — BPHS chs 12, 14–18, 20–23 (and ch.13 vv.8-12): 68 verses read from the PAGE IMAGES
    (ch.23 v.9, "will go to hell", is `sensitive`: owner 2026-12-14 "Show on request"),
    each matched on its own condition and returned whole with the clause that fired and a
    "why it applies" line in EN + HI (`analysis.bhava_effects`; graha names travel as
    `{g:key}` placeholders the page fills). Its docstring is the register of what is NOT
    there and why: ch.19 (longevity), every verse that dates an event to an age, verses on
    a spouse's character / fidelity / number of wives / illegitimate birth, verses needing
    "strength", a navāṁśa, Māndi or combustion, the counting verses, and ch.15 v.3 (the
    translation prints "5th lord" where the Sanskrit on the page has the 4th lord).
    "Aspected" = a FULL graha dṛṣṭi; benefic/malefic = natural (ch.3 v.11).
    `test_bhava_effects.py`.
  - `api/phaladipika_lagna_rules.py` — Phaladīpikā 9.1-13: the description of each sign
    rising, and (śl.13) the same description for the Moon's sign (`analysis.character`). It
    feeds the simple view's "Who you are" card (`WhoCard` in SimpleView.jsx), which also
    lists the registered Moon-in-sign readings. ⚠ confidence `ocr_text`, like the node
    verses. ⚠ The descriptions are shown WHOLE — these texts are often unflattering
    ("a doer of wrong in secret"); do not trim them into praise. English only so far.
    The card is now a NUMBERED list, "Nature and temperament" (owner 2026-12-14, after Parashara's
    Light's page of that name): `web/src/nature.js` splits each passage at its semicolons, one
    clause a line, each text in its own block, nothing dropped (`node web/test_nature.mjs`). It
    also carries the BIRTH NAKSHATR: `api/nakshatra_birth_rules.py` (Bṛhat Jātaka ch.16 and Horā
    Sāra ch.28, both from the PAGE IMAGES; `analysis.character.nakshatra`; `test_nakshatra_birth.py`).
    ⚠ The Bṛhat Jātaka scan lacks printed p.186 (Ashwini to Punarvasu): those seven are declared
    missing, never filled. Three Horā Sāra verses name harm to a loved one: `sensitive`, shown
    whole and only on request. ⚠ A dict of sources must travel under the key `source`: the
    references-off scrub (`prose.py`) rewrites author names under any other key.
  - `api/hora_sara_rules.py` — Horā Sāra (Santhanam) from the PAGE IMAGES, 2026-12-14: ch.29, the
    Moon's sign (`IN_SIGN["moon"]`, so it joins the Nature list), and ch.21, each of the seven
    grahas in each house (`IN_HOUSE`, the house concordance). `test_hora_sara.py`. An entry that
    names a death, a short life, a lost or absent child or spouse, or a spouse's character carries
    `sensitive: True`: the list, the findings and the Classical panel hold it until asked,
    `classical.readings_for` and the projection leave it out. ⚠ Not registered: 21.2-3 (the Sun by
    sign) and Mars in the 3rd (21.18: the translation runs the 3rd-house line into the 2nd). 29.12
    carries only what the translation prints. The text's own conditions travel as
    `classical.moon_sign_note` (29.13) and `classical.house_caveat` (21.47). ⚠ The house gists have
    no semicolon (they sit inside our sentences); the Moon-sign gists are split at theirs.
  - `api/saravali_aspect_rules.py` — Sārāvalī chs 22-29 (Santhanam), the ASPECT verses, from the PAGE
    IMAGES, 2026-12-14: each of the seven grahas in a sign (or in one lord's two signs), aspected by each
    of the other six. 282 verses, one a cell (`ASPECTS[graha][signs][aspector]`). The chart test
    (`aspects_for`) is strict: a FULL graha dṛṣṭi by sign (ch.26 vv.2-5); a conjunction is not an aspect;
    no Rahu or Ketu. `classical.aspect_readings` (+ `aspect_note`, ours, and `moon_aspect_note`, 23.86)
    feeds a third axis of the Classical panel and each planet's finding. An entry on a death, the loss or
    lack of a parent, spouse or child, a spouse's character or adultery is `sensitive` and says why in its
    `adaptation.note`: held until asked. ⚠ Not registered: 23.15, ch.24, the Notes. English gists only.
    `test_saravali_aspects.py`. Checked against another program's citations for one chart: same verses.
  - `api/saravali_dignity_rules.py` — Sārāvalī ch.45 (Santhanam), from the PAGE IMAGES, 2026-12-14: each of the
    seven grahas in its exaltation, Mūlatrikoṇa, own sign, a friend's sign, fall and an enemy's sign (42 entries),
    and two to seven grahas in the same kind of place (36). Cited by the verse GROUP as printed ("45.12-14½").
    ⚠ The chart test uses THIS text's definitions, not `dignity.py`'s BPHS arcs: 3.34 gives the Mūlatrikoṇa as
    whole signs, so Mars in Aries meets the Mūlatrikoṇa verse AND the own-sign verse. Friend / enemy = the
    five-fold relation to the sign's lord (4.28-31); a neutral lord meets no verse. Ours, declared: no friend /
    enemy verse for a graha in its exaltation or fall. `classical.dignity_readings`, `dignity_counts`,
    `dignity_note` (ours), `navamsa_note` (45.22): a fourth axis of the Classical panel, and each planet's
    finding (the counts are in the panel only). Four entries are `sensitive`. English gists only.
    `test_saravali_dignity.py`. Checked against another program's citations for one chart: same verses.
- References: Settings › References (off by default; the same `refs` switch as /references).
  Off — a passage carries NO attribution line at all (the owner asked for the "A classical
  text" label to go), no tier names and no reference list; on — everything is named. Either
  way a passage sits under a "What the classical texts say" heading, never as ours.
- Summary, area by area (`web/src/areasummary.js` + `AreaSummary.jsx`, `node web/test_areasummary.mjs`;
  owner 2026-11-26, after comparing another site's summary of their chart). Simple view, right after
  "What this means for you", and in the report. Career · marriage · children · wealth · home · you,
  as plain paragraphs, each LABELLED: from your chart / what the classical text says (the BPHS ch.24
  lord-in-house verse, quoted whole; others counted and pointed to below; a SENSITIVE one never
  quoted) / a classical text, in our words (Sārāvalī 30, Phaladīpikā 8, Bṛhat Jātaka 20,
  Chamatkāra on each planet SITTING in the area's houses — the concordance passages now carry
  `house`) / an age in the text (the DATED BPHS verses this chart meets — 15.10-14, 16.18-20,
  20.10, 20.27-28, 22.4/5/8, registered 2026-11-27 from the page images; each clause carries
  `age`, and `web/src/agewindow.js` turns "32nd year" / "age of 30" / "after the 20th year" into
  the native's calendar months; the 9th house goes with wealth) / a note on sources / when / our reading (always ends "Basis: n for, m against the
  lord"; GUIDE gives one plain step per area when the lean is against or mixed; Rahu in the 2nd,
  5th or 11th with more against than for → "careful with speculation", per the owner's rule 2).
  ⚠ Research 2026-11-26: most of the other site's claims ARE classical (Saturn/Sun in the 5th on
  children: Sārāvalī 30.78/30.6, Phaladīpikā 8, BJ 20.2; Venus in the 6th: Sārāvalī 30.67), but
  "7th lord in 5th = love marriage" is modern teaching, not BPHS (24.77 says no such thing; not in
  Sārāvalī, Phaladīpikā, Jātaka Pārijāta, Horā Sāra or Raman's 300). The marriage area's source
  note says so whenever the 5th and 7th lords are linked; never state the rule as a text's.
  Built from buildLifeAreas + buildFindings only: no new doctrine here.
  - **A reading for this placement** (`placement`, owner 2026-12-08): `web/src/lagnaphal/<sign>.js` holds, per Lagn (one chunk each, loaded on demand by `loadLagnaPhal`),
    a reading for each planet in each house, read chart by chart from a modern Hindi book of the Bhrigu
    tradition (the owner's PDF, Pt. Rajesh Dixit's *Bhrigu Samhita Phalit-Darpan*). Owner's rules: the book is
    NOT cited (a modern rendering, not a classical text) and is never called "Bhrigu says"; the words are ours,
    EN + HI. Fear is REGULATED, never removed: an illness becomes a caution for health or accidents
    (`care: "health"`), a short life a caution to look after health and long life with the Mahamrityunjay mantra
    as the traditional support (`care: "life"`); nothing sold. Each reading goes under the area holding its
    house; 3rd, 6th, 8th and 12th go under "You", the 9th under wealth. **All twelve Lagn** (Mesh the pilot,
    the rest 2026-12-08). Gaps: Mesh Guru in the 8th–10th and Meen Ketu in the 2nd–4th (those book pages are
    missing or blank in the scan). The book's slips are fixed, not copied: a wrong aspect-house number is
    corrected when the content fits the right house, a wrong lordship is dropped, and exalted/weak is added
    from astronomy where the book omits it. ⚠ The file is GENERATED
    from the reading notes (`tools/lagnaphal/<sign>_b*.jsonl`; regenerate with `python -X utf8 tools/lagnaphal/make_js.py web/src/lagnaphal`); the test pins no
    citation, no fear words (EN + HI), the mantra on every life care, and the sentence style. Gaps the scan lacks are
    listed in the test's `GAPS`.
- **A period, layer by layer** (owner 2026-12-08: "simplify … given his Dasha, Chalit and D1 along with other Ds";
  `web/src/dashalayers.js`, `node web/test_dashalayers.mjs [port]`). Under each period row of the Daśā reading:
  1 Chalit (Śrīpati, the owner's choice: `api/chalit.py`, `chart.chalit`; Porphyry trisection taken as house
  MIDDLES, sandhis half-way; `api/test_chalit.py` pins it equal to Swiss Ephemeris b"S"), 2 D9 (+ Vargottam as a
  fact), 3 up to two D charts for the houses the period brings forward, then "In short (our reading)" counting the
  favourable / unfavourable / mixed checks. The D charts' topics are BPHS I ch.7 vv.1-5; matching a house to a D
  chart (`HOUSE_D`; none for the 6th, 8th, 12th) and running ch.47 vv.5-6 inside a D chart
  (`dasha.varga_verdicts`, app.py) are OURS and the card says so. The chart's own houses stay whole-sign.
- Daśā reading (`web/src/dashareading.js` + `DashaReading.jsx`, `node web/test_dashareading.mjs`):
  the simple view's "Your periods (daśā): now, next, and what it means" — how to read a
  daśā · the running main and sub-period · the next sub-period and the next main period (each:
  dates, which houses its planet rules and sits in, and the lean by BPHS Vol II ch.47 vv.5-6
  from `dasha.verdicts`) · the verse itself · what is going to change · practical notes.
  "What changes" and the notes are OURS, under the life-area notes' rules.
  The running and the next sub-period also show the text's own result lists (chs 52-60),
  from `POST /api/antardasa/plain` (`api/antardasa_plain.py`, `test_antardasa_plain.py`):
  the cell's rows grouped into BRANCHES (a row with its own list + the rows marked "as
  above"), a branch applying only when an alternative AND every required conjunct is met;
  the four plain sign-dignity conditions are tested there (the raw engine marks them
  unavailable); the māraka clause and the remedy never travel. Still no verdict, and neither
  "what changes" nor the notes draw on these lists. ⚠ The ch.52-60 result texts carry OCR
  slips from the original mining ("acquidtion", "rl'ife"); they are shown as registered —
  re-verify against the Vol II page images (now in `C:\books\astro`) rather than hand-fix. ⚠ Its CSS classes are `dsr-*` — `dr-*` is the
  dṛṣṭi ledger's and clashes.
- Life areas (`web/src/lifeareas.js` + `LifeAreas.jsx`, `node web/test_lifeareas.mjs`): the
  simple view's "Your life, area by area" — you, career, wealth, marriage, home, children
  and learning. Per area: what the chart shows · the registered passages tied to its houses
  (each passage carries `house`) · the factors on the house lords · when a period tied to
  the area runs or next begins · PRACTICAL NOTES. ⚠ The notes are OURS, the owner's choice
  for "what you can do" (2026-11-16) over the texts' remedies: attention, planning and
  timing only — never a ritual, gem or charity (the site still says "No remedies"), never
  medical / legal instructions. (Chart-based money guidance with its basis is allowed since
  2026-11-26, rule 2; the summary carries it, these notes do not yet.) No health area; the
  8th house is in no area. The test pins all of this.
- The Upapada (BPHS ch.30 vv.1-6, page images, 2026-12-14) is in `api/arudha_argala.py` and shows on the
  owner-only /study page only, like the Arudha chapters. ⚠ Which house it is counted from is the TRANSLATOR's
  reading (note p.304: 12th house for an odd sign rising, 2nd for an even one) and every match says so. The
  block is `sensitive` ("go without a wife"). vv.7-38 stay out. `test_arudha_argala.py` pins his worked example.
- ch.13 vv.8-10 and 12 are in `bhava_effects.py` since 2026-12-14 (v.11 needs a divisional dignity). Not yet registered: verse numbers for the seven grahas in Phaladīpikā ch.8
  (still cited to the chapter); Phaladīpikā's daśā chapters (19–21). A web page's machine translation is not a source:
  extract from the registered edition, verify, then register.
- To read a scanned page: extract its image with pypdf + Pillow and Read the image (see the
  BPHS extraction); `Read` on a PDF needs poppler, which is not installed.

## "What this means for you" (`web/src/conclusions.js` + `Conclusions.jsx`)

The owner (2026-11-16): a reader wants what the chart says for them, not calculations. The
block sits first under the chart in the simple view and first in the report. Per life area:
- THREE readings of the area's own houses decide the verdict: the ruler's strength by sign,
  where the ruler sits (angle or trine + · 6/8/12 −), and the matched verses that state a
  favourable or adverse result. Two or more agreeing and none against = strength / care; one
  alone = a lean; any on each side = mixed; none = quiet.
- TWO readings are reported beside it ("On the other side:") and NEVER decide it: the
  ruler's nature for this ascendant (ch.34 — about the planet's own periods, not its houses)
  and our weighted projection (`/api/matrix`, fetched when the birth details are on the page).
  ⚠ The projection is largely built on that nature: letting both vote counts one signal
  twice. The first version did, and real charts came out "0 strengths, 4 mixed".
- The same rule is run for each of the TWELVE houses on its own (`houses`), shown under
  "House by house" (closed in the simple view, open in the report). The 6th, 8th and 12th
  carry a note of ours: read the verdict as how well their matters are met.
- "Now and next" is the daśā reading's first two notes; "What you can do" is ours, under the
  life-area notes' rules. `node web/test_conclusions.mjs` pins the rule and the wording.

## Planet and house matrix (`api/planet_matrix.py` + `web/src/PlanetMatrix.jsx`, `planetmatrix.js`)

Owner, 2026-11-16: one matrix of who is whose friend, which Raashi holds which planets, and which
houses each planet aspects. First panel of **Full analysis → Overview**. Four tables: each planet,
each house, friends and enemies in this chart, what each planet carries.

- The server module adds **no rule**. It lays out `relationships`, `drishti`, `lagna_profile` and
  `dhana_bhava.natural_natures` by planet and by house (`chart.analysis.planet_matrix`, keys only).
  The words are in `planetmatrix.js`.
- The owner asked for the aspect rules to be checked against BPHS. Result: full aspects (7th for all,
  Mangal 4/8, Guru 5/9, Shani 3/10) are ch.26 vv.2-5. **"3, 5, 7 good and 2, 4, 6 bad" is not in the
  text** (the 2nd and 6th receive no aspect at all). The count sets the strength. The planet that
  casts the aspect sets whether it helps or harms. So a house's influences are sorted by the caster's
  natural nature (ch.3 v.11), with the nature for the Lagn (ch.34) beside it, never blended. Do not
  add a good/bad-by-distance column. (Friendly 3/5/9/11 and hostile 1/4/7/10 is Tajika, annual chart only.)
- **Rahu and Ketu cast no aspect here**: ch.26 does not name them. The page says so.
- Each planet also shows its **Nakshatr, the Nakshatr's lord (ch.46 vv.12-14, the Dasha order) and the
  planet's five-fold relation towards that lord**. The registered texts state no result for that
  relation: it is a fact of the chart and the page says so. No relation when the planet or the lord
  is Rahu or Ketu (the nodes have no friendship). The payload's Nakshatr index is 0-26; the chart's
  own `nakshatra.index` is 1-27.
- **The Nakshatr lord's state** (owner, 2026-11-16: "a Nakshatr draws its energy from its lord, not
  the Raashi lord"). Table 2 and a small line in the house table show where that lord sits, its
  strength by sign, its two natures, and the relation in both directions (`lordState` in
  `planetmatrix.js`, computed on the page from the matrix and `chart.grahas`). That teaching is
  **later than the registered classical texts**, which use the Nakshatr lord for the Dasha only. The
  page says so, and the lord **never moves a planet between the benefic and malefic columns** (a
  test pins it). Do not let it decide a verdict without a registered source.
- **Registered modern source** (owner, 2026-11-21: "Nakshatr lord, cited"): Komilla Sutton, *The
  Essentials of Vedic Astrology* (the owner's PDF, `Downloads\…Komilla-Sutton-Essentials-of-Vedic-
  Astrology.pdf`), PDF pp.123, 153, 155, 157. `SUTTON` in `planetmatrix.js`, tier `modern`, pointers
  only (her gist in our words, never her prose). What she says: a planet's friend / enemy / neutral
  relation to its Nakshatr lord shows ease or conflict, used most for the Dasha lord. What she does
  NOT say: the strength effect (`lordEffect`) — that stays the owner's, and the page says "ours, not
  hers". `nakshatraTie` + `tieLine` put one cited line under each running and next Dasha row
  (`DashaReading.jsx`, so it also prints in the report). Not taken from her: Rahu/Ketu aspects on the
  5th/7th/9th, Kal Sarpa Yog, her percentage strength scale (none has a classical source).
- **Effect on the planet** (owner's rule, same day: Guru in Meen but in Revati, lord Budh its enemy,
  "reduces the strength of Guru"). `lordEffect`: the planet's **fixed** friendship towards the lord
  decides. Friend or own Nakshatr = Supports, enemy = Reduces, neutral = No change, a node on either
  side = nothing. It does NOT use the chart's five-fold sum (that Guru's sum is neutral, and the owner
  still reads it as reduced). Shown as a column in table 2 and a line in the house table.
- **"Each house, part by part"** (owner, 2026-11-16: "we cant net all and say net impact … associate
  dynamics of aspects on house lord than its own lord dynamics with its nakshatra and its lord, with
  their degree and other constituents deciding strength"). `houseLayers` gives each house FOUR parts
  that are **never added together**, each with its own measure of strength: the house itself
  (planets with degree, aspects by sign count), its lord (place, degree, strength by sign, stage by
  degree, six-fold strength, retrograde, combust), the lord's Nakshatr (its lord, that lord's state,
  supports/reduces), and the aspects ON THE LORD by degree (`aspected_by`, ch.26 vv.6-12, 0-60).
  **Do not add a net, score or verdict to it**: a test fails if such a key appears.
- The page also reads the lord from the chart's own Nakshatr number when the payload lacks it, so
  a Nakshatr is never shown without its lord.
- "What each planet carries" is the owner's table. It is ours and is labelled so.
- Tests: `api/test_planet_matrix.py`, `web/test_planetmatrix.mjs` (the second needs the local API).

## The full report (`web/src/Report.jsx`) — a page to read, print or save as a PDF

The owner asked (2026-11-16) for a PDF "of all texts with charts and everything" when sharing,
"or at least an HTML page". It is one page made in the browser from the chart already
loaded: both charts, key facts, positions, Who you are, the walkthrough's planet and house
topics, the daśā reading (with `report` it is fully open), every life area and every finding.
Doors: "PDF" in the simple view's top row, and "Make the full report" in the share card.
- "Save as PDF" is `window.print()`; `.rp` print rules in App.css hide the rest of the site.
  No PDF library, no server, nothing uploaded, no running cost.
- It is rendered by a portal into `document.body`, and `body.rp-open` is what the print rule
  keys on. The page title is set to the person's name while it is open (the PDF file name).
- "Include the birth details and the dated periods" (on for one's own chart; a chart that
  arrived without birth details has no such box). Off → the builders get the chart WITHOUT
  its daśā, so no date, time, place or dated period can be written.
- It only calls the simple view's builders, so their rules hold (a sensitive passage is not
  shown unasked; references follow the switch). New wording belongs in those builders.

## Sharing a chart (`/c/<id>#<key>`)

By default a link carries the finished chart WITHOUT its birth details
(`shareCodec.js snapshotOf`: an allowlist of chart fields, then a sweep for
anything that reads like a date, time, zone or Julian day). A new top-level
field in `/api/chart` is NOT shared until it is added to `SNAPSHOT_KEYS`. The
recipient's view (`snap` in `App.jsx`) hides every panel that needs the birth
details. Test: `node web/test_share.mjs` (with the local API up it checks the
real reference chart).
- ⚠ A shared chart is never indexed: the Worker answers `/c/*` (in `run_worker_first`) with
  `X-Robots-Tag: noindex, nofollow`, and App.jsx sets the page's robots meta the same way.

## Learning pages for search (`/learn/*`, `/tools/*`, `/hi/...`; `web/seo/`)

Owner's brief, 2026-12-14: be findable against big sites with a few well-researched, crawlable pages, not
thousands of generated articles. Plain HTML written into `dist/` after `vite build` (`npm run build` and
`npm run deploy` both run `node seo/build.mjs`): no script, so a crawler with JavaScript off gets the
whole page. `x.html` is served at `/x` with no redirect. 36 pages × EN + HI (`/hi/<same path>`, hreflang
both ways): /learn hub, Vimsottari Dasha, Navamsa D9, Graha Drishti, Ashtakavarga, the 27 Nakshatrs (hub +
one page each), and the tool pages /tools/dasha-calculator, /tools/kundli-matching (→ /match),
/tools/panchang (→ /pooja/calendar). `dist/sitemap.xml` = `public/sitemap.xml` + these.
- **Facts come from the engine**: `tools/seo_export.py` writes `web/seo/data.json` from the registered
  modules (Nakshatr passages, Muhurta Chintamani classes and verses, Vimsottari years, Ashtakavarga
  tables, aspect fractions). Re-run it when one of those modules changes; never retype a fact into
  `pages.mjs`.
- `pages.mjs` blocks: `p` / `ours` / `list` / `formula` are OUR sentences (site style, EN + HI);
  `passage` is a text's rendering, shown as registered; `sensitive` passages sit in `<details>`.
  Every rule names its verse; what the text does not say gets its own section.
- The Panchang page cites no verse: its time windows are the almanac convention and say so.
- **The five illustrated lessons** (owner, 2026-12-16: "put learning as a separate tab on top"; `web/seo/lessons.mjs`,
  figures in `web/seo/figures.mjs`): /learn/astronomy, /learn/planets-and-signs, /learn/planet-friendship,
  /learn/aspects-and-degrees, /learn/read-a-chart. The figures are inline SVG made at build time (CSS animation, off
  under prefers-reduced-motion, no script); a `figure` block's caption is our sentence and is style-checked. `cards`
  blocks print `null` as "not stated" (the text is silent). Planet sex and elements are BPHS I ch.3 vv.19-20; v.22's
  gunas are NOT shown (its printed English is ambiguous for Guru); sign lords ch.4 vv.6-24. The worked example is
  BPHS I ch.29's standard nativity (the chart `api/test_karakas.py` pins, `EXAMPLE` in `tools/seo_export.py`):
  never a reader's chart. "Learn" sits in the top bar of App.jsx `siteHead` and PoojaApp (a real link, /hi/learn in Hindi).
- **The "Why?" sections** (owner, 2026-12-16: "add the why section to the lessons"): planet-friendship works BPHS ch.3 v.55
  for Surya and tables the count for all seven (`count55`, which must equal the engine's grid or the build throws);
  planets-and-signs says the texts give no reason for the properties, shows the sign-lord pattern out from Kark and
  Singh, the fall opposite the exaltation, and the Nakshatr lords repeating in the Dasha order (each checked against
  data.json at build time). The orbital periods beside the sign lords are astronomy, labelled OURS: no registered text
  gives them as the reason. Reasons from other writers are not registered and not shown.
- **"Which kundli do you want to study?"** (owner, 2026-12-16: "take that kundli reference everywhere in explaining
  items"; "it can use saved or create a new one there"; `web/seo/study.mjs`, served as `/learn/study.js` with
  `figures.js` beside it). The five lessons' ONE script: a chooser (the reader's saved kundlis by NAME only, a new one
  made on the page with the app's `/api/places` search and saved to `devashaa.profiles` like `profiles.js`, or the
  book's ch.29 chart) and an "In X's kundli" box after each section with a `slot`. The box applies only the rule its
  section states, to what `/api/chart` (or data.json's `example`) computed; no new doctrine. Hidden until the script
  runs, so the page without JavaScript is unchanged. The choice is `devashaa.study` (on /privacy, with the request).
  `slots()` is tested in Node on the book's chart; `node web/test_seo.mjs <api port>` also casts a test chart.
  The API URL is baked in from `VITE_API_URL` at build time.
- **The app's theme** (owner, 2026-12-16: "same theme of background in learn tab"): every static page carries index.html's
  one-line theme script (copied at build time) and the five themes' colours, read from App.css's `:root[data-theme=…]`
  blocks at build time (`THEMES` in build.mjs). No theme chosen = Clean, as in the app. Edit a theme in App.css only.
  The top bar is the app's too (same day): the logo is rendered from `src/Logo.jsx` at build time (vite's
  `transformWithOxc` + react-dom/server), the tab names come from `i18n-chrome.js` `site.*`, and EN / हिं link to the
  page in the other language. No settings or Sign in there: those need the app.
- ⚠ `public/sw.js` never stores a /learn, /tools or /hi page as the app shell '/'.
- `node web/test_seo.mjs` pins style, unique titles/descriptions, canonicals, references, the sensitive
  passages, the sitemap and the `/c/` noindex.

## Deploying

- **Backend → Render**: `git push origin main`. Render redeploys automatically
  (~2–3 min). Verify with a real request before claiming it is live.
- **Frontend → Cloudflare**: from `web/`,
  `VITE_API_URL=https://devashaa-api.onrender.com VITE_SOURCE_URL=https://github.com/sansbug/devashaa VITE_SUPPORT_URL=https://donate.stripe.com/6oU28t3KwcdRg3YasQ9Ve00 npm run deploy`
  (`VITE_SUPPORT_URL` is the Stripe Payment Link behind /support — the same link as globalmacrolens.com's Support page; a `/test_` link is never shown on the live host.)
  ⚠ Copy that line exactly — a typo in `VITE_API_URL` bakes a dead API into the
  live site.
- ⚠ **Frontend-only work still needs `git push`.** Cloudflare deploys from the
  build, not from git, so commits can silently pile up unpushed.
- Only stage specific paths (`git add api/x.py web/src/y.jsx`), never `git add
  -A` — a dev server from another session may share this working tree. Run
  `git add` from the repo root, not from `web/`.

## Gotchas that have cost real time

- **A deploy can leave a page blank.** Cloudflare answers a path it does not have with
  index.html (200, text/html), and each deploy drops the old hashed files. A page that still
  points at them (an open tab, the first moments after a deploy) gets HTML for a script. Two
  guards: the inline script at the top of index.html reloads the page when one of our
  /assets scripts fails or Vite reports a failed lazy chunk (twice a minute at most), and
  public/sw.js never caches or serves an HTML answer for a file (v3). When checking a deploy,
  reload before judging.

- `matrix.py` has **two** copies of the ensemble math (`timeline()` and
  `_project_at()`). A parity test pins them bit-for-bit — change both or it fails.
- Yoga catalog keys contain **spaces** ("Gajakesari Yoga"); rāśi indexes are
  0-based, houses 1-based; graha keys are lowercase English (`jupiter`, not
  `guru`).
- Transit payloads from `/api/gochara` carry **keys only, no display names** —
  use `namer.grahaKey(key)`.
- React's synthetic `onPointerEnter` fires from bubbling `pointerover`;
  dispatching a non-bubbling `pointerenter` in a test does nothing.
- FRED-style parallel probing of upstream APIs is not a concern here, but
  Render cold-starts: allow ~60s on the first request after idle.

## Not in this repo

Source-book PDFs (extraction inputs), the Python venv, and Render/Cloudflare
credentials live only on the desktop workstation. Extraction workflows that need
a PDF cannot run from a cloud session without that file.
