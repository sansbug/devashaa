/**
 * The Janm Patrika (owner, 2026-12-14): "make any kundli like this … this is my family legacy". The pages follow
 * the owner's family patrika: the birth and calendar page, the charts, the planets' places, the twelve Bhaavs, the
 * Chalit chakra, the round varga chakras, the three friendship tables, the Ashtakavarg tables, the Vimsottari
 * table and an Antar-Dasha page for every Maha-Dasha, each dated by the Vikram year and the Sun's place.
 * Then the readings as running text, only what the chart has (PatrikaText.jsx).
 *
 * The headings are the patrika's own Sanskrit titles (॥ अथ … ॥), with a line in the reader's language under each.
 * The phal VERSES of a patrika (tithi, vaar, nakshatr, yog, karan, Lagn, graha-in-Bhaav) are not shown: their
 * source edition is not registered yet, and the site does not translate Sanskrit itself. The page says so.
 *
 * Made in this browser like the full report (Report.jsx): printed or saved as a PDF with window.print(). The
 * only request is /api/patrika/marks, which sends the period start times and the time zone, nothing else.
 */
import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLang } from './LangContext.jsx'
import { API } from './config.js'
import { makeNamer } from './naming.js'
import NorthDeckChart from './NorthDeckChart.jsx'
import PatrikaCover from './PatrikaCover.jsx'
import PatrikaText from './PatrikaText.jsx'
import { buildWalkthrough } from './walkthrough.js'
import {
  dev, num, ORDER, SEVEN, ABBR, ABBR_EN, RASI_SA, houseOf, vimsottari, mahaRows, antarRows, allStarts,
  ashtakTable, sarvaRow, maitri, vargaSigns, chalitHouses, rdms,
} from './patrika.js'

const pad2 = (n) => String(n).padStart(2, '0')
const VAAR = ['रविवासर', 'सोमवासर', 'मंगलवासर', 'बुधवासर', 'गुरुवासर', 'शुक्रवासर', 'शनिवासर']
const VAAR_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const RITU = { vasant: 'वसंत', grishma: 'ग्रीष्म', varsha: 'वर्षा', sharad: 'शरद', hemant: 'हेमंत', shishir: 'शिशिर' }
const NAK_LORD = ['ketu', 'venus', 'sun', 'moon', 'mars', 'rahu', 'jupiter', 'saturn', 'mercury']
/** The words the patrika writes above the years and above the Sun's place: all mean "year" / "the Sun". */
const YEAR_WORDS = ['संवत्', 'हायनः', 'शरद्', 'वर्षम्', 'अब्दः', 'समाः', 'वत्सरः']
const SUN_WORDS = ['सूर्यः', 'अर्कः', 'रविः', 'भानुः', 'मित्रः', 'पूषा', 'भगः', 'सौरः']
/** The line a printed patrika form carries under each varga chakra (as printed on the owner's family patrika). */
const VARGA_LINE = {
  D2: 'होरायां वै संपदाद्यं सुखं च', D3: 'द्रेष्काणे स्याद्भावजं भ्रातृसौख्यम्', D9: 'नूनं नवांशे तु कलत्रसौख्यम्',
  D12: 'स्याद् द्वादशांशे पितृमातृसौख्यम्', D30: 'त्रिंशांशकेऽरिष्टफलं विचिन्त्यम्',
}
/** What each varga is looked at for: BPHS Vol I ch.7 vv.1-5 (the topics dashalayers.js also uses). */
const VARGA_TOPIC = {
  D2: { en: 'Hora: wealth', hi: 'होरा: धन' }, D3: { en: 'Drekkan: brothers and sisters', hi: 'द्रेष्काण: भाई-बहन' },
  D9: { en: 'Navamsh: the spouse', hi: 'नवांश: जीवनसाथी' }, D12: { en: 'Dwadashamsh: the parents', hi: 'द्वादशांश: माता-पिता' },
  D30: { en: 'Trimshamsh: troubles', hi: 'त्रिंशांश: कष्ट' },
}
const AV_SA = { sun: 'सूर्याष्टकवर्गः', moon: 'चन्द्राष्टकवर्गः', mars: 'भौमाष्टकवर्गः', mercury: 'बुधाष्टकवर्गः', jupiter: 'गुर्वष्टकवर्गः', venus: 'शुक्राष्टकवर्गः', saturn: 'शन्यष्टकवर्गः' }
const VARGA_SA = { D2: 'होराचक्रमिदम्', D3: 'द्रेष्काणचक्रमिदम्', D9: 'नवमांशचक्रमिदम्', D12: 'द्वादशांशचक्रमिदम्', D30: 'त्रिंशांशचक्रमिदम्' }

/* ── the drawn pieces ───────────────────────────────────────────────────────────────── */

