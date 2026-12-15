/**
 * /match — Kundli Milan, method by method, never blended (owner, 2026-12-14: "do not invent a single overall
 * compatibility percentage … Those belong to different traditional methods").
 *
 *   1. The eight Kootas of Muhurta Chintamani ch.6 (api/ashtakoota.py): each Koota's classes, points, verse and
 *      page, where its number comes from (the verse, the translator's note or his table), the book's own faults,
 *      and every exception the text states, met or not. The 36-point total is the plain sum, never adjusted.
 *   2. Mangal dosh for each person (doshas.js, BPHS ch.80 vv.47-49), and what vv.48-49 say when both have it.
 *   3. The D1 and D9 side by side: the 7th house, its lord, Shukr, Guru, the D9 Lagn, with the registered passages
 *      on the 7th house. Facts and passages only. No score.
 *   7. The marriage Muhurta (MuhurtaSection.jsx, api/vivaha.py): days for a place, each test with its verse. No score.
 * A verse that speaks of a death or the loss of children is shown only when the reader asks.
 * Birth details go to /api/chart (as for any chart). /api/match receives the two Moon longitudes only.
 */
import { lazy, Suspense, useMemo, useState } from 'react'
import { useLang } from './LangContext.jsx'
import PlaceField from './PlaceField.jsx'
import { API } from './config.js'
import { listProfiles, profileLabel, saveProfile } from './profiles.js'
import { listMatches, saveMatch, deleteMatch } from './matches.js'
import { makeNamer } from './naming.js'
import { doshChecks } from './doshas.js'
import { SENSITIVE } from './findings.js'
import { CARE } from './walkthrough.js'

import KalatraSection from './KalatraSection.jsx'
import PoruthamSection from './PoruthamSection.jsx'
import CrossSection from './CrossSection.jsx'
import MuhurtaSection from './MuhurtaSection.jsx'
const MatchFinder = lazy(() => import('./MatchFinder.jsx'))

const SIGN_LORD = ['mars', 'venus', 'mercury', 'moon', 'sun', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'saturn', 'jupiter']
const ORD = (n) => `${n}${n % 10 === 1 && n % 100 !== 11 ? 'st' : n % 10 === 2 && n % 100 !== 12 ? 'nd' : n % 10 === 3 && n % 100 !== 13 ? 'rd' : 'th'}`
const DIG = {
  exalted: ['exalted', 'उच्च'], debilitated: ['in its fall', 'नीच'], own: ['in its own sign', 'स्वराशि'],
  moolatrikona: ['in its Mul-Trikon', 'मूलत्रिकोण'], friend: ['in a friend’s sign', 'मित्र राशि'],
  great_friend: ['in a great friend’s sign', 'अधिमित्र राशि'], enemy: ['in an enemy’s sign', 'शत्रु राशि'],
  great_enemy: ['in a great enemy’s sign', 'अधिशत्रु राशि'], neutral: ['in a neutral sign', 'सम राशि'],
}
const sensitiveText = (s) => SENSITIVE.en.test(String(s || '')) || SENSITIVE.hi.test(String(s || ''))
const pts = (n) => (n === 0.5 ? '½' : Number.isInteger(n) ? String(n) : `${Math.floor(n)}½`)

