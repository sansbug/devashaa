/**
 * Writes the static learning pages into dist/ after `vite build`:
 *   dist/learn.html, dist/learn/<x>.html, dist/tools/<x>.html  (English)
 *   dist/hi/learn.html, dist/hi/learn/<x>.html, dist/hi/tools/<x>.html  (Hindi)
 * and dist/sitemap.xml (public/sitemap.xml's pages + these).
 *
 * A file named `x.html` is served by Cloudflare's assets at `/x` with no redirect, so the
 * page URL has no trailing slash and no extension. The pages are plain HTML and CSS: no
 * script, nothing to run, so a crawler and a reader with JavaScript off get the whole page.
 * Content and rules: pages.mjs. Test: node web/test_seo.mjs.
 */
import { mkdirSync, readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createHash } from 'node:crypto'
import { PAGES, LASTMOD } from './pages.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const WEB = join(HERE, '..')
const SITE = 'https://devashaa.com'
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const BY_SLUG = Object.fromEntries(PAGES.map((pg) => [pg.slug, pg]))
export const urlOf = (slug, l) => `${l === 'hi' ? '/hi' : ''}/${slug}`
// The chart API the kundli chooser calls (the same one the app is built with), and a version that changes with the script.
const API = process.env.VITE_API_URL || 'https://devashaa-api.onrender.com'
// The app's colour themes (App.css), so a Learn page wears the theme the reader chose in the app (owner, 2026-12-16).
// Read at build time so the two never drift. The page sets data-theme with index.html's own early script.
const APP_CSS = readFileSync(join(HERE, '..', 'src', 'App.css'), 'utf8')
const THEME_MAP = { bg: ['paper'], 'bg-image': ['bg-image'], panel: ['card', 'panel'], ink: ['ink'], dim: ['muted', 'dim'], line: ['line'],
  sunken: ['soft', 'sunken'], accent: ['accent'], 'accent-soft': ['accent-soft'], 'logo-hi': ['logo-hi'] }
export const THEMES = Object.fromEntries([...APP_CSS.matchAll(/:root\[data-theme='(\w+)'\]\s*\{([^}]*)\}/g)]
  .filter(([, , body]) => /--bg:/.test(body)).map(([, name, body]) => {
    const vars = Object.fromEntries([...body.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/--([\w-]+):\s*([^;]+);/g)].map(([, k, v]) => [k, v.trim().replace(/\s+/g, ' ')]))
    return [name, { dark: /color-scheme:\s*dark/.test(body), vars }]
  }))
// Clean is also the page with no script, as in the app.
const THEME_CSS = Object.entries(THEMES).map(([name, { dark, vars }]) => `${name === 'clean' ? ':root,' : ''}:root[data-theme='${name}']{color-scheme:${dark ? 'dark' : 'light'};${
  Object.entries(THEME_MAP).filter(([k]) => vars[k]).flatMap(([k, vs]) => vs.map((v) => `--${v}:${vars[k]}`)).join(';')}${dark ? ';--link:#9da3ff;--head:#c4c7ff' : ''}}`).join('\n')
