# Ravan Samhita: the Yog chapter (reading notes)

Source: the owner's PDF `Downloads/515257137-Ravan-Samhita-Complete-Ravan-Ved-katha.pdf` (891 pages, image only,
Hindi). Each page is three stacked JPEG strips; stitch them to read (pypdf + Pillow). The print shows no page
numbers, so **pages here are PDF pages**. The astrology part starts about p.825 (signs, planets, houses, Dasha
results); the chapter "विभिन्न ग्रहों के योग" runs **pp.864-891**. pp.801-809 are medicine, not astrology.
The book's preface calls its astrology a modern compilation: it is tier `modern`, never classical.

Read 2026-12-09, every page of the chapter at full size. The data and checks are `web/src/ravansamhita.js`;
`node web/test_ravansamhita.mjs` pins them.

## How the book's words were turned into checks
- Houses whole-sign from the Lagn. "Aspect" = full graha aspect (7th; Mangal 4/8; Guru 5/9; Shani 3/10); the
  nodes cast none. "Own, Mul-Trikon or exaltation" = the engine's dignity states `own`, `moolatrikona`, `exalted`.
- Benefics are the book's own list on p.872: Budh, Chandra, Guru, Shukr. Malefics: Surya, Mangal, Shani, Rahu, Ketu.
- "All planets in houses X, Y, Z" (Samajik, Karma, Bhagya) = the SEVEN: Rahu and Ketu are always six houses
  apart, so nine can never fit. Rajnitik "benefics in Kendras, malefics in 3/6/11" uses Surya, Mangal, Shani for
  the same reason.
- Sunapha / Anapha / Dhardhara / Kamadrum: the book excludes only Surya, so Rahu and Ketu count (the classical
  rule differs; the classical Yogs above keep their own rule).
- Vasi (p.876) is 12th from Surya as the book says.
- "Chandra-Ketu Yog" (p.873) is the book's heading, but its text is Chandra WITH Shukr, Budh, Shani or Rahu. Kept as
  the book has it, each as a form.

## Yogs and pages
| Yog | Page | Checked as |
|---|---|---|
| Samajik / Karma / Bhagya | 866, 866, 867 | seven planets in 1-2-3 / 7-10-11 / 5-7-9 |
| Chaap | 867 | NOT checked: the book never says which placements "match" |
| Dhvaj | 867-868 | six planets in Lagn, Shani in 8th |
| Raj Yog (6 forms) | 868-869 | fixed places; three strong; retro+debilitated in 9/10/11; Chandra alone in a Kendra strong; debilitated in D1 and exalted in D9; Guru in Lagn + Budh in 4/7/10 with 9th/11th lord aspects |
| Vidya-Kala Vishard, Bharti | 869, 891 | NOT checked: which chart the Navamsh lords are read in is unclear |
| Adhyatma | 869 | partly: the "degrees of benefics" clause not checked |
| Prem Vivah (3 forms) | 870 | from Chandra; Guru-Shukr trine/Kendra; Lagn and 7th lords linked + Shukr or Mangal. ⚠ Not BPHS: modern teaching, labelled as this book's |
| Virasat-Samriddhi + 4 wealth forms | 870-871 | the heading Yog only partly (its aspects/links too loose); the four bullets fully |
| Brihaspati-Shukr-Chandra (3 forms) | 871 | a benefic ruling and sitting in 5/9; in 3; in 11 |
| Dhani Bachpan | 871-872 | 2nd+10th lords together in a Kendra, aspected by the lord of the Lagn lord's D9 sign |
| Nyayadhish | 872 | a benefic in the 4th (the "strong 4th lord" alternative is too vague) |
| Mangal Yog (3 forms) | 872-873 | strong Mangal with/7th from Surya, Chandra, Guru; 1-2-3-4 pattern; five lord pairs |
| Rajnitik Safalta (5 forms) | 873 | the 6th form ("strong" planets) NOT checked |
| Hans, Shush, Ruchak, Bhadra, Malavya | 874-884 | the usual great-person rule |
| Budhaditya | 875 | same sign; the book's 6-10° band is reported, not required |
| Gaj-Kesari, Anapha, Vasi, Chandra-Mangal (+2 family lines) | 875-877 | |
| Simhasan (3 forms) | 877-878 | 4th/10th exchange; 4th/11th exchange; 4th lord strong in 11th |
| Anshavatar, Hari, Har, Chandika | 878-880 | Hari and Chandika use the D9 sign lords |
| Saraswati (2 forms) | 880-881 | Guru (own/friend/exalted) with Budh or Shukr in 2-4-5, 7-9-10 or 9-10-11; Budh + 5th + 2nd lords in 9/10/11 |
| Girgit | 881 | NOT checked: needs Mandi |
| Vriddhavastha Samriddhi (2 forms) | 881 | |
| Videsh Yatra | 882 | lists the planets whose Dasha the book ties to travel abroad (the antardasha and transit bullets are not used) |
| Mahabhagya | 885 | NOT checked: needs the person's sex |
| Dhardhara, Kamadrum, Lakshmi (2), Sunapha, Panchanan, Parijat (2), Kusum, Brahma | 886-889 | Lakshmi's first form only partly (the Lagn's strength is undefined) |
| Garud | 889 | NOT checked: needs the lunar fortnight |
| Bhaskar, Indra, Devendra, Tridev | 890-891 | |

## Left out on purpose (rule 2: lifespan never shown, frighten no one)
- Hans and Shush "lives to a hundred" (874-875), Hari "free of disease for a hundred years" (879), Raj Yog
  (868) / Chandika (880) / Devendra (890) "long life", Har's poison and unnatural death (879-880), Garud's
  poisoning (889), Indra's "36 years" (890, the book itself says not to read age from it).
- Chandra-Mangal "without benefic influence" (877): a line branding the person (pimp, characterless). Not carried.
- Kamadrum's poverty, the Chandra-Mangal family lines and Chandra with Rahu are carried as cautions (`care`).
- The unnamed career bullets on pp.865-866 (Surya alone in the 10th, Surya-Guru links, Shukr in the Karakamsh…)
  are not mapped.