function Person({ who, label, value, onChange, profiles }) {
  const { lang } = useLang()
  const W = (en, hi) => (lang === 'hi' ? hi : en)
  const set = (k, v) => onChange({ ...value, [k]: v })
  return (
    <fieldset className="km-person">
      <legend>{label}</legend>
      <span className="km-person-sub">{who === 'bride' ? W('Date, time and place of birth.', 'जन्म की तिथि, समय और स्थान।') : W('Date, time and place of birth.', 'जन्म की तिथि, समय और स्थान।')}</span>
      {profiles.length > 0 && (
        <label className="km-pick">{W('A saved chart', 'सहेजी कुंडली')}
          <select value="" onChange={(e) => { const p = profiles.find((x) => x.id === e.target.value); if (p) onChange({ name: p.name || '', date: p.date, time: p.time, place: p.place }) }}>
            <option value="">{W('Choose…', 'चुनें…')}</option>
            {profiles.map((p) => <option key={p.id} value={p.id}>{profileLabel(p)}</option>)}
          </select>
        </label>
      )}
      <label>{W('Name (saves the match)', 'नाम (मिलान सहेजता है)')}<input type="text" value={value.name} onChange={(e) => set('name', e.target.value)} /></label>
      <div className="km-row">
        <label>{W('Date of birth', 'जन्म तिथि')}<input type="date" value={value.date} onChange={(e) => set('date', e.target.value)} /></label>
        <label>{W('Time of birth', 'जन्म समय')}<input type="time" value={value.time} onChange={(e) => set('time', e.target.value)} /></label>
      </div>
      <PlaceField id={`place-${who}`} place={value.place} onPick={(p) => set('place', p)} />
    </fieldset>
  )
}

const EMPTY = { name: '', date: '', time: '', place: null }

