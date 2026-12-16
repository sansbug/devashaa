// The static learning pages (web/seo): node web/test_seo.mjs
// Pins: the site's sentence style on every sentence WE wrote (EN + HI), unique titles and descriptions,
// a tool link and canonical/hreflang on every page, references named, sensitive passages only behind
// <details>, nothing sold or prescribed, the owner's spellings, the sitemap, and /c/<id> kept out of search.
import { readFileSync } from 'node:fs'
import { PAGES, DATA } from './seo/pages.mjs'
import { render, sitemap, urlOf, THEMES, THEME_SCRIPT } from './seo/build.mjs'
import { slots, fromBook, fromPayload } from './seo/study.mjs'

let fails = 0
const ok = (label, cond, detail) => { if (!cond) fails++; console.log(`  ${cond ? 'PASS' : '**FAIL**'}  ${label}${!cond && detail ? `  → ${detail}` : ''}`) }
const styleBreak = (lines) => {
  for (const raw of lines.flat(Infinity).filter(Boolean)) for (const q of String(raw).split(/(?<=[.?।])\s+/)) {
    if (q.split(/\s+/).length > 25) return `too long: ${q}`
    if (/[;—–]/.test(q)) return `semicolon or dash: ${q}`
  }
  return null
}
// Every sentence of ours: p, ours, list, formula, a figure's caption (not a text's passage, not a table cell).
const ourText = (l) => PAGES.flatMap((pg) => [pg.h1[l], pg.sections.flatMap((s) => [s.h[l], s.body.map((b) =>
  b.p ? b.p[l] : b.ours ? b.ours[l] : b.list ? b.list[l] : b.formula ? b.formula[l] : b.figure ? b.figure.caption[l] : null)])])

console.log('The words:')
ok('our English sentences: one idea, 25 words at most, no semicolon or dash', !styleBreak(ourText('en')), styleBreak(ourText('en')))
ok('the Hindi too', !styleBreak(ourText('hi')), styleBreak(ourText('hi')))
ok('every block has both languages', PAGES.every((pg) => pg.sections.every((s) => s.h.en && s.h.hi && s.body.every((b) => {
  const v = b.p || b.ours || b.list || b.formula || b.figure?.caption; return v ? (v.en && v.hi) : true }))))
const ourEn = JSON.stringify(ourText('en'))
ok('the owner\'s spellings in our English', !/\b(Jupiter|Mercury|Venus|Saturn|Mars|Lagna|Nakshatra|Vimshottari|Mangala|Budha|Shukra)\b/.test(ourEn),
  ourEn.match(/\b(Jupiter|Mercury|Venus|Saturn|Mars|Lagna|Nakshatra|Vimshottari|Mangala|Budha|Shukra)\b/)?.[0])
ok('common Hindi (anusvara): no मङ्गल, चन्द्र, कुम्भ, पञ्चांग', !/मङ्गल|चन्द्र|कुम्भ|पञ्च|अन्तर/.test(JSON.stringify(ourText('hi'))))
const all = JSON.stringify(PAGES.map((pg) => [pg.title, pg.desc, ourText('en'), ourText('hi')]))
ok('nothing sold or prescribed', !/\byou should\b|\bbuy\b|₹|\bwear\b|gemstone|remedy for|पहनें|खरीदें/i.test(all))