const THEME_SCRIPT = (readFileSync(join(HERE, '..', 'index.html'), 'utf8').match(/<script>(\(function\(\)\{var d='clean'[\s\S]*?)<\/script>/) || [])[1]
if (!THEME_SCRIPT || Object.keys(THEMES).length < 2) throw new Error('seo/build: the app theme block or index.html theme script was not found')
export { THEME_SCRIPT }
// The app's top bar (owner, 2026-12-16: "make the top bar match the app header too"): its logo is rendered here
// from the app's own Logo.jsx, and its tab names come from the app's string table, so the two cannot drift.
const { transformWithOxc } = await import('vite')
const { renderToStaticMarkup } = await import('react-dom/server')
const { createElement } = await import('react')
const LOGO_TMP = join(HERE, '.logo-build.tmp.mjs')
writeFileSync(LOGO_TMP, (await transformWithOxc(readFileSync(join(HERE, '..', 'src', 'Logo.jsx'), 'utf8'), 'Logo.jsx', { jsx: { runtime: 'automatic' } })).code)
let LOGO
try { LOGO = renderToStaticMarkup(createElement((await import(pathToFileURL(LOGO_TMP).href)).default)) } finally { rmSync(LOGO_TMP, { force: true }) }
const { CHROME } = await import('../src/i18n-chrome.js')
const TAB = (k, l) => CHROME[`site.${k}`][l]
const STUDY_V = createHash('sha256').update(readFileSync(join(HERE, 'study.mjs'))).update(readFileSync(join(HERE, 'figures.mjs'))).digest('hex').slice(0, 10)

const UI = {
  en: { home: 'Home', learn: 'Learn', match: 'Kundli Milan', chart: 'Make a chart', panchang: 'Panchang', other: 'हिंदी में पढ़ें', langGroup: 'Language',
    refs: 'References', related: 'Read next', ours: 'Ours', oursNote: 'Our step, not a text\'s', passageNote: 'The text, rendered closely from its translation',
    show: 'Show this passage', sensitive: 'This passage names a loss or a death. It is shown whole when you open it.',
    footer: 'Devashaa is free and educational. Nothing is sold, and no remedy is prescribed.', method: 'Methodology', all: 'All references',
    noJs: 'This page needs no JavaScript. The interactive tools do.', facts: 'At a glance', try: 'Try it',
    studyQ: 'Which kundli do you want to study?', studyWhy: 'Choose one, and each section below shows what it says for that kundli.',
    studyNew: 'Make a new kundli', studyName: 'Name', studyDate: 'Date of birth', studyTime: 'Time of birth', studyPlace: 'Place of birth',
    studyPlaceHint: 'Type a town and choose it from the list.', studyCast: 'Make it and study it', studyCancel: 'Cancel',
    studyPrivacy: 'Your saved kundlis stay in this browser. Choosing or making one sends its birth details to our chart server, which keeps nothing.' },
  hi: { home: 'होम', learn: 'सीखें', match: 'कुंडली मिलान', chart: 'कुंडली बनाएँ', panchang: 'पंचांग', other: 'Read in English', langGroup: 'भाषा',
    refs: 'संदर्भ', related: 'आगे पढ़ें', ours: 'हमारा', oursNote: 'हमारा कदम, किसी ग्रंथ का नहीं', passageNote: 'ग्रंथ का पाठ, उसके अनुवाद से निकट से',
    show: 'यह अंश दिखाएँ', sensitive: 'यह अंश किसी हानि या मृत्यु की बात करता है। खोलने पर यह पूरा दिखता है।',
    footer: 'देवाशा मुफ़्त और शैक्षिक है। कुछ बेचा नहीं जाता, और कोई उपाय नहीं बताया जाता।', method: 'कार्यप्रणाली', all: 'सभी संदर्भ',
    noJs: 'इस पेज को JavaScript की ज़रूरत नहीं। इंटरैक्टिव टूल को है।', facts: 'एक नज़र में', try: 'आज़माएँ',
    studyQ: 'आप कौन सी कुंडली पढ़ना चाहते हैं?', studyWhy: 'एक चुनें, तो नीचे हर भाग बताएगा कि उस कुंडली में क्या है।',
    studyNew: 'नई कुंडली बनाएँ', studyName: 'नाम', studyDate: 'जन्म तिथि', studyTime: 'जन्म समय', studyPlace: 'जन्म स्थान',
    studyPlaceHint: 'शहर का नाम लिखें और सूची से चुनें।', studyCast: 'बनाएँ और पढ़ें', studyCancel: 'रद्द करें',
    studyPrivacy: 'आपकी सहेजी कुंडलियाँ इसी ब्राउज़र में रहती हैं। किसी को चुनने या बनाने पर उसका जन्म विवरण हमारे गणना सर्वर पर जाता है, जो कुछ नहीं रखता।' },
}

const CSS = `
:root{--ink:#1d1b2f;--muted:#5b5872;--saffron:#e8730c;--indigo:#3b3f9e;--leaf:#1f8a5b;--paper:#fffdf8;--card:#fff;--line:#ece6da;--soft:#fff4e6;--bg-image:none;--link:var(--indigo);--head:var(--indigo)}
${THEME_CSS}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;background-color:var(--paper);background-image:var(--bg-image,none);background-attachment:fixed;color:var(--ink);font:17px/1.65 system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans Devanagari",sans-serif}
a{color:var(--link)}
header.topbar{max-width:980px;margin:0 auto;display:flex;align-items:center;gap:.4rem 1.4rem;flex-wrap:wrap;padding:.9rem 1rem .8rem;border-bottom:1px solid var(--line);font:15px/1.5 'Segoe UI',system-ui,sans-serif}
.topbar-logo{text-decoration:none;display:inline-flex;flex:none}.logo{display:inline-flex;align-items:center;gap:.5rem;margin:0}
.logo-mark{color:var(--dim);flex:none;width:34px;height:34px}.logo-text{display:flex;flex-direction:column;line-height:1.05}
.logo-word{font-family:Georgia,'Iowan Old Style','Times New Roman',serif;font-size:1.35rem;letter-spacing:.06em;color:var(--accent)}.logo-tag{display:none}
:root[data-theme='clean'] .logo-word,:root:not([data-theme]) .logo-word{font-family:inherit;font-weight:700;letter-spacing:0;color:var(--ink)}
:root[data-theme='clean'] .logo-mark,:root:not([data-theme]) .logo-mark{background:#fc546c;border-radius:28%;--line:#fff;--dim:#fff;--accent:#fff;--logo-hi:#fff1b8;width:38px;height:38px}
nav.site-tabs{display:flex;flex-wrap:wrap;gap:.25rem}nav.site-tabs a{color:var(--dim);text-decoration:none;font-size:.9rem;padding:.42rem .95rem;border-radius:999px}
nav.site-tabs a:hover{color:var(--ink);background:var(--sunken)}nav.site-tabs a.on{background:var(--accent-soft);color:var(--accent);font-weight:600}
.lang-switch{display:inline-flex;gap:.2rem;margin-left:auto}.lang-btn{background:var(--sunken);border:1px solid var(--line);color:var(--dim);border-radius:5px;padding:.2rem .5rem;font-size:.74rem;min-width:2rem;text-align:center;text-decoration:none}
.lang-btn:hover{color:var(--ink)}.lang-btn.on{color:var(--accent);border-color:var(--accent);background:var(--accent-soft)}
@media (max-width:560px){header.topbar{gap:.3rem .6rem}.logo-word{font-size:1.15rem}nav.site-tabs a{padding:.36rem .7rem;font-size:.84rem}}
main{max-width:980px;margin:0 auto;padding:1.2rem 1rem 3rem}
nav.crumbs{font-size:.9rem;color:var(--muted)}nav.crumbs a{color:var(--muted)}
h1{font-size:2rem;line-height:1.2;margin:.4rem 0 .6rem;color:var(--head)}
h2{font-size:1.3rem;margin:2rem 0 .6rem;padding-left:.6rem;border-left:5px solid var(--saffron)}
.lead{font-size:1.1rem;color:var(--muted)}
.cta{display:inline-block;margin:.6rem 0 1rem;background:var(--saffron);color:#fff!important;text-decoration:none;font-weight:700;padding:.6rem 1.1rem;border-radius:10px}
.facts{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:.6rem;margin:1rem 0}
.fact{background:var(--card);border:1px solid var(--line);border-top:4px solid var(--indigo);border-radius:10px;padding:.55rem .75rem}
.fact:nth-child(3n+2){border-top-color:var(--saffron)}.fact:nth-child(3n){border-top-color:var(--leaf)}
.fact b{display:block;font-size:.78rem;text-transform:uppercase;letter-spacing:.04em;color:var(--muted)}.fact span{font-size:1.05rem;font-weight:650}
table{border-collapse:collapse;width:100%;margin:.6rem 0;background:var(--card);border-radius:10px;overflow:hidden;font-size:.95rem}
th{background:var(--indigo);color:#fff;text-align:left;padding:.45rem .6rem;font-weight:650}
td{padding:.4rem .6rem;border-top:1px solid var(--line)}tr:nth-child(even) td{background:var(--soft)}
.scroll{overflow-x:auto}caption{caption-side:bottom;text-align:left;font-size:.85rem;color:var(--muted);padding:.35rem .1rem}
.formula{background:var(--soft);border:1px dashed var(--saffron);border-radius:10px;padding:.6rem .9rem;font-weight:600}
.passage{background:var(--card);border:1px solid var(--line);border-left:5px solid var(--leaf);border-radius:10px;padding:.7rem .9rem;margin:.7rem 0}
.passage .cite{font-size:.85rem;color:var(--muted);margin-top:.35rem}.passage .note{font-size:.82rem;color:var(--muted);font-style:italic}
.ours{background:var(--soft);border-radius:10px;padding:.6rem .9rem;margin:.7rem 0}.tag{display:inline-block;font-size:.72rem;font-weight:700;text-transform:uppercase;letter-spacing:.05em;background:var(--saffron);color:#fff;border-radius:6px;padding:.05rem .4rem;margin-right:.4rem}
details{margin:.7rem 0}details summary{cursor:pointer;font-weight:650;color:var(--indigo)}
ul.hub{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:.7rem}
ul.hub li{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:.8rem}ul.hub a{font-weight:700;text-decoration:none}ul.hub p{margin:.3rem 0 0;font-size:.92rem;color:var(--muted)}
ol.refs{font-size:.92rem}.related a{margin-right:1rem}
.fig{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:.8rem;margin:1.1rem 0}.fig svg{width:100%;height:auto;display:block;max-height:560px}
.fig figcaption{font-size:.92rem;color:var(--muted);margin-top:.4rem}
.fig .t{fill:var(--ink)}.fig .m{fill:var(--muted)}.fig .ln{stroke:var(--line)}.fig .ink{stroke:var(--ink)}.fig .bg{fill:var(--paper)}
@media (prefers-reduced-motion:reduce){.fig *{animation:none!important}}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:.7rem;margin:1rem 0}
.card{background:var(--card);border:1px solid var(--line);border-top:6px solid var(--c);border-radius:12px;padding:.65rem .8rem}
.card h3{margin:0;font-size:1.12rem;color:var(--c)}.card .sub{margin:.1rem 0 .4rem;font-size:.85rem;color:var(--muted)}
.card dl{display:grid;grid-template-columns:auto 1fr;gap:.15rem .6rem;margin:0;font-size:.9rem}.card dt{color:var(--muted)}.card dd{margin:0;font-weight:600}
.card .gap{font-weight:400;font-style:italic;color:var(--muted)}
.study [hidden]{display:none!important}
.study{background:var(--soft);border:2px solid var(--saffron);border-radius:14px;padding:.8rem 1rem;margin:1rem 0}.study h2{margin:.1rem 0 .3rem;font-size:1.2rem}
.study-row{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center}.study select,.study input,.study button{font:inherit;padding:.35rem .5rem;border-radius:8px;border:1px solid var(--line);background:var(--card);color:var(--ink)}
.study button{cursor:pointer;font-weight:650}.study button.go{background:var(--saffron);color:#fff;border-color:var(--saffron)}
.study form{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:.6rem;margin-top:.7rem}.study label{display:grid;gap:.2rem;font-size:.9rem}
.study .hits{list-style:none;margin:.2rem 0 0;padding:0;max-height:220px;overflow:auto}.study .hits button{width:100%;text-align:left;font-weight:400}
.study .small{font-size:.85rem;color:var(--muted);margin:.4rem 0 0}.study .msg{font-weight:650;color:var(--indigo)}
.study-slot{background:var(--card);border:1px solid var(--line);border-left:5px solid var(--saffron);border-radius:10px;padding:.6rem .9rem;margin:.8rem 0}
.study-slot .study-h{display:block;color:var(--saffron);margin-bottom:.2rem}.study-slot p{margin:.3rem 0}.study-svg svg{width:100%;max-width:420px;height:auto}.study-svg .t{fill:var(--ink)}.study-svg .m{fill:var(--muted)}.study-svg .ink{stroke:var(--ink)}.study-svg .ln{stroke:var(--line)}
footer{border-top:1px solid var(--line);color:var(--muted);font-size:.9rem;max-width:980px;margin:0 auto;padding:1rem}
`

function cell(c) {
  if (c && typeof c === 'object') return `<a href="${esc(c.href)}">${esc(c.text)}</a>`
  return esc(c)
}

function block(b, l, u) {
  if (b.p) return `<p>${esc(b.p[l])}</p>`
  if (b.ours) return `<div class="ours"><span class="tag" title="${esc(u.oursNote)}">${u.ours}</span>${esc(b.ours[l])}</div>`
  if (b.list) return `<ul>${b.list[l].map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`
  if (b.formula) return `<p class="formula">${esc(b.formula[l])}</p>`
  if (b.table) {
    const t = b.table, rows = t.rows(l)
    return `<div class="scroll"><table>${t.caption ? `<caption>${esc(t.caption[l])}</caption>` : ''}<thead><tr>${t.head[l].map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${cell(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
  }
  if (b.passage) {
    const q = b.passage
    // A text's rendering: shown in the page's language when one is registered, else in English and marked so.
    const text = q.text[l] || q.text.en
    const lang = q.text[l] ? l : 'en'
    const inner = `<div class="passage" lang="${lang}"><div>${esc(text)}</div><div class="cite">${esc(q.cite)}${q.ours ? (l === 'hi' ? ' · हमारे शब्दों में' : ' · in our words') : ` · ${u.passageNote}`}${lang !== l ? ' · अंग्रेज़ी में' : ''}</div>${q.note && !/^Rendered closely from the translation/.test(q.note) ? `<div class="note" lang="en">${esc(q.note)}</div>` : ''}</div>`
    return q.sensitive ? `<details><summary>${u.show}: ${esc(q.cite)}</summary><p>${u.sensitive}</p>${inner}</details>` : inner
  }
  // A figure: inline SVG made at build time (no script). Its caption is our sentence, style-checked.
  if (b.figure) return `<figure class="fig">${b.figure.svg(l)}<figcaption>${esc(b.figure.caption[l])}</figcaption></figure>`
  // Cards: one per planet or sign. Values are data labels. A value of null prints "not stated" in italics.
  if (b.cards) {
    const none = l === 'hi' ? 'ग्रंथ में नहीं' : 'not stated'
    const val = (v) => (v == null ? `<span class="gap">${none}</span>` : cell(v))
    return `<div class="cards">${b.cards(l).map((c) => `<article class="card" style="--c:${esc(c.color || '#3b3f9e')}"><h3>${esc(c.title)}</h3>${c.sub ? `<p class="sub">${esc(c.sub)}</p>` : ''}<dl>${c.rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${val(v)}</dd>`).join('')}</dl></article>`).join('')}</div>`
  }
  throw new Error(`unknown block ${JSON.stringify(b).slice(0, 80)}`)
}

const crumbsOf = (pg) => {
  const out = []
  let s = pg.crumb || (pg.slug === 'learn' ? null : 'learn')
  while (s) { out.unshift(s); s = BY_SLUG[s].crumb || (s === 'learn' ? null : 'learn') }
  return out
}

export function render(pg, l) {
  const u = UI[l], other = l === 'hi' ? 'en' : 'hi'
  const canon = SITE + urlOf(pg.slug, l)
  const title = `${pg.title[l]} | ${l === 'hi' ? 'देवाशा' : 'Devashaa'}`
  const crumbs = crumbsOf(pg)
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Article', headline: pg.h1[l], description: pg.desc[l], inLanguage: l, url: canon, dateModified: LASTMOD,
        isAccessibleForFree: true, publisher: { '@type': 'Organization', name: 'Devashaa', url: SITE + '/' },
        ...(pg.refs.length ? { citation: pg.refs.map(([book, where]) => `${book}: ${where}`) } : {}) },
      { '@type': 'BreadcrumbList', itemListElement: [...crumbs, pg.slug].map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: BY_SLUG[s].h1[l], item: SITE + urlOf(s, l) })) },
    ],
  }
  const slot = (s) => (pg.study && s.slot ? `<div class="study-slot" data-slot="${s.slot}" aria-live="polite" hidden></div>` : '')
  const body = pg.sections.map((s) => `<section><h2>${esc(s.h[l])}</h2>${s.body.map((b) => block(b, l, u)).join('\n')}${slot(s)}</section>`).join('\n')
  // The kundli chooser (seo/study.mjs): hidden until its script runs, so a reader or crawler without JavaScript sees the plain lesson.
  const study = pg.study ? `<section class="study" id="study" hidden><h2>${u.studyQ}</h2><p>${u.studyWhy}</p>
<div class="study-row"><select id="study-select" aria-label="${u.studyQ}" disabled></select><button type="button" id="study-new">${u.studyNew}</button></div>
<form id="study-form" hidden><label>${u.studyName}<input id="sf-name" autocomplete="off"></label><label>${u.studyDate}<input id="sf-date" type="date" required></label>
<label>${u.studyTime}<input id="sf-time" type="time" required></label><label>${u.studyPlace}<input id="sf-place" autocomplete="off" placeholder="${u.studyPlaceHint}" required><ul class="hits" id="sf-hits"></ul></label>
<div class="study-row"><button class="go" type="submit">${u.studyCast}</button><button type="button" id="sf-cancel">${u.studyCancel}</button></div></form>
<p class="msg" id="study-msg" role="status"></p><p class="small">${u.studyPrivacy} <a href="/privacy">Privacy</a></p></section>` : ''
  const studyScript = pg.study ? `<script type="application/json" id="study-data">${JSON.stringify({ ...pg.study, api: API }).replace(/</g, '\\u003c')}</script>
<script type="module" src="/learn/study.js?v=${STUDY_V}"></script>` : ''
  const hub = pg.hubList ? `<ul class="hub">${pg.hubList.map((s) => `<li><a href="${urlOf(s, l)}">${esc(BY_SLUG[s].h1[l])}</a><p>${esc(BY_SLUG[s].desc[l])}</p></li>`).join('')}</ul>` : ''
  const facts = pg.facts ? `<section aria-label="${u.facts}"><div class="facts">${pg.facts(l).map(([k, v]) => `<div class="fact"><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join('')}</div></section>` : ''
  const refs = pg.refs.length ? `<section><h2>${u.refs}</h2><ol class="refs">${pg.refs.map(([book, where]) => `<li>${esc(book)}: ${esc(where)}.</li>`).join('')}</ol><p><a href="/references">${u.all}</a> · <a href="/methodology">${u.method}</a></p></section>` : ''
  const related = pg.related.length ? `<section class="related"><h2>${u.related}</h2>${pg.related.map((s) => `<a href="${urlOf(s, l)}">${esc((pg.relatedLabel?.[s] || BY_SLUG[s].h1)[l])}</a>`).join(' ')}</section>` : ''
  return `<!doctype html>