export default function MatchPage({ onBack, refs, setLang, acct, header }) {
  const { lang } = useLang()
  const L = lang === 'hi' ? 'hi' : 'en'
  const W = (en, hi) => (L === 'hi' ? hi : en)
  const N = useMemo(() => makeNamer(L === 'hi' ? 'devanagari' : 'common'), [L])
  const [profiles, setProfiles] = useState(() => listProfiles())
  const [saved, setSaved] = useState(() => listMatches())
  const [savedNote, setSavedNote] = useState(false)
  const [bride, setBride] = useState(EMPTY)
  const [groom, setGroom] = useState(EMPTY)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [res, setRes] = useState(null)
  const [asked, setAsked] = useState({})
  const [finder, setFinder] = useState(false)

  const ready = (p) => p.date && p.time && p.place
  const cast = async (p) => {
    const r = await fetch(`${API}/api/chart`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: p.name, date: p.date, time: p.time, lang,
        latitude: p.place.latitude, longitude: p.place.longitude, timezone: p.place.timezone }),
    })
    const j = await r.json()
    if (!r.ok) throw new Error(j.error || 'chart')
    return j
  }
  const run = async (b = bride, g = groom) => {
    setErr(''); setBusy(true); setRes(null); setSavedNote(false)
    try {
      const [cb, cg] = await Promise.all([cast(b), cast(g)])
      const moon = (c) => (c.grahas || []).find((g) => g.key === 'moon').longitude
      const r = await fetch(`${API}/api/match`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bride_moon: moon(cb), groom_moon: moon(cg) }),
      })
      const m = await r.json()
      if (!r.ok) throw new Error(m.error || 'match')
      setRes({ m, cb, cg })
      // Autosave (owner, 2026-12-15): a named person joins the saved charts, and the pair joins the saved
      // matches. This browser only: nothing is sent. matches.js and /privacy describe it.
      const named = [b, g].filter((x) => (x.name || '').trim())
      if (named.length) {
        named.forEach((x) => saveProfile(x))
        setProfiles(listProfiles())
        setSaved(saveMatch({ bride: b, groom: g, total: m.total, max: m.max }))
        setSavedNote(true)
      }
    } catch {
      setErr(W('The charts could not be made. Check both forms and try again.', 'कुंडलियाँ नहीं बन सकीं। दोनों फ़ॉर्म जाँचकर फिर कोशिश करें।'))
    } finally {
      setBusy(false)
    }
  }

  const who = (k) => (k === 'bride' ? (bride.name || W('Bride', 'वधू')) : (groom.name || W('Groom', 'वर')))
  const cite = (s) => (refs ? <small className="km-cite">{s}</small> : null)
  const Held = ({ id, children, text }) => (asked[id]
    ? <blockquote className="km-held-open">{text}</blockquote>
    : <p className="fd-held">{children} <button type="button" className="sv-link" onClick={() => setAsked((a) => ({ ...a, [id]: true }))}>{W('Show what it says', 'दिखाएँ कि यह क्या कहता है')}</button></p>)

  return (
    <div className="page km">
      {header || (
        <p className="km-top"><a href="/" onClick={(e) => { e.preventDefault(); onBack() }}>{W('← back to the chart', '← कुंडली पर वापस')}</a>
          {setLang && (
            <span className="km-lang" role="group" aria-label="Language">
              <button type="button" aria-pressed={L === 'en'} onClick={() => setLang('en')}>English</button>
              <button type="button" aria-pressed={L === 'hi'} onClick={() => setLang('hi')}>हिंदी</button>
            </span>
          )}
        </p>
      )}
      <h2>{W('Kundli Milan: matching two charts', 'कुंडली मिलान: दो कुंडलियों का मिलान')}</h2>
      <p className="km-lede">{W('Each traditional method is shown on its own, with its source. They are not added into one score or percentage. No text gives a way to weigh one against another.',
        'हर पारंपरिक विधि अलग दिखाई गई है, अपने स्रोत के साथ। इन्हें जोड़कर एक अंक या प्रतिशत नहीं बनाया गया। कोई ग्रंथ एक विधि को दूसरी के सामने तौलने का तरीका नहीं देता।')}</p>
      <p className="km-caution">{W('These are cultural and interpretive systems. They are not scientifically tested predictors of how a relationship will go.',
        'ये सांस्कृतिक और व्याख्या पर टिकी पद्धतियाँ हैं। ये वैज्ञानिक रूप से परखे गए अनुमान नहीं हैं कि कोई रिश्ता कैसा चलेगा।')}</p>

      <div className="kf-door">
        <button type="button" className="km-go" onClick={() => setFinder(true)}>{W('Find my best matches', 'मेरे सबसे अच्छे मिलान खोजें')}</button>
        <span className="km-go-sub">{W('Top match or top 3 among the kundlis people have listed for matching. Listing is your choice.', 'मिलान के लिए रखी गई कुंडलियों में सबसे अच्छा या शीर्ष 3। सूची में रखना आपकी इच्छा है।')}</span>
      </div>
      {finder && <Suspense fallback={null}><MatchFinder acct={acct} L={L} onClose={() => setFinder(false)} /></Suspense>}

      {saved.length > 0 && (
        <details className="km-saved" open={!res}>
          <summary>{W(`Saved matches (${saved.length})`, `सहेजे मिलान (${saved.length})`)}</summary>
          <ul>
            {saved.map((s) => (
              <li key={s.id}>
                <button type="button" className="sv-link" disabled={busy} onClick={() => { setBride({ ...EMPTY, ...s.bride }); setGroom({ ...EMPTY, ...s.groom }); run(s.bride, s.groom) }}>
                  {(s.bride.name || W('Bride', 'वधू'))} + {(s.groom.name || W('Groom', 'वर'))}
                </button>
                {s.total != null && <span className="km-saved-pts">{String(s.total).replace('.5', '½')} / {s.max || 36}</span>}
                <button type="button" className="km-saved-x" aria-label={W('Delete this saved match', 'यह सहेजा मिलान हटाएँ')} onClick={() => setSaved(deleteMatch(s.id))}>×</button>
              </li>
            ))}
          </ul>
          <p className="km-small">{W('Saved in this browser only. Opening one runs the match again.', 'केवल इस ब्राउज़र में सहेजे गए हैं। खोलने पर मिलान फिर से चलता है।')}</p>
        </details>
      )}

      <div className="km-forms">
        <Person who="bride" label={W('The bride’s chart', 'वधू की कुंडली')} value={bride} onChange={setBride} profiles={profiles} />
        <Person who="groom" label={W('The groom’s chart', 'वर की कुंडली')} value={groom} onChange={setGroom} profiles={profiles} />
      </div>
      <p className="km-note">{W('The text writes its method for a bride and a groom. Several Kootas are counted from the bride’s side, so the two roles are not interchangeable.',
        'ग्रंथ अपनी विधि वधू और वर के लिए लिखता है। कई कूट वधू की ओर से गिने जाते हैं, इसलिए दोनों भूमिकाएँ आपस में बदली नहीं जा सकतीं।')}</p>
      <div className="km-go-wrap">
        <button type="button" className="km-go" disabled={busy || !ready(bride) || !ready(groom)} onClick={() => run()}>
          {busy ? W('Making both charts…', 'दोनों कुंडलियाँ बन रही हैं…') : W('Match the two charts', 'दोनों कुंडलियाँ मिलाएँ')}
        </button>
        <span className="km-go-sub">{W('Birth details make the two charts. Only the two Moon positions are sent to count the Kootas.',
          'जन्म विवरण से दोनों कुंडलियाँ बनती हैं। कूट गिनने के लिए केवल दोनों चंद्र स्थितियाँ भेजी जाती हैं।')}</span>
      </div>
      {err && <p className="error">{err}</p>}

      {savedNote && <p className="km-saved-note" role="status">{W('Saved in this browser. The named charts are in the saved charts, and this pair is in the saved matches.', 'इस ब्राउज़र में सहेजा गया। नाम वाली कुंडलियाँ सहेजी कुंडलियों में हैं, और यह जोड़ी सहेजे मिलानों में है।')}</p>}
      {res && <Results res={res} L={L} W={W} N={N} who={who} cite={cite} Held={Held} />}
    </div>
  )
}