/** The top medallion: ॐ in a ring of petals, in the patrika's vermilion. */
function Medallion() {
  const petals = Array.from({ length: 16 }, (_, i) => i * 22.5)
  return (
    <svg className="jp-medal" viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="56" className="jp-ink" fill="none" strokeWidth="2.5" />
      <circle cx="60" cy="60" r="50" className="jp-ink" fill="none" strokeWidth="1" />
      {petals.map((a) => (
        <ellipse key={a} cx="60" cy="19" rx="5" ry="9" className="jp-ink" fill="none" strokeWidth="1.2" transform={`rotate(${a} 60 60)`} />
      ))}
      <circle cx="60" cy="60" r="30" className="jp-ink" fill="none" strokeWidth="1.5" />
      <text x="60" y="73" textAnchor="middle" className="jp-om">ॐ</text>
    </svg>
  )
}

/** A rosette for the page's corners. */
const Rosette = ({ c }) => (
  <svg className={`jp-rose ${c}`} viewBox="0 0 40 40" aria-hidden="true">
    <circle cx="20" cy="20" r="18" className="jp-ink" fill="none" strokeWidth="2" />
    <circle cx="20" cy="20" r="6" className="jp-fill" />
    {Array.from({ length: 12 }, (_, i) => <line key={i} x1="20" y1="20" x2="20" y2="4" className="jp-ink" strokeWidth="1.3" transform={`rotate(${i * 30} 20 20)`} />)}
    <circle cx="20" cy="20" r="3" fill="#fff8ec" />
  </svg>
)

/** One patrika page: the ornamental frame, the medallion, the ॥ अथ … ॥ title and a line in the reader's language. */
function Page({ sa, sub, children, className = '' }) {
  return (
    <section className={`jp-page ${className}`}>
      <Rosette c="tl" /><Rosette c="tr" /><Rosette c="bl" /><Rosette c="br" />
      <Medallion />
      {sa && <h2 className="jp-title">॥ अथ {sa} ॥</h2>}
      {sub && <p className="jp-sub">{sub}</p>}
      <div className="jp-body">{children}</div>
    </section>
  )
}

/** A chakra in the square North Indian shape the owner chose (2026-12-17, from a photo of another app's chart): straight
 *  diagonals, and the inner diamond's four sides drawn as quarter circles centred on the corners. House 1 is the top
 *  diamond, the houses running anticlockwise. Each house carries its sign number and the grahas in it. `sun` draws a
 *  small Surya face at the centre (the Chalit chakra). Colours are the patrika's. */
const NC = 160, NA = 10, NB = 310
// house 1, 2, 3 (top diamond, the two top-left triangles); the rest are these turned a quarter at a time
const NBASE = [
  { g: [160, 78], n: [160, 128] },
  { g: [90, 38], n: [106, 84] },
  { g: [38, 90], n: [84, 106] },
]
const nrot = ([x, y], k) => { let p = [x, y]; for (let i = 0; i < k; i++) p = [NC + (p[1] - NC), NC - (p[0] - NC)]; return p }
function Lotus({ cells, sun = false }) {
  const R = (NB - NA) / 2
  const arcs = [0, 1, 2, 3].map((k) => {
    const [x0, y0] = nrot([NC, NA], k), [x1, y1] = nrot([NA, NC], k)
    return `M${x0},${y0} A${R},${R} 0 0 1 ${x1},${y1}`
  })
  return (
    <svg className="jp-lotus" viewBox="0 0 320 320" role="img">
      <rect x={NA - 5} y={NA - 5} width={NB - NA + 10} height={NB - NA + 10} className="jp-ink" fill="none" strokeWidth="1.2" />
      <rect x={NA} y={NA} width={NB - NA} height={NB - NA} className="jp-petal" />
      <line x1={NA} y1={NA} x2={NB} y2={NB} className="jp-petal" />
      <line x1={NB} y1={NA} x2={NA} y2={NB} className="jp-petal" />
      {arcs.map((d, k) => <path key={k} d={d} className="jp-petal" />)}
      {sun ? (
        <g>
          {Array.from({ length: 16 }, (_, i) => <line key={i} x1={NC} y1={NC - 11} x2={NC} y2={NC - 17} className="jp-ink" strokeWidth="1" transform={`rotate(${i * 22.5} ${NC} ${NC})`} />)}
          <circle cx={NC} cy={NC} r={10} className="jp-ink" fill="#fff8ec" strokeWidth="1.2" />
          <circle cx={NC - 3.5} cy={NC - 2} r="1.2" className="jp-fill" /><circle cx={NC + 3.5} cy={NC - 2} r="1.2" className="jp-fill" />
          <path d={`M${NC - 4},${NC + 3} Q${NC},${NC + 6.5} ${NC + 4},${NC + 3}`} className="jp-ink" fill="none" strokeWidth="1" />
        </g>
      ) : <rect x={NC - 7} y={NC - 7} width="14" height="14" className="jp-ink" fill="#fff8ec" strokeWidth="1" />}
      {cells.map((c, i) => {
        const base = NBASE[i % 3], k = Math.floor(i / 3)
        const [gx, gy] = nrot(base.g, k), [nx, ny] = nrot(base.n, k)
        const lines = []
        for (let j = 0; j < c.items.length; j += 2) lines.push(c.items.slice(j, j + 2).join(' '))
        return (
          <g key={i}>
            <text x={nx} y={ny + 5} textAnchor="middle" className="jp-cnum">{c.label}</text>
            {lines.map((ln, j) => (
              <text key={j} x={gx} y={gy + 4 + (j - (lines.length - 1) / 2) * 13} textAnchor="middle" className="jp-cg">{ln}</text>
            ))}
          </g>
        )
      })}
    </svg>
  )
}

