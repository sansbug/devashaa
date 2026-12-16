/**
 * The Dasha board (owner, 2026-12-14, from a mockup: "i want the one attached. with meaning of dashas. rt now it
 * doesnt show anywhere what that dasha brings current (and next ones)").
 *
 * For a Dasha of planets (Vimsottari, Ashtottari, Yogini …). Sign Dashas keep DashaTimeline.jsx.
 *   1. a snapshot (birth balance, age, the running chain, the deepest running period) and the running chain as three
 *      linked cards (Maha, Antar, Pratyantar) with the time left in each;
 *   2. WHAT THEY BRING: the running Maha and Antar and the next Antar and Maha, each with the houses its planet rules
 *      and sits in, said as areas of life, and how BPHS Vol II ch.47 vv.5-6 counts it (dashareading.js periodKit,
 *      the same lines as the simple view's Dasha reading);
 *   3. every Maha-Dasha as a card (years, dates, ages, the areas it brings), on a line with today marked;
 *   4. the Antar-Dashas of the chosen Maha and the Pratyantars of the chosen Antar as tables (status, areas), the
 *      next ten Pratyantars, what comes next, and the legend.
 * Clicking a Maha card or an Antar row opens it below. Ages run from the BIRTH instant, never from the notional
 * start of the first Maha-Dasha (see DashaTimeline.jsx, "ON AGE").
 */
import { useEffect, useMemo, useState } from 'react'
import { useLang } from './LangContext.jsx'
import Glyph from './DashaGlyphs.jsx'
import { makeNamer } from './naming.js'
import { periodKit } from './dashareading.js'
import { Layers, SubResults } from './DashaReading.jsx'
import { makeLayers } from './dashalayers.js'
import { API } from './config.js'

const DAY = 86400000
const YEAR = 365.2425 * DAY
const parse = (s) => new Date(String(s).replace(' ', 'T')).getTime()
const MON = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  hi: ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'],
}