function Results({ res, L, W, N, who, cite, Held }) {
  const { m, cb, cg } = res
  const K = m.kootas
  const sideName = (k, side) => {
    const p = side === 'bride' ? m.bride : m.groom
    if (k.key === 'tara') return N.nakshatra({ name: p.nakshatra_name })
    if (k.key === 'bhakoot') return N.rasi(p.sign)
    const x = k[side]
    if (!x) return ''
    if (k.key === 'maitri') return N.grahaKey(x.lord)
    return x[L] || x.en
  }
  const P = (k) => (k === 'bride' ? m.bride : m.groom)
  const moonLine = (k) => {
    const p = P(k)
    return W(`Moon in ${N.rasi(p.sign)}, ${p.nakshatra_name} Pada ${p.pada}`, `चंद्र ${N.rasi(p.sign)} में, ${N.nakshatra({ name: p.nakshatra_name })} चरण ${p.pada}`)
  }
  const defects = K.filter((k) => k.defect)
  const BAND = { not_suitable: W('not suitable', 'उचित नहीं'), middling: W('middling', 'मध्यम'), excellent: W('excellent', 'उत्तम'), most_excellent: W('most excellent', 'अति उत्तम') }
  const STATUS = { met: W('Met', 'पूरी'), not_met: W('Not met', 'पूरी नहीं'), undetermined: W('Not determined', 'तय नहीं') }

  return (
    <div className="km-results">
      {/* 1. Ashtakoota */}
      <section className="km-sec">
        <h3>{W('1. The eight Kootas (36 Guna)', '1. अष्टकूट (36 गुण)')} <small>{W('Muhurta Chintamani, chapter 6', 'मुहूर्त चिंतामणि, अध्याय 6')}</small></h3>
        <p className="km-moons"><b>{who('bride')}</b>: {moonLine('bride')} · <b>{who('groom')}</b>: {moonLine('groom')}</p>
        <p>{m.verses['21'].gist[L]} {m.points_note[L]} {cite(`${m.verses['21'].citation}, p.${m.verses['21'].page} · ${W('translator’s note', 'अनुवादक की टिप्पणी')} p.${m.points_note.page}`)}</p>
        <table className="km-table">
          <thead><tr>
            <th>{W('Koota', 'कूट')}</th><th>{who('bride')}</th><th>{who('groom')}</th><th>{W('Points', 'गुण')}</th><th>{W('What the verse says, and where the number comes from', 'श्लोक क्या कहता है, और अंक कहाँ से है')}</th>
          </tr></thead>
          <tbody>
            {K.map((k) => {
              const held = k.verses.filter((v) => v.sensitive)
              const open = k.verses.filter((v) => !v.sensitive)
              return (
                <tr key={k.key} className={k.defect ? 'km-def' : ''}>
                  <th>{k.name[L]}</th>
                  <td data-l={who('bride')}>{sideName(k, 'bride')}</td>
                  <td data-l={who('groom')}>{sideName(k, 'groom')}</td>
                  <td data-l={W('Points', 'गुण')} className="km-pts"><b>{pts(k.points)}</b> / {k.max}</td>
                  <td>
                    {open.map((v) => <p key={v.verse}>{v.gist[L]} {cite(`${v.citation}, p.${v.page} (${W('Sanskrit ed.', 'संस्कृत संस्करण')} p.${v.sanskrit.page})`)}</p>)}
                    {held.map((v) => (
                      <Held key={v.verse} id={`v${v.verse}`} text={v.gist[L]}>
                        {W(`Verse ${v.verse} names a death or a loss for some pairs, so it is not shown unasked.`, `श्लोक ${v.verse} कुछ जोड़ियों के लिए मृत्यु या हानि बताता है, इसलिए बिना पूछे नहीं दिखाया गया।`)}
                      </Held>
                    ))}
                    {k.key === 'tara' && <p className="km-small">{k.counts.map((c) => W(`Counted from the ${c.from}: ${c.count}, remainder ${c.remainder}, ${c.auspicious ? 'auspicious' : 'inauspicious'}.`, `${c.from === 'bride' ? 'वधू' : 'वर'} से गिनती: ${c.count}, शेष ${c.remainder}, ${c.auspicious ? 'शुभ' : 'अशुभ'}।`)).join(' ')}</p>}
                    {k.key === 'bhakoot' && <p className="km-small">{W(`The Moon signs are ${k.pair[0]} and ${k.pair[1]} from each other.`, `चंद्र राशियाँ आपस में ${k.pair[0]} और ${k.pair[1]} हैं।`)}</p>}
                    <p className="km-src">{W(k.source.kind === 'speculum' ? 'Points from the translator’s table.' : 'Points from the translator’s note.', k.source.kind === 'speculum' ? 'गुण अनुवादक की सारणी से।' : 'गुण अनुवादक की टिप्पणी से।')} {k.note[L]} {cite(`p.${k.source.page}`)}</p>
                    {k.flags.map((f, i) => <p key={i} className="km-flag">⚠ {f[L]} {cite(f.page ? `p.${f.page}` : '')}</p>)}
                  </td>
                </tr>
              )
            })}
          </tbody>
          <tfoot><tr>
            <th colSpan={3}>{W('Total, the plain sum of the eight', 'कुल, आठों का सीधा जोड़')}</th>
            <td className="km-pts"><b>{pts(m.total)}</b> / 36</td>
            <td>{W(`By the translator’s quotation of Jyotirnibandha, this is ${BAND[m.band.key]}.`, `ज्योतिर्निबंध के अनुवादक के उद्धरण से यह ${BAND[m.band.key]} है।`)} {m.band.note[L]} {cite(`p.${m.band.page}`)}</td>
          </tr></tfoot>
        </table>

        <h4>{W('Defects, and the exceptions the text states', 'दोष, और ग्रंथ के बताए अपवाद')}</h4>
        {defects.length === 0 && <p>{W('No Koota scores in a way the text calls a defect.', 'कोई कूट ऐसा नहीं जिसे ग्रंथ दोष कहता हो।')}</p>}
        {defects.length > 0 && (
          <>
            <p>{W(`Defects here: ${defects.map((k) => k.name.en).join(', ')}. The total above is not changed by any exception. Each one is listed with its condition.`, `यहाँ दोष: ${defects.map((k) => k.name.hi).join(', ')}। ऊपर का जोड़ किसी अपवाद से नहीं बदला गया। हर अपवाद अपनी शर्त के साथ दिया है।`)}</p>
            <ul className="km-ex">
              {m.exceptions.map((e) => (
                <li key={e.key} className={`km-ex-${e.status}`}>
                  <span className="km-chip">{STATUS[e.status]}</span>
                  <b>{K.find((k) => k.key === e.applies_to).name[L]}:</b> {e.condition[L]} <i>{e.why[L]}</i>
                  {' '}<small className="km-kind">{e.kind === 'note' ? W('(translator’s note)', '(अनुवादक की टिप्पणी)') : ''}</small> {cite(`${e.citation}, p.${e.page}`)}
                </li>
              ))}
            </ul>
            {['32', '33', '37'].map((v) => <p key={v} className="km-small">{m.verses[v].gist[L]} {cite(`${m.verses[v].citation}, p.${m.verses[v].page}`)}</p>)}
          </>
        )}
        <p className="km-note">{m.readings[L]} {m.silent[L]}</p>
      </section>

      {/* 2. Mangal dosh */}
      <MangalBoth cb={cb} cg={cg} L={L} W={W} who={who} cite={cite} Held={Held} />

      {/* 3. D1 and D9 */}
      <section className="km-sec">
        <h3>{W('3. The D1 and D9 side by side', '3. D1 और D9 आमने-सामने')}</h3>
        <p className="km-note">{W('Facts from each chart and the registered passages on the 7th house. Nothing here is scored or added to the Kootas.', 'हर कुंडली के तथ्य और सातवें भाव पर दर्ज पाठ। यहाँ कुछ भी अंकित नहीं, न कूटों में जोड़ा गया।')}</p>
        <div className="km-two">
          <ChartSide c={cb} name={who('bride')} L={L} W={W} N={N} cite={cite} Held={Held} id="b" />
          <ChartSide c={cg} name={who('groom')} L={L} W={W} N={N} cite={cite} Held={Held} id="g" />
        </div>
      </section>

      {/* 4. Phaladeepika and Jataka Parijata on the 7th house */}
      <KalatraSection cb={cb} cg={cg} L={L} W={W} N={N} who={who} cite={cite} Held={Held} />

      {/* 5. The ten Poruthams (Kalaprakasika ch.13): a status each, no points, never added to the Kootas */}
      <PoruthamSection p={m.porutham} L={L} W={W} N={N} who={who} cite={cite} Held={Held} />

      {/* 6. What each chart brings to the other: OUR reading, labelled. No text gives a cross-chart rule. */}
      <CrossSection cb={cb} cg={cg} L={L} N={N} who={who} cite={cite} />

      {/* 7. The marriage Muhurta (Muhurta Chintamani ch.6): a separate question. Days and hours, each test cited, no score. */}
      <MuhurtaSection cb={cb} cg={cg} L={L} W={W} N={N} who={who} cite={cite} />
    </div>
  )
}

