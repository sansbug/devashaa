# Popular doshas: where each rule comes from (2026-12-09)

Owner, 2026-12-09: "map the popular doshas like Kaal Sarp". Choices that day: a dosh with no source is
still checked, **labelled "No source in our books"**; Mangal dosh shows met / not met with BPHS's
cancellation, its stated result (the spouse's loss) only behind a click. Code: `web/src/doshas.js`,
section "Popular doshas" in the Yog & Rin tab. Test: `node web/test_doshas.mjs [port]`.

## The search
Text-layer search (pypdf) of every PDF in `C:\books\astro` plus Komilla Sutton, for: Kala/Kaal Sarpa,
Sade Sati / sadesati / 7 1/2, Kuja / Mangal dosha, Manglik, Chandal(a), Pitri dosha, Grahan dosha,
Nadi dosha and their Devanāgarī forms. ⚠ No text layer, so NOT searched: both Brihat Jataka PDFs,
Ojha's Hindi Phaladeepika, the 344933047 Phaladeepika, Sachitra Jyotish, bhrigu-samhita-hindi1,
Tajik Neelkanthi, C.S. Patel, Raman's Graha-Bhava Balas and Varshaphal. Lal Kitab 1952 and Ravan
Samhita's Yog chapter were read by eye earlier (no Kaal Sarp in either).

| Dosh | Tier | Source found |
|---|---|---|
| Mangal dosh | classical | BPHS Vol II ch.80 v.47 (Santhanam, "BPHS - 2 RSanthanam.pdf" pdf 474, printed p.964): Mars in 12/4/7/8 from the Lagna, unaspected by and not with a benefic. vv.48-49: same for a man; ceases when two such marry. The name "Mangalik" is Santhanam's note. The śloka opens "लग्ने व्यये सुखे…"; Santhanam reads "लग्ने" as "from the Ascendant", so the 1st house is NOT in his list (popular lists add the 1st and 2nd). Exception: Santhanam's NOTE to Horā Sāra vv.23-24 (printed p.27): Mars in the 7th in Cancer/Scorpio, or in the 4th in the second half of Sagittarius, gives no Kuja dosha (a translator's note, labelled so). |
| Kaal Sarp | modern | B.V. Raman, *300 Important Combinations*, Appendix I, printed pp.326-329 (pdf 338-341). He says it has no place in the classical literature; all planets between Rahu and Ketu (either direction counts for him); defunct if one planet is with Rahu/Ketu; no single yoga makes or mars a chart; mainly mundane. His Lagna-side remark (pdf 340) is ambiguous and is NOT used. BPHS ch.35 v.8 "Sarpa (Bhujanga) yoga" is a different thing (malefics in three kendras). |
| Sade Sati | modern | Komilla Sutton pdf 162-163, 218 (Saturn transiting 12th/1st/2nd from the natal Moon; "not to be feared"). Also Sivam Sundaram pdf 158. Zero hits in BPHS. Checked from `/api/gochara` (`house_from_moon`) at the transit moment the page already fetches. Dates (2026-12-10): `api/sadesati.py` finds Shani's sidereal sign changes by Swiss Ephemeris and returns the last, running and next window (start = first entry into the 12th, end = last exit from the 2nd, phase dates, retrograde breaks). A step back out shorter than 400 days is kept inside the window: OUR choice, labelled on the card. |
| Dhaiya (2026-12-10) | modern | Komilla Sutton pdf 163: Kantaka Shani = Saturn transiting the 4th from the natal Moon, Ashtama Shani = the 8th, about two and a half years each. The word Dhaiya (ढैया) is in none of our books (searched: dhaiya/dhaiyya/ढैया, kantaka shani, ashtama shani, ardhashtama, panoti, "4th/8th from the Moon" across every text-layer PDF). Sivam Sundaram pdf 91, 158 mentions panoti only for Sade Sati. Not in BPHS. Her house themes are not carried (only "she ties each to the matters of its house"). Dates from `api/sadesati.py` `dhaiya()`, same rules as Sade Sati. |
| Shani Maha-Dasha (2026-12-10) | classical | Not a dosh: Shani's 19-year main period of the Vimsottari Dasha, BPHS Vol II ch.46 vv.12-16. Listed with the doshas because readers ask about it with Sade Sati. Dates come from the chart's own Vimsottari tree (`chart.dasha`, the same as the Dasha reading); no new rule. Its card points to the Dasha reading for how the period leans. |
| Guru Maha-Dasha (2026-12-10) | classical | Not a dosh: Guru's 16-year main period of the Vimsottari Dasha, BPHS Vol II ch.46 vv.12-16. Listed because readers ask about it with Guru-Chandal. Same code as the Shani card (`mahaDasha`); no new rule. |
| Rahu and Ketu Maha-Dasha (2026-12-10) | classical | Not doshas: Rahu's 18-year and Ketu's 7-year main periods of the Vimsottari Dasha, BPHS Vol II ch.46 vv.12-16. Listed because readers ask about them with Kaal Sarp. Same code and dates as the Shani card (`mahaDasha` in doshas.js); no new rule. |
| Chandala (Hora Sara) | classical | Horā Sāra ch.24 vv.13-14 (pdf 275, printed p.269). Result carried only as "unfavourable for conduct, read as caution" (the caste wording is not carried). |
| Guru-Chandal | popular | No definition found. K.N. Rao (*Astrology Enigmas*, pdf 43, 49, 52) uses the name without defining it. |
| Grahan, Pitru, Shrapit, Angarak, Vish | popular | Nothing found. Horā Sāra v.18 (pdf 32) counts Rahu STRONG with the Sun or Moon: shown beside Grahan. Pitru points to Lal Kitab's pitri-rin checks. |
| Kemadrum | classical | BPHS ch.37 vv.11-13; the engine's own check, pointed to. |
| Nadi | classical (Muhurta) | Matching only: needs two charts, not checked. |