<html lang="${l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(pg.desc[l])}">
<meta name="robots" content="index, follow, max-image-preview:large">
<link rel="canonical" href="${canon}">
<link rel="alternate" hreflang="en" href="${SITE + urlOf(pg.slug, 'en')}">
<link rel="alternate" hreflang="hi" href="${SITE + urlOf(pg.slug, 'hi')}">
<link rel="alternate" hreflang="x-default" href="${SITE + urlOf(pg.slug, 'en')}">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<meta name="color-scheme" content="light dark">
<script>${THEME_SCRIPT}</script>
<meta property="og:site_name" content="Devashaa">
<meta property="og:type" content="article">
<meta property="og:title" content="${esc(pg.title[l])}">
<meta property="og:description" content="${esc(pg.desc[l])}">
<meta property="og:url" content="${canon}">
<meta property="og:locale" content="${l === 'hi' ? 'hi_IN' : 'en_US'}">
<meta property="og:image" content="${SITE}/og-image.png">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
<style>${CSS.trim()}</style>
</head>
<body>
<header class="topbar"><a class="topbar-logo" href="/">${LOGO}</a><nav class="site-tabs" aria-label="${TAB('sections', l)}"><a href="/">${TAB('jyotisha', l)}</a><a href="/pooja">${TAB('pooja', l)}</a><a href="/match">${TAB('match', l)}</a><a href="/vedela/">${TAB('vedela', l)}</a><a class="on" aria-current="page" href="${urlOf('learn', l)}">${TAB('learn', l)}</a></nav><div class="lang-switch" role="group" aria-label="${u.langGroup}">${['en', 'hi'].map((x) => `<a class="lang-btn${x === l ? ' on' : ''}" lang="${x}" hreflang="${x}" title="${x === 'en' ? 'English' : 'हिंदी'}"${x === l ? ' aria-current="true"' : ''} href="${urlOf(pg.slug, x)}">${x === 'en' ? 'EN' : 'हिं'}</a>`).join('')}</div></header>
<main>
${crumbs.length ? `<nav class="crumbs" aria-label="breadcrumb">${[...crumbs.map((s) => `<a href="${urlOf(s, l)}">${esc(BY_SLUG[s].h1[l])}</a>`), esc(pg.h1[l])].join(' › ')}</nav>` : ''}
<article>
<h1>${esc(pg.h1[l])}</h1>
<p class="lead">${esc(pg.desc[l])}</p>
<a class="cta" href="${esc(pg.tool.href)}">${esc(pg.tool.label[l])} →</a>
${study}
${facts}
${hub}
${body}
<p><a class="cta" href="${esc(pg.tool.href)}">${esc(pg.tool.label[l])} →</a></p>
${refs}
${related}
</article>
</main>
<footer>${u.footer} ${u.noJs} <a href="/privacy">Privacy</a></footer>
${studyScript}
</body>
</html>
`
}

export function sitemap(baseXml) {
  const urls = PAGES.flatMap((pg) => ['en', 'hi'].map((l) => `  <url>
    <loc>${SITE + urlOf(pg.slug, l)}</loc>
    <lastmod>${LASTMOD}</lastmod>
    <xhtml:link rel="alternate" hreflang="en" href="${SITE + urlOf(pg.slug, 'en')}"/>
    <xhtml:link rel="alternate" hreflang="hi" href="${SITE + urlOf(pg.slug, 'hi')}"/>
    <changefreq>monthly</changefreq>
    <priority>${pg.slug.split('/').length > 2 ? '0.6' : '0.8'}</priority>
  </url>`))
  return baseXml
    .replace('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">')
    .replace('</urlset>', `${urls.join('\n')}\n</urlset>`)
}

export function build(outDir = join(WEB, 'dist')) {
  if (!existsSync(outDir)) throw new Error(`${outDir} does not exist: run vite build first`)
  let n = 0
  for (const pg of PAGES) for (const l of ['en', 'hi']) {
    const file = join(outDir, `${urlOf(pg.slug, l).slice(1)}.html`)
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, render(pg, l))
    n++
  }
  // The kundli chooser's script and the one figure it draws with, served beside the lessons.
  mkdirSync(join(outDir, 'learn'), { recursive: true })
  writeFileSync(join(outDir, 'learn', 'study.js'), readFileSync(join(HERE, 'study.mjs'), 'utf8').replace("from './figures.mjs'", `from './figures.js?v=${STUDY_V}'`))
  writeFileSync(join(outDir, 'learn', 'figures.js'), readFileSync(join(HERE, 'figures.mjs'), 'utf8'))
  writeFileSync(join(outDir, 'sitemap.xml'), sitemap(readFileSync(join(WEB, 'public', 'sitemap.xml'), 'utf8')))
  return n
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const n = build(process.argv[2] || undefined)
  console.log(`seo: wrote ${n} pages and sitemap.xml`)
}