function MangalBoth({ cb, cg, L, W, who, cite, Held }) {
  const md = (c) => doshChecks(c, null).find((d) => d.id === 'mangal')
  const b = md(cb), g = md(cg)
  if (!b || !g) return null
  const word = (s) => (s === 'met' ? W('present', 'है') : s === 'cancelled' ? W('the placement is there, but a benefic joins or aspects Mangal', 'स्थिति है, पर कोई शुभ ग्रह मंगल के साथ है या उसे देखता है') : W('not present', 'नहीं है'))
  const both = b.status === 'met' && g.status === 'met'
  return (
    <section className="km-sec">
      <h3>{W('2. Mangal dosh, for each person', '2. मंगल दोष, हर व्यक्ति का')} <small>{W('BPHS chapter 80', 'बृहत् पाराशर होरा शास्त्र, अध्याय 80')}</small></h3>
      <p>{b.rule[L]} {cite(b.cite)}</p>
      <div className="km-two">
        {[['bride', b], ['groom', g]].map(([k, d]) => (
          <div key={k} className={`km-card km-md-${d.status}`}>
            <b>{who(k)}: {word(d.status)}</b>
            {(d.lines?.[L] || []).map((s, i) => <p key={i}>{L === 'hi' ? s.replace(/आपके /g, '').replace(/आपकी /g, '') : s.replace(/\byour\b/g, 'the')}</p>)}
          </div>
        ))}
      </div>
      {both && <p className="km-hl">{W('Both charts have it. BPHS vv.48 and 49 say it then has no effect.', 'दोनों कुंडलियों में यह है। बृहत् पाराशर होरा शास्त्र के श्लोक 48 और 49 कहते हैं कि तब इसका प्रभाव नहीं रहता।')}</p>}
      <p className="km-small">{b.note[L]}</p>
      <Held id="mangal" text={b.sensitive[L]}>{W('The verses tie this placement to the loss of a spouse, so they are not shown unasked.', 'श्लोक इस स्थिति को जीवनसाथी के खोने से जोड़ते हैं, इसलिए बिना पूछे नहीं दिखाए गए।')}</Held>
    </section>
  )
}