export default function DashaBoard({ tree, chart, namer, nameOf, birthMs, legend, refs }) {
  const { lang } = useLang()
  const L = lang === 'hi' ? 'hi' : 'en'
  const W = (en, hi) => (L === 'hi' ? hi : en)
  const yd = tree.year_days || 365.25
  const now = Date.now()
  const name = (k) => (nameOf && nameOf(k)) || k
  const kit = useMemo(() => {
    try { return chart ? periodKit(chart, namer || makeNamer('common')) : null } catch { return null }
  }, [chart, namer && namer.style])  // eslint-disable-line react-hooks/exhaustive-deps
  const layers = useMemo(() => {
    try { return chart ? makeLayers(chart, namer || makeNamer('common'), makeNamer('devanagari')) : null } catch { return null }
  }, [chart, namer && namer.style])  // eslint-disable-line react-hooks/exhaustive-deps

  /* ── dates, spans and ages ── */
  const date = (s) => { const t = new Date(parse(s)); return `${t.getDate()} ${MON[L][t.getMonth()]} ${t.getFullYear()}` }
  const short = (s) => { const t = new Date(parse(s)); return `${t.getDate()} ${MON[L][t.getMonth()]}` }
  const span = (n) => {
    const d = Math.max(0, Math.round((parse(n.end) - parse(n.start)) / DAY))
    const y = Math.floor(d / yd), m = Math.floor((d - y * yd) / (yd / 12)), dd = Math.round(d - y * yd - m * (yd / 12))
    const parts = [y && W(`${y}y`, `${y} वर्ष`), m && W(`${m}m`, `${m} मास`), !y && dd && W(`${dd}d`, `${dd} दिन`)].filter(Boolean)
    return parts.join(' ') || W('0d', '0 दिन')
  }
  const years = (n) => Math.round((parse(n.end) - parse(n.start)) / DAY / yd)
  const left = (end) => {
    const d = Math.max(0, (parse(end) - now) / DAY)
    if (d < 45) return W(`${Math.ceil(d)} days`, `${Math.ceil(d)} दिन`)
    const y = Math.floor(d / 365.25), m = Math.floor((d - y * 365.25) / 30.44)
    return [y && W(`${y}y`, `${y} वर्ष`), m && W(`${m}m`, `${m} मास`)].filter(Boolean).join(' ')
  }
  const age = (t) => (birthMs ? Math.max(0, Math.floor((t - birthMs) / YEAR)) : null)
  const status = (n) => (parse(n.end) <= now ? 'done' : parse(n.start) <= now ? 'run' : 'next')
  const STATUS = { done: W('Completed', 'पूर्ण'), run: W('Running', 'चालू'), next: W('Upcoming', 'आगामी') }

  /* ── the running chain, and what the reader has opened ── */
  const mahas = tree.mahadashas || []
  const chain = []
  for (let list = mahas; list;) { const c = list.find((n) => n.is_current); if (!c) break; chain.push(c); list = c.sub }
  const [mi, setMi] = useState(() => Math.max(0, mahas.findIndex((m) => m.is_current)))
  const [ai, setAi] = useState(() => { const m = mahas.find((x) => x.is_current); return Math.max(0, (m && m.sub ? m.sub.findIndex((x) => x.is_current) : 0)) })
  useEffect(() => {
    const m = Math.max(0, mahas.findIndex((x) => x.is_current))
    setMi(m)
    setAi(Math.max(0, ((mahas[m] && mahas[m].sub) || []).findIndex((x) => x.is_current)))
  }, [tree])  // eslint-disable-line react-hooks/exhaustive-deps
  const maha = mahas[mi] || null
  const antars = (maha && maha.sub) || []
  const antar = antars[ai] || null
  const pratys = (antar && antar.sub) || []
  const pickMaha = (i) => { setMi(i); const s = mahas[i].sub || []; const c = s.findIndex((x) => x.is_current); setAi(c >= 0 ? c : 0); setSel({ level: 0, mi: i }) }

  // the period the reader is looking at: a Maha (0), an Antar (1) or a Pratyantar (2). Starts on the running Antar.
  const [sel, setSel] = useState(null)
  useEffect(() => { setSel(null) }, [tree])
  const cur = (() => {
    if (sel) {
      const m = mahas[sel.mi]; const a = m && sel.level >= 1 ? (m.sub || [])[sel.ai] : null; const p = a && sel.level === 2 ? (a.sub || [])[sel.pi] : null
      return { level: sel.level, maha: m, antar: a, praty: p, node: p || a || m }
    }
    const m = mahas.find((x) => x.is_current); const a = m && (m.sub || []).find((x) => x.is_current)
    return m ? { level: a ? 1 : 0, maha: m, antar: a || null, praty: null, node: a || m } : null
  })()
  const pickAntar = (i) => { setAi(i); setSel({ level: 1, mi, ai: i }) }
  const pickPraty = (i) => setSel({ level: 2, mi, ai, pi: i })
  const pickNode = (n) => {
    for (let x = 0; x < mahas.length; x++) {
      if (mahas[x] === n) return pickMaha(x)
      const j = (mahas[x].sub || []).indexOf(n)
      if (j >= 0) { setMi(x); setAi(j); return setSel({ level: 1, mi: x, ai: j }) }
    }
    return undefined
  }

  // the text's own result lists for the chosen Antar-Dasha (BPHS Vol II chs 52-60), as the Dasha reading fetches them
  const [cell, setCell] = useState(null)
  const pair = cur && cur.antar ? `${cur.maha.lord}-${cur.antar.lord}` : ''
  useEffect(() => {
    setCell(null)
    if (!pair || !chart || !chart.grahas) return undefined
    let dead = false
    const [maha, antar] = pair.split('-')
    const positions = Object.fromEntries(chart.grahas.map((x) => [x.key, { rasi: x.rasi, longitude: x.longitude }]))
    fetch(`${API}/api/antardasa/plain`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pairs: [{ maha, antar }], positions, lagna: chart.lagna_rasi, lang }),
    }).then((r) => (r.ok ? r.json() : null))
      .then((j) => { if (!dead && j && Array.isArray(j.cells)) setCell(j.cells[0] || null) })
      .catch(() => {})
    return () => { dead = true }
  }, [pair, lang])  // eslint-disable-line react-hooks/exhaustive-deps

  // the next ten Pratyantars from today, across Antar and Maha boundaries
  const upcoming = useMemo(() => {
    const out = []
    for (const m of mahas) for (const a of m.sub || []) for (const p of a.sub || []) {
      if (parse(p.end) > now && out.length < 10) out.push({ p, a, m })
    }
    return out
  }, [tree])  // eslint-disable-line react-hooks/exhaustive-deps
  const runMaha = chain[0], runAntar = chain[1]
  const runMi = mahas.indexOf(runMaha)
  const nextAntar = runMaha && runAntar ? ((runMaha.sub || [])[(runMaha.sub || []).indexOf(runAntar) + 1] || ((mahas[runMi + 1] || {}).sub || [])[0]) : null
  const nextAntarIn = runMaha && runAntar && (runMaha.sub || [])[(runMaha.sub || []).indexOf(runAntar) + 1] ? runMaha : mahas[runMi + 1]
  const nextMaha = runMi >= 0 ? mahas[runMi + 1] : null

  /* ── meaning ── */
  const areas = (k) => (kit ? kit.areas(k)[L] : '')
  const verdict = (k) => (kit ? kit.verdict(k) : null)
  const VWORD = { favourable: W('favourable', 'अनुकूल'), adverse: W('unfavourable', 'प्रतिकूल'), contested: W('mixed', 'मिली-जुली'), not_stated: W('neutral', 'तटस्थ') }
  const Verdict = ({ k }) => { const v = verdict(k); return v ? <span className={`db-v db-v-${v.state}`}>{VWORD[v.state]}</span> : null }

  const LEVEL = [W('Maha-Dasha', 'महादशा'), W('Antar-Dasha', 'अंतर्दशा'), W('Pratyantar-Dasha', 'प्रत्यंतर दशा')]
  const g = (k) => ({ '--g': `var(--gr-${k})` })
  const first = mahas[0], last = mahas[mahas.length - 1]
  const deepest = chain[chain.length - 1]

  /* ── the chosen period, read: what it brings, how the rule counts it, its layers, the text's lists ── */
  const Detail = () => {
    const n = cur.node, lvl = cur.level
    const st = status(n)
    const a0 = age(Math.max(parse(n.start), birthMs || 0)), a1 = age(parse(n.end))
    const within = lvl === 2 ? W(`in ${name(cur.antar.lord)}’s Antar-Dasha of ${name(cur.maha.lord)}’s Maha-Dasha`, `${name(cur.maha.lord)} की महादशा में ${name(cur.antar.lord)} की अंतर्दशा के भीतर`)
      : lvl === 1 ? W(`in ${name(cur.maha.lord)}’s Maha-Dasha`, `${name(cur.maha.lord)} की महादशा में`) : ''
    return (
      <section className="db-detail" style={g(n.lord)}>
        <span className="db-bring-l">{W('You selected', 'आपने चुना')} · {STATUS[st]}</span>
        <h4><Glyph lord={n.lord} size={20} /> {name(n.lord)} <small>{LEVEL[lvl]}{within ? ` ${within}` : ''}</small></h4>
        <p className="db-detail-when">{date(n.start)} – {date(n.end)} · {lvl === 0 ? `${years(n)} ${W('years', 'वर्ष')}` : span(n)}{a0 !== null ? ` · ${W('age', 'आयु')} ${a0 === a1 ? a0 : `${a0}–${a1}`}` : ''}</p>
        {kit && (
          <>
            <h5>{W('What it brings', 'यह क्या लाती है')}</h5>
            <p className="db-areas">{areas(n.lord)}</p>
            <p>{kit.brings(n.lord)[L]}</p>
            <h5>{W('How the classical rule counts it', 'शास्त्रीय नियम इसे कैसे गिनता है')}</h5>
            <p><Verdict k={n.lord} /> {verdict(n.lord)?.line[L]}</p>
            {lvl >= 1 && cur.maha.lord !== n.lord && (
              <p className="db-vline">{W(`It runs inside ${name(cur.maha.lord)}’s Maha-Dasha, which brings forward ${areas(cur.maha.lord)}.`, `यह ${name(cur.maha.lord)} की महादशा के भीतर चलती है, जो ${areas(cur.maha.lord)} को आगे लाती है।`)}</p>
            )}
          </>
        )}
        {layers && (
          <>
            <h5>{W('Layer by layer', 'परत-दर-परत')}</h5>
            <Layers Y={layers(n.lord)} L={L} />
          </>
        )}
        {lvl === 1 && cell && <SubResults cell={cell} L={L} refs={refs} />}
        {lvl === 2 && <p className="db-note">{W('The texts give no separate results for a Pratyantar here. It is read by its own planet, inside its Antar-Dasha.', 'यहाँ प्रत्यंतर दशा के अलग फल ग्रंथों से नहीं दिए गए। इसे इसके अपने ग्रह से, इसकी अंतर्दशा के भीतर पढ़ा जाता है।')}</p>}
        <p className="db-note">{W('Click any period card or table row to read it here.', 'यहाँ पढ़ने के लिए कोई भी दशा-कार्ड या पंक्ति चुनें।')}</p>
      </section>
    )
  }

  return (
    <div className="db">
      {/* 1. snapshot + the running chain */}
      <div className="db-top">
        <section className="db-snap">
          <div className="db-snap-art" aria-hidden="true" />
          <div className="db-snap-body">
            <h4>{W('Dasha snapshot', 'दशा सार')}</h4>
            <dl>
              {first && <><dt>{W('Birth balance', 'जन्म शेष')}</dt><dd>{name(first.lord)} · {span(birthMs ? { start: new Date(birthMs).toISOString(), end: first.end } : first)}</dd></>}
              {birthMs && <><dt>{W('Age today', 'आज की आयु')}</dt><dd>{age(now)} {W('years', 'वर्ष')}</dd></>}
              {chain.length > 0 && <><dt>{W('Current Dasha', 'चालू दशा')}</dt><dd>{chain.map((n) => name(n.lord)).join(' › ')}</dd></>}
              {deepest && <><dt>{W('This period', 'यह अवधि')}</dt><dd>{date(deepest.start)} – {date(deepest.end)}</dd></>}
            </dl>
          </div>
        </section>

        {chain.length > 0 && (
          <section className="db-run">
            <h4>{W('Current Dasha', 'चालू दशा')} <span>({W('running', 'चल रही')})</span></h4>
            <div className="db-run-row">
              <div className="db-chev">
                {chain.map((n, i) => (
                  <div key={i} className="db-chev-card" style={g(n.lord)}>
                    <b><Glyph lord={n.lord} size={18} /> {name(n.lord)}</b>
                    <span>{LEVEL[i] || ''}</span>
                    <span className="db-chev-len">{i === 0 ? `${years(n)} ${W('years', 'वर्ष')}` : span(n)}</span>
                    <small>{date(n.start)} – {date(n.end)}</small>
                  </div>
                ))}
              </div>
              <div className="db-left">
                <h5>{W('Time remaining', 'शेष समय')}</h5>
                {[...chain].reverse().map((n, i) => (
                  <p key={i}><span>{W('In', '')} {name(n.lord)} <small>({LEVEL[chain.length - 1 - i]})</small></span><b>{left(n.end)}</b></p>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>

      {/* 2. what the running and the next periods bring */}
      {kit && runMaha && (
        <section className="db-brings">
          <h4>{W('What these periods bring', 'ये दशाएँ क्या लाती हैं')}</h4>
          <div className="db-brings-row">
            {[
              [W('Maha-Dasha now', 'अभी की महादशा'), runMaha, true],
              runAntar && [W('Antar-Dasha now', 'अभी की अंतर्दशा'), runAntar, true],
              nextAntar && [W(`Next Antar-Dasha${nextAntarIn && nextAntarIn !== runMaha ? ` (in ${name(nextAntarIn.lord)}’s Maha-Dasha)` : ''}`, `अगली अंतर्दशा${nextAntarIn && nextAntarIn !== runMaha ? ` (${name(nextAntarIn.lord)} की महादशा में)` : ''}`), nextAntar, false],
              nextMaha && [W('Next Maha-Dasha', 'अगली महादशा'), nextMaha, false],
            ].filter(Boolean).map(([label, n, on], i) => (
              <article key={i} className={'db-bring' + (on ? ' on' : '')} style={g(n.lord)} onClick={() => pickNode(n)} role="button" tabIndex={0}>
                <header>
                  <span className="db-bring-l">{label}</span>
                  <b><Glyph lord={n.lord} size={18} /> {name(n.lord)}</b>
                  <small>{date(n.start)} – {date(n.end)}</small>
                </header>
                <p className="db-areas">{areas(n.lord)}</p>
                <p>{kit.brings(n.lord)[L]}</p>
                <p className="db-vline"><Verdict k={n.lord} /> {verdict(n.lord)?.line[L]}</p>
              </article>
            ))}
          </div>
          <p className="db-note">{W('A period brings forward the houses its planet rules and sits in. Its verdict is the classical rule, BPHS Vol II ch.47 vv.5-6.', 'दशा उन भावों को आगे लाती है जिनका उसका ग्रह स्वामी है और जिनमें वह बैठा है। अनुकूल या प्रतिकूल शास्त्र का नियम है, BPHS खंड २ अ.४७ श्लो.५-६।')}</p>
        </section>
      )}

      {/* 3. every Maha-Dasha */}
      <section className="db-mahas">
        <header className="db-sec-h">
          <h4>{W(`Maha-Dasha timeline (all ${mahas.length} periods)`, `महादशा क्रम (सभी ${mahas.length} दशाएँ)`)}</h4>
          {first && last && <small>{birthMs ? `${W('Birth', 'जन्म')}: ${date(new Date(birthMs).toISOString())} · ` : ''}{W('Cycle end', 'चक्र समाप्ति')}: {date(last.end)}</small>}
        </header>
        <div className="db-maha-row" style={{ '--n': mahas.length }}>
          {mahas.map((m, i) => {
            const st = status(m)
            const a0 = age(Math.max(parse(m.start), birthMs || 0)), a1 = age(parse(m.end))
            return (
              <button type="button" key={i} className={`db-maha db-s-${st}${i === mi ? ' sel' : ''}`} style={g(m.lord)} onClick={() => pickMaha(i)}>
                {st === 'run' && <span className="db-tag">{W('Current', 'चालू')}</span>}
                <Glyph lord={m.lord} size={20} />
                <b>{name(m.lord)}</b>
                <span className="db-yrs">{years(m)} {W('years', 'वर्ष')}</span>
                <small>{date(m.start)} –<br />{date(m.end)}</small>
                {a0 !== null && <span className="db-age">{W('Age', 'आयु')} {a0}–{a1}</span>}
                {kit && <span className="db-maha-areas">{areas(m.lord)}</span>}
                <span className="db-dot" />
              </button>
            )
          })}
        </div>
      </section>

      {/* 4. the chosen Maha's Antars, the chosen Antar's Pratyantars, what comes next */}
      <div className="db-bottom">
        <div className="db-tabs">
        {maha && antars.length > 0 && (
          <section className="db-tab">
            <h4>{W(`Antar-Dasha (within ${name(maha.lord)})`, `अंतर्दशा (${name(maha.lord)} में)`)} <small>{years(maha)} {W('years', 'वर्ष')} · {date(maha.start)} – {date(maha.end)}</small></h4>
            <table>
              <thead><tr><th>#</th><th>{W('Antar-Dasha', 'अंतर्दशा')}</th><th>{W('Length', 'अवधि')}</th><th>{W('Start', 'आरंभ')}</th><th>{W('End', 'अंत')}</th><th>{W('Brings', 'लाती है')}</th><th>{W('Status', 'स्थिति')}</th></tr></thead>
              <tbody>
                {antars.map((a, i) => (
                  <tr key={i} className={`db-s-${status(a)}${i === ai ? ' sel' : ''}`} onClick={() => pickAntar(i)} style={g(a.lord)}>
                    <td>{i + 1}</td>
                    <td><Glyph lord={a.lord} size={13} /> {name(a.lord)}</td>
                    <td>{span(a)}</td><td>{date(a.start)}</td><td>{date(a.end)}</td>
                    <td className="db-td-areas">{areas(a.lord)}</td>
                    <td className="db-st">{STATUS[status(a)]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
        {antar && pratys.length > 0 && (
          <section className="db-tab">
            <h4>{W(`Pratyantar-Dasha (within ${name(antar.lord)})`, `प्रत्यंतर दशा (${name(antar.lord)} में)`)} <small>{span(antar)} · {date(antar.start)} – {date(antar.end)}</small></h4>
            <table>
              <thead><tr><th>#</th><th>{W('Pratyantar', 'प्रत्यंतर')}</th><th>{W('Length', 'अवधि')}</th><th>{W('Start', 'आरंभ')}</th><th>{W('End', 'अंत')}</th><th>{W('Status', 'स्थिति')}</th></tr></thead>
              <tbody>
                {pratys.map((p, i) => (
                  <tr key={i} className={`db-s-${status(p)}${cur && cur.praty === p ? ' sel' : ''}`} style={g(p.lord)} onClick={() => pickPraty(i)}>
                    <td>{i + 1}</td>
                    <td><Glyph lord={p.lord} size={13} /> {name(p.lord)}</td>
                    <td>{span(p)}</td><td>{date(p.start)}</td><td>{date(p.end)}</td>
                    <td className="db-st">{STATUS[status(p)]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
        </div>
        {cur && Detail()}
      </div>
      <div className="db-side">
          {upcoming.length > 0 && (
            <section className="db-next10">
              <h4>{W('Pratyantar timeline (next 10)', 'प्रत्यंतर क्रम (अगली 10)')}</h4>
              <div className="db-chips">
                {upcoming.map(({ p }, i) => (
                  <div key={i} className={'db-chip' + (i === 0 ? ' now' : '')} style={g(p.lord)}>
                    <Glyph lord={p.lord} size={15} />
                    <b>{name(p.lord)}{i === 0 ? ` (${W('now', 'अभी')})` : ''}</b>
                    <span>{span(p)}</span>
                    <small>{i === 0 ? `${W('till', 'तक')} ${short(p.end)}` : `${short(p.start)} – ${short(p.end)}`}</small>
                  </div>
                ))}
              </div>
            </section>
          )}
          {(nextAntar || nextMaha) && (
            <section className="db-seq">
              <h4>{W('Next in sequence', 'आगे क्रम में')}</h4>
              {nextAntar && (
                <p style={g(nextAntar.lord)}><Glyph lord={nextAntar.lord} size={16} /> <b>{name(nextAntar.lord)} ({W('Antar-Dasha', 'अंतर्दशा')})</b><br /><small>{date(nextAntar.start)} – {date(nextAntar.end)} ({span(nextAntar)})</small></p>
              )}
              {nextMaha && (
                <p style={g(nextMaha.lord)}><Glyph lord={nextMaha.lord} size={16} /> <b>{name(nextMaha.lord)} ({W('Maha-Dasha', 'महादशा')})</b><br /><small>{date(nextMaha.start)} – {date(nextMaha.end)} ({years(nextMaha)} {W('years', 'वर्ष')})</small></p>
              )}
            </section>
          )}
          <section className="db-legend">
            <h4>{W('Dasha legend', 'दशा संकेत')}</h4>
            <div>
              {[...new Set(mahas.map((m) => m.lord))].map((k) => <span key={k} style={g(k)}><Glyph lord={k} size={14} /> {name(k)}</span>)}
            </div>
            {legend}
          </section>
      </div>
    </div>
  )
}