console.log('The pages:')
const titles = PAGES.flatMap((pg) => [pg.title.en, pg.title.hi]), descs = PAGES.flatMap((pg) => [pg.desc.en, pg.desc.hi])
ok('every title is unique', new Set(titles).size === titles.length)
ok('every description is unique', new Set(descs).size === descs.length)
ok('descriptions fit a search result (70 to 260 characters)', descs.every((d) => d.length >= 70 && d.length <= 260), descs.find((d) => d.length < 70 || d.length > 260))
ok('every page links to its interactive tool', PAGES.every((pg) => pg.tool && /^\//.test(pg.tool.href)))
ok('the asked-for pages exist', ['learn/vimshottari-dasha', 'learn/navamsa-d9', 'learn/graha-drishti', 'learn/ashtakavarga', 'tools/kundli-matching',
  'tools/dasha-calculator', 'tools/panchang', 'learn/nakshatra/ashwini', 'learn/nakshatra/revati'].every((s) => PAGES.some((pg) => pg.slug === s)))
ok('27 Nakshatr pages', PAGES.filter((pg) => pg.slug.startsWith('learn/nakshatra/')).length === 27)
const nak = PAGES.filter((pg) => pg.slug.startsWith('learn/nakshatra/'))
ok('no two Nakshatr pages share a text passage', new Set(nak.map((pg) => JSON.stringify(pg.sections[3].body.filter((b) => b.passage && !b.passage.ours)))).size === 27)
ok('the seven missing Brihat Jataka stanzas are declared, never filled', nak.slice(0, 7).every((pg) => /p\.186/.test(JSON.stringify(pg.sections[3].body))) && DATA.nakshatras.slice(0, 7).every((n) => n.brihat_jataka === null))
const pages = PAGES.flatMap((pg) => ['en', 'hi'].map((l) => ({ pg, l, html: render(pg, l) })))
ok('each page has its canonical and both hreflangs', pages.every(({ pg, l, html }) => html.includes(`<link rel="canonical" href="https://devashaa.com${urlOf(pg.slug, l)}">`)
  && html.includes('hreflang="en"') && html.includes('hreflang="hi"') && html.includes('hreflang="x-default"')))
// The one script: the kundli chooser on the five lessons (owner, 2026-12-16). Every other page runs nothing.
// Every page also carries index.html's own one-line theme script, so it wears the theme chosen in the app (2026-12-16).
const themeTag = (html) => html.includes(`<script>${THEME_SCRIPT}</script>`)
const scriptsOf = (html) => [...html.replace(`<script>${THEME_SCRIPT}</script>`, '').matchAll(/<script[^>]*>/g)].map((m) => m[0]).filter((t) => !/application\/(ld\+)?json/.test(t))
ok('every page sets the app\'s theme with index.html\'s own script', pages.every(({ html }) => themeTag(html)))
ok('the Learn pages carry every app theme, with its background', ['clean', 'lotus', 'midnight', 'blossom', 'tulasi'].every((t) => THEMES[t] && THEMES[t].vars.bg) && pages.every(({ html }) => /:root\[data-theme='midnight'\]\{color-scheme:dark;--paper:#0a0f1e/.test(html)))
ok('every page has the app\'s top bar: its logo, the five sections with Learn marked, EN and हिं', pages.every(({ html }) => /<header class="topbar"><a class="topbar-logo" href="\/"><div class="logo"><svg class="logo-mark/.test(html) && /<a class="on" aria-current="page" href="(\/hi)?\/learn">/.test(html) && html.includes('href="/pooja"') && html.includes('href="/match"') && html.includes('href="/vedela/"') && />EN<\/a>/.test(html) && />हिं<\/a>/.test(html)))
ok('no page carries a script to run, except the lessons\' kundli chooser', pages.every(({ pg, html }) => {
  const s = scriptsOf(html); return pg.study ? s.length === 1 && /^<script type="module" src="\/learn\/study\.js\?v=/.test(s[0]) : s.length === 0 }))
ok('no page is noindex', pages.every(({ html }) => /<meta name="robots" content="index, follow/.test(html)))
ok('pages that state a text\'s rule list their references', PAGES.filter((pg) => !['learn', 'tools/panchang'].includes(pg.slug)).every((pg) => pg.refs.length > 0))
ok('the Panchang page claims no verse and marks its convention as ours', (() => { const pg = PAGES.find((x) => x.slug === 'tools/panchang'); return pg.refs.length === 0 && pg.sections.some((s) => s.body.some((b) => b.ours && /not registered a verse/.test(b.ours.en))) })())
// A sensitive passage is in <details>, and its words appear nowhere outside one.
const sens = PAGES.flatMap((pg) => pg.sections.flatMap((s) => s.body.filter((b) => b.passage?.sensitive)))
ok('the sensitive passages: Rohini, Dhanishta, Shatabhisha and three matching verses', sens.length === 6, sens.length)
ok('each sensitive passage sits only inside <details>', pages.every(({ html }) => sens.every((b) => {
  const t = (b.passage.text.en).replace(/&/g, '&amp;').replace(/'/g, "'"), i = html.indexOf(t.slice(0, 40))
  return i < 0 || html.lastIndexOf('<details>', i) > html.lastIndexOf('</details>', i)
})))
ok('Graha Drishti says what the text does not', /does not say that the 3rd, 5th and 7th aspects are good/.test(render(PAGES.find((x) => x.slug === 'learn/graha-drishti'), 'en')) && /Rahu or Ketu/.test(render(PAGES.find((x) => x.slug === 'learn/graha-drishti'), 'en')))
ok('Kundli matching gives no overall percentage', /no overall compatibility percentage/.test(render(PAGES.find((x) => x.slug === 'tools/kundli-matching'), 'en')))

console.log('The illustrated lessons:')
const LESSON_SLUGS = ['learn/astronomy', 'learn/planets-and-signs', 'learn/planet-friendship', 'learn/aspects-and-degrees', 'learn/read-a-chart']
const lessonPages = LESSON_SLUGS.map((s) => PAGES.find((pg) => pg.slug === s))
ok('the five lessons exist and the /learn hub lists them', lessonPages.every(Boolean) && LESSON_SLUGS.every((s) => PAGES.find((pg) => pg.slug === 'learn').hubList.includes(s)))
ok('every lesson has at least one figure, drawn as inline SVG in both languages', lessonPages.every((pg) => ['en', 'hi'].every((l) => /<figure class="fig"><svg /.test(render(pg, l)))))
ok('figures carry a label for screen readers', lessonPages.every((pg) => [...render(pg, 'en').matchAll(/<svg [^>]*>/g)].every((m) => /role="img" aria-label="[^"]+"/.test(m[0]))))
ok('every animation can be switched off (prefers-reduced-motion)', /prefers-reduced-motion:reduce/.test(render(lessonPages[0], 'en')))
ok('the aspects lesson says Rahu and Ketu cast no aspect, and that 3, 5, 7 are not "good"', (() => { const t = JSON.stringify(lessonPages[3]); return /does not name Rahu or Ketu/.test(t) && /no rule that the 3rd, 5th and 7th aspects are good/.test(t) })())
ok('the worked example is the book\'s chart (ch.29), with no date, time or place of birth', (() => { const h = render(lessonPages[4], 'en'); return /ch\.29/.test(h) && !/\b(19|20)\d\d-\d\d-\d\d\b|\d{1,2}:\d\d\s?(am|pm)?\b/i.test(h.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, '')) })())
ok('the Why sections: v.55 worked for Surya, the reasons the texts do not give, and the astronomy labelled ours', (() => {
  const fr = lessonPages[2], pr = lessonPages[1], txt = (pg) => JSON.stringify(pg.sections)
  return /Why these friends/.test(txt(fr)) && /does not say why these six places/.test(txt(fr))
    && pr.sections.some((s) => /Why these sign lords/.test(s.h.en) && s.body.some((b) => b.ours && /time round the Sun/.test(b.ours.en)) && s.body.some((b) => b.ours && /No text we have registered gives it as the reason/.test(b.ours.en)))
    && pr.sections.some((s) => /Why a Nakshatr has a lord/.test(s.h.en)) })())
ok('the reading steps label their order as ours', lessonPages[4].sections[0].body.some((b) => b.ours && /order of the steps is ours/.test(b.ours.en)))
ok('planet cards mark what BPHS does not state (no element for Surya, no dignity for Rahu)', (() => { const h = render(lessonPages[1], 'en'); return (h.match(/class="gap">not stated/g) || []).length >= 10 })())


console.log('Which kundli to study (seo/study.mjs):')
const D = lessonPages[0].study
ok('every lesson asks which kundli, hidden until its script runs (EN + HI)', lessonPages.every((pg) => ['en', 'hi'].every((l) => { const h = render(pg, l); return /<section class="study" id="study" hidden>/.test(h) && /id="study-new"/.test(h) && /id="sf-place"/.test(h) })))
const slotKeys = lessonPages.flatMap((pg) => pg.sections.filter((s) => s.slot).map((s) => s.slot))
const book = fromBook(D.example)
const lines = (K, l) => Object.values(slots(K, l, D)).flat().map((it) => it.p).filter(Boolean)
ok('every section with a slot gets lines for the book\'s chart, in both languages', ['en', 'hi'].every((l) => { const S = slots(book, l, D); return slotKeys.every((k) => S[k]?.length) }), slotKeys.filter((k) => !slots(book, 'en', D)[k]?.length))
ok('the book\'s chart: our sentences keep the style (EN + HI)', !styleBreak(lines(book, 'en')) && !styleBreak(lines(book, 'hi')), styleBreak(lines(book, 'en')) || styleBreak(lines(book, 'hi')))
ok('the owner\'s spellings in the chooser\'s English', !/\b(Jupiter|Mercury|Venus|Saturn|Mars|Lagna|Nakshatra|Mangala|Budha|Shukra)\b/.test(lines(book, 'en').join(' ')))
ok('the chooser\'s box sends a kundli only to the chart API and says so on the page', /sends its birth details to our chart server/.test(render(lessonPages[0], 'en')))
const studySrc = readFileSync(new URL('./seo/study.mjs', import.meta.url), 'utf8')
ok('the chooser lists saved kundlis by name only, never their birth date or time', /opt\(p\.id, p\.name \|\| `\$\{u\.unnamed\}/.test(studySrc))
ok('/privacy names the chooser\'s key and its request', /Which kundli you chose to study/.test(readFileSync(new URL('./src/Privacy.jsx', import.meta.url), 'utf8')) && /Learn pages, choosing a saved kundli/.test(readFileSync(new URL('./src/Privacy.jsx', import.meta.url), 'utf8')))
// With the local API up (node web/test_seo.mjs 5199), cast a test chart and check every line the same way.
const port = process.argv[2]
if (port) {
  const r = await fetch(`http://127.0.0.1:${port}/api/chart`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Test', date: '2000-01-01', time: '12:00', latitude: 28.61, longitude: 77.21, timezone: 'Asia/Kolkata', lang: 'en' }) })
  const K = fromPayload(await r.json(), 'Test')
  ok('a cast chart: every slot has lines, in the style (EN + HI)', ['en', 'hi'].every((l) => slotKeys.every((k) => slots(K, l, D)[k]?.length)) && !styleBreak(lines(K, 'en')) && !styleBreak(lines(K, 'hi')), styleBreak(lines(K, 'en')) || styleBreak(lines(K, 'hi')))
}

console.log('Sitemap and private pages:')
const sm = sitemap(readFileSync(new URL('./public/sitemap.xml', import.meta.url), 'utf8'))
ok('the sitemap keeps the old pages and lists every new one in both languages', sm.includes('<loc>https://devashaa.com/privacy</loc>')
  && PAGES.every((pg) => sm.includes(`<loc>https://devashaa.com/${pg.slug}</loc>`) && sm.includes(`<loc>https://devashaa.com/hi/${pg.slug}</loc>`)))
ok('the sitemap never lists a shared chart', !/devashaa\.com\/c\//.test(sm))
const worker = readFileSync(new URL('./worker.js', import.meta.url), 'utf8'), wr = readFileSync(new URL('./wrangler.jsonc', import.meta.url), 'utf8')
ok('/c/<id> answers with X-Robots-Tag noindex', /X-Robots-Tag/.test(worker) && /"\/c\/\*"/.test(wr))
const app = readFileSync(new URL('./src/App.jsx', import.meta.url), 'utf8')
ok('the app marks a shared chart noindex in the page too', /SHARE_ID_RE[\s\S]{0,400}noindex/.test(app))
const sw = readFileSync(new URL('./public/sw.js', import.meta.url), 'utf8')
ok('the service worker never stores a learning page as the app shell', /learn\|tools\|hi/.test(sw))

console.log(fails ? `\n${fails} FAILED` : '\nall passed')
process.exit(fails ? 1 : 0)