function ChartSide({ c, name, L, W, N, cite, Held, id }) {
  const g = Object.fromEntries((c.grahas || []).map((x) => [x.key, x]))
  const h7 = (c.analysis?.planet_matrix?.houses || []).find((x) => x.house === 7) || {}
  const lag = c.lagna_rasi
  const s7 = (lag + 6) % 12
  const lord7 = SIGN_LORD[s7]
  const d9lag = c.lagna_vargas?.D9
  const d9s7 = d9lag == null ? null : (d9lag + 6) % 12
  const dig = (k) => { const s = g[k]?.dignity?.state; return s && DIG[s] ? DIG[s][L === 'hi' ? 1 : 0] : '' }
  const place = (k) => W(`${N.grahaKey(k)} is in the ${ORD(g[k].bhava)} house, in ${N.rasi(g[k].rasi)}${dig(k) ? `, ${dig(k)}` : ''}.`,
    `${N.grahaKey(k)} ${g[k].bhava}वें भाव में, ${N.rasi(g[k].rasi)} में${dig(k) ? `, ${dig(k)}` : ''}।`)
  const d9 = (k) => g[k]?.vargas?.D9
  const varg = (k) => g[k]?.vargas && g[k].vargas.D1 === g[k].vargas.D9
  const names = (ks) => ks.map((k) => N.grahaKey(k)).join(', ')

  const b7 = (c.analysis?.bhava_phala?.bhavas || []).find((x) => x.house === 7)
  const rule = b7?.lord_rule?.effect
  const readings = [
    ...(rule ? [{ text: rule, cite: b7.lord_rule.citation, key: 'ch24',
      sensitive: CARE.en.test(rule) || CARE.hi.test(rule) || sensitiveText(rule) }] : []),
    ...((c.analysis?.classical?.house_readings || []).filter((r) => r.house === 7)
      .flatMap((r) => (r.sources || []).map((s) => ({ text: s.gist, cite: s.citation, sensitive: !!s.sensitive || sensitiveText(s.gist), key: `${r.graha}-${s.citation}` })))),
    ...((c.analysis?.bhava_effects?.matches || []).filter((x) => x.house === 7)
      .map((x) => ({ text: x.text, cite: x.citation, sensitive: !!x.sensitive || sensitiveText(x.text), key: x.citation }))),
  ]
  const open = readings.filter((r) => !r.sensitive)
  const held = readings.filter((r) => r.sensitive)

  return (
    <div className="km-card">
      <h4>{name}</h4>
      <h5>{W('D1, the birth chart', 'D1, जन्म कुंडली')}</h5>
      <ul>
        <li>{W(`Lagn: ${N.rasi(lag)}. The 7th house is ${N.rasi(s7)}.`, `लग्न: ${N.rasi(lag)}। सातवाँ भाव ${N.rasi(s7)} है।`)}</li>
        <li>{W(`Its lord: ${place(lord7)}`, `उसका स्वामी: ${place(lord7)}`)}</li>
        <li>{(h7.occupants || []).length ? W(`In the 7th house: ${names(h7.occupants)}.`, `सातवें भाव में: ${names(h7.occupants)}।`) : W('No planet is in the 7th house.', 'सातवें भाव में कोई ग्रह नहीं।')}</li>
        <li>{(h7.full_aspects || []).length ? W(`Full aspect on the 7th house: ${names(h7.full_aspects)}.`, `सातवें भाव पर पूर्ण दृष्टि: ${names(h7.full_aspects)}।`) : W('No planet casts a full aspect on the 7th house.', 'सातवें भाव पर किसी ग्रह की पूर्ण दृष्टि नहीं।')} {cite('BPHS ch.26 vv.2-5')}</li>
        <li>{W(`Shukr: ${place('venus')}`, `शुक्र: ${place('venus')}`)}</li>
        <li>{W(`Guru: ${place('jupiter')}`, `गुरु: ${place('jupiter')}`)}</li>
      </ul>
      <h5>{W('D9, the Navamsha', 'D9, नवांश')}</h5>
      <ul>
        {d9lag != null && <li>{W(`D9 Lagn: ${N.rasi(d9lag)}. Its 7th house is ${N.rasi(d9s7)}, ruled by ${N.grahaKey(SIGN_LORD[d9s7])}.`, `D9 लग्न: ${N.rasi(d9lag)}। उसका सातवाँ भाव ${N.rasi(d9s7)} है, स्वामी ${N.grahaKey(SIGN_LORD[d9s7])}।`)}</li>}
        {['venus', lord7, 'jupiter'].filter((k, i, a) => a.indexOf(k) === i).map((k) => d9(k) != null && (
          <li key={k}>{W(`${N.grahaKey(k)} in the D9: ${N.rasi(d9(k))}${varg(k) ? ', the same sign as in the D1 (Vargottam)' : ''}.`, `D9 में ${N.grahaKey(k)}: ${N.rasi(d9(k))}${varg(k) ? ', D1 वाली ही राशि (वर्गोत्तम)' : ''}।`)}</li>
        ))}
      </ul>
      <h5>{W('What the texts say about this 7th house', 'इस सातवें भाव पर ग्रंथ क्या कहते हैं')}</h5>
      {open.length === 0 && held.length === 0 && <p className="km-small">{W('No registered passage matches this chart’s 7th house.', 'इस कुंडली के सातवें भाव से कोई दर्ज पाठ मेल नहीं खाता।')}</p>}
      {open.map((r) => <blockquote key={r.key} className="km-q">{r.text} {cite(r.cite)}</blockquote>)}
      {held.length > 0 && (
        <Held id={`held-${id}`} text={held.map((r) => `${r.text}${r.cite ? ` (${r.cite})` : ''}`).join(' ')}>
          {W(`${held.length} passage${held.length > 1 ? 's speak' : ' speaks'} of a death, a loss or a partner’s character, so ${held.length > 1 ? 'they are' : 'it is'} not shown unasked.`,
            `${held.length} पाठ मृत्यु, हानि या साथी के चरित्र की बात करते हैं, इसलिए बिना पूछे नहीं दिखाए गए।`)}
        </Held>
      )}
    </div>
  )
}