/** The Hora chakra has two signs only (Kark, the Moon's; Singh, the Sun's): the patrika's four-leaf cross. */
function HoraCross({ top, bottom }) {
  // a broad leaf from the centre to a corner, with its midrib
  const leaf = (r) => (
    <g transform={`rotate(${r} 160 160)`}>
      <path d="M160,160 Q292,150 290,30 Q170,28 160,160Z" className="jp-petal" />
      <line x1="160" y1="160" x2="290" y2="30" className="jp-ink" strokeWidth="0.9" />
    </g>
  )
  return (
    <svg className="jp-lotus" viewBox="0 0 320 320" role="img">
      {leaf(0)}{leaf(90)}{leaf(180)}{leaf(270)}
      <text x="160" y="70" textAnchor="middle" className="jp-cnum">{top.label}</text>
      <text x="160" y="92" textAnchor="middle" className="jp-cg">{top.items.join(' ')}</text>
      <text x="160" y="248" textAnchor="middle" className="jp-cnum">{bottom.label}</text>
      <text x="160" y="270" textAnchor="middle" className="jp-cg">{bottom.items.join(' ')}</text>
    </svg>
  )
}

/* ── the patrika ─────────────────────────────────────────────────────────────────────── */

export default function JanmPatrika({ chart, name, date, time, place, namer, refs, snap, transit, onClose }) {
  const { lang } = useLang()
  const L = lang === 'hi' ? 'hi' : 'en'
  const W = (en, hi) => (L === 'hi' ? hi : en)
  const N = (v) => num(v, L)
  const dn = useMemo(() => makeNamer('devanagari'), [])
  const ab = (k) => (L === 'hi' ? ABBR[k] : ABBR_EN[k])
  const gname = (k) => (L === 'hi' ? dn.grahaKey(k) : namer.grahaKey(k))
  const sname = (i) => (L === 'hi' ? RASI_SA[i] : namer.rasi(i))

  const hasBirth = !snap && !!(chart.dasha && chart.dasha.variants) && !!date
  const [dated, setDated] = useState(hasBirth)
  const birth = hasBirth ? `${date} ${(time || '00:00').slice(0, 5)}` : null
  const V = useMemo(() => vimsottari(chart), [chart])
  const rows = useMemo(() => (V ? mahaRows(V, birth) : []), [V, birth])

  // the Vikram year and the Sun's place at every start, from the API (start times and the zone only)
  const [marks, setMarks] = useState({})
  const [marksErr, setMarksErr] = useState(false)
  useEffect(() => {
    if (!dated || !V || !rows.length) return
    const times = allStarts(rows, V, birth)
    let live = true
    fetch(`${API}/api/patrika/marks`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ timezone: chart.timezone || 'UTC', times }) })
      .then((r) => r.json())
      .then((j) => { if (live && j.marks) setMarks(Object.fromEntries(j.marks.map((m) => [m.at, m]))); else if (live) setMarksErr(true) })
      .catch(() => { if (live) setMarksErr(true) })
    return () => { live = false }
  }, [dated, V, rows, birth, chart.timezone])

  const who = name || W('A birth chart', 'एक जन्म कुंडली')
  useEffect(() => {
    const was = document.title
    document.title = `${who} · ${W('Janm Patrika', 'जन्मपत्रिका')} · Devashaa`
    document.body.classList.add('rp-open')
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => { document.title = was; document.body.classList.remove('rp-open'); window.removeEventListener('keydown', onKey) }
  }, [who, onClose])  // eslint-disable-line react-hooks/exhaustive-deps

  const bp = chart.birth_particulars && !chart.birth_particulars.error ? chart.birth_particulars : null
  const moon = chart.grahas.find((g) => g.key === 'moon')
  const lagna = chart.lagna_rasi
  const planets = useMemo(() => buildWalkthrough(dated ? chart : { ...chart, dasha: undefined }, namer).steps.filter((s) => s.key.startsWith('graha_')), [chart, dated, namer.style])  // eslint-disable-line react-hooks/exhaustive-deps
  const M = maitri(chart)
  const sarva = sarvaRow(chart)

  /* ── the cover: birth and the calendar ── */
  const hn = (x) => (x ? (L === 'hi' ? x.name_hi : `${x.name_hi} (${x.name})`) : '')
  const cover = [
    dated && date && [W('Date of birth', 'जन्म तिथि'), `${N(date)} · ${N((time || '').slice(0, 5))}`],
    dated && place && [W('Place', 'जन्म स्थान'), place.name],
    bp && [W('Vikram Samvat', 'विक्रम संवत्'), N(bp.years.vikram_chaitradi)],
    bp && [W('Shaka', 'शक'), N(bp.years.saka)],
    bp && [W('Ayan', 'अयन'), bp.ayana === 'uttarayan' ? W('Uttarayan', 'उत्तरायण') : W('Dakshinayan', 'दक्षिणायन')],
    bp && [W('Ritu', 'ऋतु'), L === 'hi' ? RITU[bp.season] : `${RITU[bp.season]} (${bp.season})`],
    bp && [W('Month', 'मास'), hn(bp.month.purnimanta) + (bp.month.adhika ? W(' (adhik)', ' (अधिक)') : '')],
    bp && [W('Paksha', 'पक्ष'), bp.paksha === 'shukla' ? W('Shukla', 'शुक्ल') : W('Krishna', 'कृष्ण')],
    bp && [W('Tithi', 'तिथि'), hn(bp.tithi.at_birth)],
    bp && [W('Vaar', 'वार'), L === 'hi' ? VAAR[bp.weekday] : `${VAAR[bp.weekday]} (${VAAR_EN[bp.weekday]})`],
    bp && [W('Nakshatr', 'नक्षत्र'), `${hn(bp.nakshatra.at_birth)} · ${W('pada', 'चरण')} ${N(moon?.nakshatra?.pada ?? '')}`],
    bp && [W('Yog', 'योग'), hn(bp.yoga.at_birth)],
    bp && [W('Karan', 'करण'), hn(bp.karana.at_birth)],
    bp && [W('Ishtkaal', 'इष्टकाल'), `${N(bp.ishtkaal.ghati)}:${N(pad2(bp.ishtkaal.pala))}:${N(pad2(bp.ishtkaal.vipala))} ${W('ghati', 'घटी')}`],
    bp && [W('Sunrise · sunset', 'सूर्योदय · सूर्यास्त'), `${N(bp.sunrise.slice(11, 16))} · ${N(bp.sunset.slice(11, 16))}`],
    [W('Lagn', 'लग्न'), `${RASI_SA[lagna]}${L === 'en' ? ` (${namer.rasiEnglish(lagna)})` : ''}`],
    moon && [W('Raashi (Moon sign)', 'राशि'), `${RASI_SA[moon.rasi]}${L === 'en' ? ` (${namer.rasiEnglish(moon.rasi)})` : ''}`],
    moon?.nakshatra && [W('Nakshatr lord', 'नक्षत्र स्वामी'), gname(NAK_LORD[(moon.nakshatra.index - 1) % 9])],
    dated && V && [W('Dasha balance at birth', 'जन्म समय दशा शेष'), `${gname(rows[0]?.lord)} · ${N(rows[0]?.span.y)} ${W('y', 'वर्ष')} ${N(rows[0]?.span.m)} ${W('m', 'मास')} ${N(rows[0]?.span.d)} ${W('d', 'दिन')}`],
  ].filter(Boolean)

  /* ── the Dasha tables ── */
  const mark = (s) => marks[s]
  const DashaTable = ({ list, title }) => (
    <div className="jp-scroll">
      <table className="jp-table jp-dasha">
        <caption>{title}</caption>
        <tbody>
          <tr><th>{W('Dasha', 'दशा')}</th>{list.map((r, i) => <th key={i} className={r.current ? 'on' : ''}>{ab(r.lord)}</th>)}</tr>
          <tr><th>{W('Years', 'वर्ष')}</th>{list.map((r, i) => <td key={i}>{N(r.span.y)}</td>)}</tr>
          <tr><th>{W('Months', 'मास')}</th>{list.map((r, i) => <td key={i}>{N(r.span.m)}</td>)}</tr>
          <tr><th>{W('Days', 'दिन')}</th>{list.map((r, i) => <td key={i}>{N(r.span.d)}</td>)}</tr>
          <tr className="jp-words"><th>{W('Begins', 'आरंभ')}</th>{list.map((r, i) => <td key={i}>{YEAR_WORDS[i % YEAR_WORDS.length]}</td>)}</tr>
          <tr><th>{W('Vikram year', 'विक्रम संवत्')}</th>{list.map((r, i) => <td key={i}>{mark(r.start) ? N(mark(r.start).vikram) : '…'}</td>)}</tr>
          <tr><th>{W('Date', 'तारीख')}</th>{list.map((r, i) => <td key={i} className="jp-date">{N(r.start.slice(0, 10).split('-').reverse().join('-'))}</td>)}</tr>
          <tr className="jp-words"><th>{W('Sun at the start', 'आरंभ पर सूर्य')}</th>{list.map((r, i) => <td key={i}>{SUN_WORDS[i % SUN_WORDS.length]}</td>)}</tr>
          <tr><th>{W('Sign · degree', 'राशि · अंश')}</th>{list.map((r, i) => {
            const m = mark(r.start)
            return <td key={i}>{m ? `${N(m.sun.sign)} · ${N(m.sun.degree)}°${N(pad2(m.sun.minute))}′` : '…'}</td>
          })}</tr>
        </tbody>
      </table>
    </div>
  )

  return createPortal(
    <div className="rp jp" role="document" aria-label={W('Janm Patrika', 'जन्मपत्रिका')}>
      <div className="rp-bar">
        <button type="button" className="go" onClick={() => window.print()}>{W('Save as PDF / Print', 'PDF सहेजें / प्रिंट करें')}</button>
        {hasBirth && (
          <label className="rp-check">
            <input type="checkbox" checked={dated} onChange={(e) => setDated(e.target.checked)} />
            {W('Include the birth details and the dated periods', 'जन्म-विवरण और तिथि वाली दशाएँ शामिल करें')}
          </label>
        )}
        <span className="rp-hint">{W('Made in this browser. Only the period start times go to our server, to date them. Nothing is stored.', 'यह इसी ब्राउज़र में बनती है। केवल दशाओं के आरंभ-समय हमारे सर्वर पर जाते हैं, उनकी तिथि के लिए। कुछ भी सहेजा नहीं जाता।')}</span>
        <button type="button" className="rp-x" onClick={onClose}>{W('Close', 'बंद करें')}</button>
      </div>

      <div className="jp-book">
        {/* 0. the printed-style cover (owner: "that should be first page", "with no address"): the name ONLY
             (owner: "no dob either, all the details are inside"). */}
        <section className="jp-front">
          <PatrikaCover name={name || W('A birth chart', 'एक जन्म कुंडली')} />
        </section>

        {/* 1. the birth and calendar page */}
        <Page className="jp-cover">
          <p className="jp-ganesh">॥ श्री गणेशाय नमः ॥</p>
          <h1 className="jp-h1">॥ जन्मपत्रिका ॥</h1>
          <p className="jp-sub">{W('Janm Patrika: the birth record', 'जन्म का लेखा')}</p>
          <p className="jp-name">{who}</p>
          <table className="jp-table jp-kv"><tbody>{cover.map(([k, v]) => <tr key={k}><th>{k}</th><td>{v}</td></tr>)}</tbody></table>
          {!dated && <p className="jp-note">{W('Birth details and dated periods are not included.', 'जन्म-विवरण और तिथि वाली दशाएँ शामिल नहीं हैं।')}</p>}
        </Page>

        {/* 2. the charts and the planets' places */}
        <Page sa="जन्मकुण्डली" sub={W('The birth chart and the Moon chart', 'लग्न कुंडली और चंद्र कुंडली')}>
          <div className="jp-two">
            <figure>
              <NorthDeckChart grahas={chart.grahas} lagnaRasi={lagna} lagnaVargaSign={chart.lagna_vargas?.D1} vargaKey="D1" namer={L === 'hi' ? dn : namer} title={W('Lagn chart', 'लग्न कुंडली')} />
              <figcaption>{W('Lagn chart', 'लग्न कुंडली')}</figcaption>
            </figure>
            {moon && (
              <figure>
                <NorthDeckChart grahas={chart.grahas} lagnaRasi={moon.rasi} lagnaVargaSign={moon.rasi} vargaKey="D1" namer={L === 'hi' ? dn : namer} title={W('Moon chart', 'चंद्र कुंडली')} />
                <figcaption>{W('Moon chart (Chandra kundli)', 'चंद्र कुंडली')}</figcaption>
              </figure>
            )}
          </div>
          <h3 className="jp-h3">॥ ग्रहस्पष्टचक्रम् ॥ <small>{W('The planets’ places', 'ग्रहों की स्थिति')}</small></h3>
          <table className="jp-table">
            <thead><tr><th>{W('Planet', 'ग्रह')}</th><th>{W('Sign', 'राशि')}</th><th>{W('Deg', 'अंश')}</th><th>{W('Min', 'कला')}</th><th>{W('Sec', 'विकला')}</th><th>{W('House', 'भाव')}</th><th>{W('Nakshatr', 'नक्षत्र')}</th><th>{W('Pada', 'चरण')}</th><th>{W('Motion', 'गति')}</th></tr></thead>
            <tbody>
              {ORDER.map((k) => chart.grahas.find((g) => g.key === k)).filter(Boolean).map((g) => (
                <tr key={g.key}>
                  <td>{gname(g.key)}</td><td>{N(g.rasi + 1)} · {sname(g.rasi)}</td><td>{N(g.degree)}</td><td>{N(g.minute ?? 0)}</td><td>{N(g.second ?? 0)}</td>
                  <td>{N(houseOf(g.rasi, lagna))}</td><td>{L === 'hi' ? dn.nakshatra(g.nakshatra) : namer.nakshatra(g.nakshatra)}</td><td>{N(g.nakshatra?.pada ?? '')}</td>
                  <td>{g.key === 'rahu' || g.key === 'ketu' ? W('always retrograde', 'सदा वक्री') : g.retrograde ? W('retrograde', 'वक्री') : W('direct', 'मार्गी')}</td>
                </tr>
              ))}
              <tr><td>{W('Lagn', 'लग्न')}</td><td>{N(lagna + 1)} · {sname(lagna)}</td>{(() => { const d = rdms(chart.lagna_longitude); return <><td>{N(d.deg)}</td><td>{N(d.min)}</td><td>{N(d.sec)}</td></> })()}<td>{N(1)}</td><td colSpan={3}>{chart.lagna_nakshatra ? (L === 'hi' ? dn.nakshatra(chart.lagna_nakshatra) : namer.nakshatra(chart.lagna_nakshatra)) : ''}</td></tr>
            </tbody>
          </table>
        </Page>

        {/* 3. the twelve Bhaavs and the Chalit chakra */}
        {(() => {
          const ch = chalitHouses(chart)
          if (!ch) return null
          return (
            <Page sa="चलितभावचक्रमिदम्" sub={W(`The Bhaav (Chalit) chakra: houses by their middles, ${ch.system}`, `भाव (चलित) चक्र: भाव-मध्य से, ${ch.system === 'Śrīpati' ? 'श्रीपति' : ch.system}`)}>
              <Lotus sun cells={Array.from({ length: 12 }, (_, i) => ({
                label: N(rdms(ch.madhya[i]).sign + 1),
                items: (ch.by[i + 1] || []).filter((k) => ORDER.includes(k)).sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b)).map((k) => ABBR[k]),
              }))} />
              <h3 className="jp-h3">॥ लग्नादयो द्वादश भावाः ॥ <small>{W('The twelve Bhaavs: sign · degree · minute · second', 'बारह भाव: राशि · अंश · कला · विकला')}</small></h3>
              <div className="jp-scroll">
                <table className="jp-table jp-bhaav">
                  <tbody>
                    <tr><th>{W('Bhaav', 'भाव')}</th>{ch.madhya.map((_, i) => <th key={i}>{N(i + 1)}</th>)}</tr>
                    {[['sign', W('Sign', 'राशि')], ['deg', W('Deg', 'अंश')], ['min', W('Min', 'कला')], ['sec', W('Sec', 'विकला')]].map(([k, lab]) => (
                      <tr key={k}><th>{lab}</th>{ch.madhya.map((m, i) => <td key={i}>{N(k === 'sign' ? rdms(m).sign : rdms(m)[k])}</td>)}</tr>
                    ))}
                    <tr className="jp-words"><th>{W('Sandhi', 'संधि')}</th>{ch.sandhi.map((m, i) => { const d = rdms(m); return <td key={i}>{N(d.sign)}·{N(d.deg)}°{N(pad2(d.min))}′</td> })}</tr>
                  </tbody>
                </table>
              </div>
              <p className="jp-note">{W('Signs are counted 0-11 from Mesh in the table, as a patrika writes them. Sandhi is the edge between two Bhaavs.', 'तालिका में राशि मेष से ०-११ गिनी गई है, जैसे पत्रिका में लिखी जाती है। संधि दो भावों के बीच की सीमा है।')}</p>
            </Page>
          )
        })()}

        {/* 4. the varga chakras */}
        <Page sa="षड्वर्गचक्राणि" sub={W('The divisional charts', 'वर्ग कुंडलियाँ')} className="jp-vargas">
          <div className="jp-grid">
            {['D2', 'D3', 'D9', 'D12', 'D30'].map((v) => {
              const { by, lagna: vl } = vargaSigns(chart, v)
              const items = (s) => [...(s === vl ? [ABBR.lagna] : []), ...(by[s] || []).sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b)).map((k) => ABBR[k])]
              return (
                <figure key={v} className="jp-varga">
                  <figcaption className="jp-vtitle">॥ अथ {VARGA_SA[v]} ॥</figcaption>
                  {v === 'D2'
                    ? <HoraCross top={{ label: N(5), items: items(4) }} bottom={{ label: N(4), items: items(3) }} />
                    : <Lotus cells={Array.from({ length: 12 }, (_, i) => { const s = ((vl ?? 0) + i) % 12; return { label: N(s + 1), items: items(s) } })} />}
                  <p className="jp-vline">॥ {VARGA_LINE[v]} ॥</p>
                  <p className="jp-note">{VARGA_TOPIC[v][L]}</p>
                </figure>
              )
            })}
          </div>
          <p className="jp-note">{W('Each house shows its sign number (1 = Mesh) and the planets in it. The house at the top is that chart’s Lagn. The Hora has only two signs: 5 Singh (the Sun’s) and 4 Kark (the Moon’s). The line under each chakra is the one printed on traditional patrika forms. What each chart is looked at for: BPHS Vol I ch.7 vv.1-5.', 'हर भाव में राशि-संख्या (१ = मेष) और उसमें बैठे ग्रह हैं। सबसे ऊपर का भाव उस चक्र का लग्न है। होरा में दो ही राशियाँ हैं: ५ सिंह (सूर्य की) और ४ कर्क (चंद्र की)। हर चक्र के नीचे की पंक्ति पारंपरिक पत्रिका-प्रपत्रों पर छपी पंक्ति है। हर चक्र किस विषय के लिए देखा जाता है: BPHS खंड १ अ.७ श्लो.१-५।')}</p>
        </Page>

        {/* 5. friendship */}
        {M && (
          <Page sa="मैत्रीचक्राणि" sub={W('Friendship between the planets: natural, temporary and five-fold (BPHS Vol I ch.3 vv.55-58)', 'ग्रह-मैत्री: नैसर्गिक, तात्कालिक और पंचधा (BPHS खंड १ अ.३ श्लो.५५-५८)')}>
            {[
              ['नैसर्गिकमैत्री चक्रम्', M.natural, SEVEN, [['friend', 'मित्राणि', 'Friends'], ['neutral', 'समाः', 'Neutral'], ['enemy', 'शत्रवः', 'Enemies']]],
              ['तात्कालिकमैत्री चक्रम्', M.temporary, ORDER, [['friend', 'मित्र', 'Friends'], ['enemy', 'शत्रु', 'Enemies']]],
              ['पंचधामैत्रीकोष्टकम्', M.compound, SEVEN, [['adhimitra', 'अधिमित्राणि', 'Great friends'], ['mitra', 'मित्राणि', 'Friends'], ['sama', 'समाः', 'Neutral'], ['satru', 'शत्रवः', 'Enemies'], ['adhisatru', 'अधिशत्रवः', 'Great enemies']]],
            ].map(([title, tab, who, kinds]) => (
              <div key={title} className="jp-scroll">
                <table className="jp-table jp-maitri">
                  <caption>॥ {title} ॥</caption>
                  <tbody>
                    <tr><th>{W('Planet', 'ग्रहाः')}</th>{who.map((g) => <th key={g}>{gname(g)}</th>)}</tr>
                    {kinds.map(([k, sa, en]) => (
                      <tr key={k}><th>{sa}{L === 'en' && <small> {en}</small>}</th>{who.map((g) => <td key={g}>{tab[k][g]?.length ? tab[k][g].map((o) => ABBR[o]).join(' ') : '०'}</td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
            <p className="jp-note">{W('Rahu and Ketu have no natural friendship in BPHS, so the natural and five-fold tables leave them out. The temporary table counts them by place.', 'BPHS में राहु और केतु की नैसर्गिक मैत्री नहीं है, इसलिए नैसर्गिक और पंचधा तालिकाओं में वे नहीं हैं। तात्कालिक तालिका में उनकी स्थिति से गिनती है।')}</p>
          </Page>
        )}

        {/* 6. Ashtakavarg: one table a planet, then the Sarva row */}
        <Page sa="अष्टकवर्गाः" sub={W('Ashtakavarg: the bindus each planet gets in each sign (BPHS)', 'अष्टकवर्ग: हर ग्रह को हर राशि में मिली रेखाएँ (BPHS)')} className="jp-ashtak">
          <div className="jp-grid jp-grid3">
            {SEVEN.map((g) => {
              const T = ashtakTable(chart, g)
              if (!T) return null
              return (
                <table key={g} className="jp-table jp-av">
                  <caption>॥ {AV_SA[g]} ॥ {W('Rekha', 'रेखा')}: {N(T.total)}</caption>
                  <tbody>
                    <tr><th>{W('Sign', 'राशि')}</th>{T.givers.map((r) => <th key={r}>{ABBR[r]}</th>)}<th>{W('Total', 'ऐक्यम्')}</th></tr>
                    {T.rows.map((r) => <tr key={r.sign}><th>{N(r.sign + 1)}</th>{r.cells.map((c, i) => <td key={i}>{N(c)}</td>)}<td className="jp-sum">{N(r.total)}</td></tr>)}
                  </tbody>
                </table>
              )
            })}
          </div>
          {sarva && (
            <table className="jp-table jp-sarva">
              <caption>॥ सर्वाष्टकवर्गः ॥ {W('Sarva Ashtakavarg, by house from the Lagn', 'सर्वाष्टकवर्ग, लग्न से भाव-क्रम में')}</caption>
              <tbody>
                <tr><th>{W('House', 'भाव')}</th>{sarva.map((r) => <th key={r.house}>{N(r.house)}</th>)}</tr>
                <tr><th>{W('Sign', 'राशि')}</th>{sarva.map((r) => <td key={r.house}>{N(r.sign + 1)}</td>)}</tr>
                <tr><th>{W('Bindus', 'रेखा')}</th>{sarva.map((r) => <td key={r.house} className="jp-sum">{N(r.total)}</td>)}</tr>
              </tbody>
            </table>
          )}
          <p className="jp-note">{W('Each table starts from the sign the planet sits in. A 1 is a bindu from that giver. The Lagn gives too, and the Lagn has no table of its own.', 'हर तालिका उस राशि से आरंभ होती है जिसमें ग्रह बैठा है। १ उस दाता की दी हुई रेखा है। लग्न भी रेखा देता है, पर उसकी अपनी तालिका नहीं होती।')}</p>
        </Page>

        {/* 7. the Vimsottari table, then one Antar-Dasha page per Maha-Dasha */}
        {dated && V && (
          <>
            <Page sa="ग्रहाणां विंशोत्तरीय संकलिता दशा" sub={W('The Vimsottari Maha-Dashas (BPHS Vol II ch.46 vv.12-16)', 'विंशोत्तरी महादशाएँ (BPHS खंड २ अ.४६ श्लो.१२-१६)')}>
              <DashaTable list={rows} />
              <p className="jp-note">{W('The first column is the balance left at birth. The words over the years and over the Sun’s place are the patrika’s own: they all mean “year” and “the Sun”. The Sun’s sign is counted 0-11 from Mesh.', 'पहला स्तंभ जन्म के समय शेष दशा है। वर्ष और सूर्य की स्थिति के ऊपर के शब्द पत्रिका के अपने हैं: सबका अर्थ “वर्ष” और “सूर्य” है। सूर्य की राशि मेष से ०-११ गिनी गई है।')}</p>
              <p className="jp-note">{W('A patrika that counts the Dasha in solar years shows the same Sun place at every start. This page counts a year as 365.25 days, so the place moves by a few minutes over the decades.', 'जो पत्रिका दशा को सौर वर्षों में गिनती है, उसमें हर आरंभ पर सूर्य की स्थिति एक ही रहती है। यह पृष्ठ वर्ष को ३६५.२५ दिन का गिनता है, इसलिए दशकों में स्थिति कुछ कला खिसकती है।')}</p>
              {marksErr && <p className="jp-note">{W('The Vikram years and the Sun’s place could not be fetched just now.', 'विक्रम वर्ष और सूर्य की स्थिति अभी नहीं मिल सकी।')}</p>}
            </Page>
            {rows.map((r) => (
              <Page key={r.lord + r.start} sa={`${dn.grahaKey(r.lord)} महादशायामन्तर्दशाः`} sub={W(`The Antar-Dashas within ${namer.grahaKey(r.lord)}’s Maha-Dasha`, `${dn.grahaKey(r.lord)} महादशा में अंतर्दशाएँ`)} className="jp-antar">
                <DashaTable list={antarRows({ sub: r.sub }, V, birth)} />
              </Page>
            ))}
          </>
        )}

        {/* 8. the readings, as running text: only what this chart has (PatrikaText.jsx) */}
        <PatrikaText chart={chart} namer={namer} refs={refs} dated={dated && hasBirth} transit={transit} L={L} W={W} Page={Page} planets={planets} />

        <p className="jp-colophon">॥ शुभं भवतु ॥ · devashaa.com · {W('signs, not promises', 'संकेत, वचन नहीं')}</p>
      </div>
    </div>,
    document.body,
  )
}
