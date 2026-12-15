// Kundli Milan, section 7: the marriage Muhurta of Muhurta Chintamani ch.6 (api/vivaha.py, POST /api/match/muhurta).
// A list of days for a place, then one day in full with its rising signs. Every check names its verse.
// NO score, no ranking, no "best" day: a stretch is listed when the season verses and 6.55 accept it, a named fault
// verse met on it is shown beside it, and a rising sign is ok / lifted / avoid with the fault and the removal verse
// both shown. Results that speak of a death or a loss are not carried by the engine at all.
// Sent: the wedding place, the dates, and for each person the Moon's longitude and the Lagn sign. No birth details.
import { useState } from 'react'
import PlaceField from './PlaceField.jsx'
import { API } from './config.js'

const WD = [['Sun', 'रवि'], ['Mon', 'सोम'], ['Tue', 'मंगल'], ['Wed', 'बुध'], ['Thu', 'गुरु'], ['Fri', 'शुक्र'], ['Sat', 'शनि']]
const today = () => new Date(Date.now() + 864e5).toISOString().slice(0, 10)

export default function MuhurtaSection({ cb, cg, L, W, N, who, cite, defaultPlace }) {
  const [place, setPlace] = useState(defaultPlace || null)
  const [from, setFrom] = useState(today)
  const [days, setDays] = useState(90)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [list, setList] = useState(null)
  const [day, setDay] = useState(null)
  const [dayBusy, setDayBusy] = useState('')
  const [all, setAll] = useState(false)

  const person = (c) => ({ moon: (c.grahas || []).find((g) => g.key === 'moon')?.longitude, lagna_sign: c.lagna_rasi })
  const body = (extra) => ({
    latitude: place.latitude, longitude: place.longitude, timezone: place.timezone,
    bride: person(cb), groom: person(cg), ...extra,
  })
  const post = async (extra) => {
    const r = await fetch(`${API}/api/match/muhurta`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body(extra)),
    })
    const j = await r.json()
    if (!r.ok || !j.muhurta) throw new Error(j.error || 'muhurta')
    return j.muhurta
  }
  const find = async () => {
    setErr(''); setBusy(true); setDay(null)
    try { setList(await post({ from, days })) } catch { setErr(W('The days could not be worked out. Check the place and the date.', 'दिन नहीं निकाले जा सके। स्थान और तारीख जाँचें।')) } finally { setBusy(false) }
  }
  const open = async (date) => {
    if (day?.date === date) { setDay(null); return }
    setDayBusy(date)
    try { setDay(await post({ date })) } catch { setErr(W('That day could not be opened.', 'वह दिन नहीं खोला जा सका।')) } finally { setDayBusy('') }
  }

  const names = list?.nakshatras || day?.nakshatras || []
  const fill = (t) => String(t || '')
    .replace(/\{n:(\d+)\}/g, (_, i) => N.nakshatra({ name: names[Number(i)] }))
    .replace(/\{s:(\d+)\}/g, (_, i) => N.rasi(Number(i)))
    .replace(/\{g:([a-z]+)\}/g, (_, k) => N.grahaKey(k))
    .replace(/\bthe bride\b/g, who('bride')).replace(/\bthe groom\b/g, who('groom'))
    .replace(/वधू/g, who('bride')).replace(/वर की/g, `${who('groom')} की`).replace(/वर के/g, `${who('groom')} के`)
  const t = (c) => fill(c[L] || c.en)
  const src = (list || day)?.verses || {}
  const cites = (keys) => cite((keys || []).map((k) => `${src[k]?.citation || k}, p.${src[k]?.page}`).join(' · '))
  const leg = (k) => { const x = (list || day)?.legend?.[k]; return x ? x[L] : k }
  const hm = (iso) => iso.slice(11)
  const dm = (iso) => { const d = new Date(`${iso.slice(0, 10)}T12:00:00`); return d.toLocaleDateString(L === 'hi' ? 'hi-IN' : 'en-GB', { day: 'numeric', month: 'short' }) }
  const span = (w, base) => `${w.start.slice(0, 10) !== base ? `${dm(w.start)} ` : ''}${hm(w.start)} ${W('to', 'से')} ${w.end.slice(0, 10) !== base ? `${dm(w.end)} ` : ''}${hm(w.end)}`
  const STATUS = {
    clear: W('Listed', 'सूची में'), faults: W('Listed, with a fault', 'सूची में, दोष सहित'), depends: W('Depends on region', 'प्रदेश पर निर्भर'), avoid: W('Rejected', 'वर्जित'),
    ok: W('Passes', 'ठीक'), fault: W('Fault', 'दोष'), regional: W('Regional', 'प्रादेशिक'), note: W('Note', 'टिप्पणी'), middle: W('Middle row', 'बीच की पंक्ति'),
    met: W('Met', 'पूरी'), not_met: W('Not met', 'पूरी नहीं'), not_determined: W('Not determined', 'तय नहीं'), lifted: W('Fault, lifted', 'दोष, निवारण सहित'),
  }
  const PERS = { guru: W('Guru', 'गुरु'), sun: W('Sun', 'सूर्य'), moon_bride: W('Moon', 'चंद्र'), moon_groom: W('Moon', 'चंद्र') }
  const PSTAT = { ok: W('Favourable', 'शुभ'), middle: STATUS.middle, avoid: W('Unfavourable', 'अशुभ') }
  const Check = ({ c, personal }) => (
    <li className={`mh-c mh-${c.status}`}><span className="km-chip">{personal ? PSTAT[c.status] : STATUS[c.status]}</span>{t(c)} {cites(c.cite)}</li>
  )
  const shown = list ? (all ? list.rows : list.rows.filter((r) => r.status !== 'avoid')) : []

  return (
    <section className="km-sec mh">
      <h3>{W('7. Days for the wedding (Muhurta)', '7. विवाह के दिन (मुहूर्त)')} <small>{W('Muhurta Chintamani, chapter 6', 'मुहूर्त चिंतामणि, अध्याय 6')}</small></h3>
      <p className="km-note">{W('Each day is tested against the verses on the time of marriage. Every test names its verse. There is no score and no best day. The family and the priest choose.',
        'हर दिन विवाह के समय वाले श्लोकों से जाँचा जाता है। हर जाँच अपना श्लोक बताती है। कोई अंक नहीं है और कोई सबसे अच्छा दिन नहीं। चुनाव परिवार और पुरोहित का है।')}
        {' '}{W('The wording is ours, after Girish Chand Sharma’s English translation.', 'शब्द हमारे हैं, गिरीश चंद शर्मा के अंग्रेज़ी अनुवाद के आधार पर।')}</p>
      <div className="mh-form">
        <div className="mh-place"><label className="mh-lab" htmlFor="place-muhurta">{W('Place of the wedding', 'विवाह का स्थान')}</label><PlaceField id="place-muhurta" place={place} onPick={setPlace} /></div>
        <label>{W('From', 'इस तारीख से')}<input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
        <label>{W('For', 'अवधि')}
          <select value={days} onChange={(e) => setDays(Number(e.target.value))}>
            <option value={30}>{W('30 days', '30 दिन')}</option><option value={90}>{W('90 days', '90 दिन')}</option><option value={180}>{W('180 days', '180 दिन')}</option>
          </select>
        </label>
        <button type="button" className="km-go" disabled={busy || !place || !from} onClick={find}>{busy ? W('Working…', 'गणना हो रही है…') : W('Find the days', 'दिन खोजें')}</button>
      </div>
      <p className="km-small">{W('Sent for this: the place, the dates, and each person’s Moon position and Lagn sign. No birth details.', 'इसके लिए भेजा जाता है: स्थान, तारीखें, और हर व्यक्ति की चंद्र स्थिति और लग्न राशि। जन्म विवरण नहीं।')}</p>
      {err && <p className="error">{err}</p>}

      {list && (
        <>
          <p className="km-hl">{W(`${list.counts.clear + list.counts.depends} of ${list.days} days are listed with no fault verse met. ${list.counts.faults} more are listed with a named fault.`,
            `${list.days} में से ${list.counts.clear + list.counts.depends} दिन बिना किसी दोष के श्लोक के सूची में हैं। ${list.counts.faults} और दिन किसी नामित दोष के साथ सूची में हैं।`)}</p>
          <p className="km-small">{W('A day is listed when the season verses and verse 6.55 accept a stretch of it. Times are local to the place. A day runs from sunrise to the next sunrise.',
            'कोई दिन तब सूची में है जब ऋतु के श्लोक और श्लोक 6.55 उसके किसी भाग को मानें। समय उस स्थान के हैं। दिन सूर्योदय से अगले सूर्योदय तक चलता है।')}
            {' '}<button type="button" className="sv-link" onClick={() => setAll((a) => !a)}>{all ? W('Hide the rejected days', 'वर्जित दिन छिपाएँ') : W('Show every day', 'हर दिन दिखाएँ')}</button></p>
          {shown.length === 0 && <p>{W('No day in this range is listed.', 'इस अवधि में कोई दिन सूची में नहीं है।')}</p>}
          <ul className="mh-days">
            {shown.map((r) => (
              <li key={r.date} className={`mh-day mh-d-${r.status}`}>
                <button type="button" className="mh-day-head" aria-expanded={day?.date === r.date} onClick={() => open(r.date)}>
                  <span className="mh-date"><b>{dm(r.date)}</b> {WD[r.weekday][L === 'hi' ? 1 : 0]}</span>
                  <span className="km-chip">{STATUS[r.status]}</span>
                  <span className="mh-nak">{N.nakshatra({ name: list.nakshatras[r.nakshatra] })}</span>
                  <span className="mh-open">{dayBusy === r.date ? '…' : day?.date === r.date ? '−' : '+'}</span>
                </button>
                {r.windows.map((w, i) => (
                  <p key={i} className="mh-win">{span(w, r.date)}
                    {w.faults.map((k) => <span key={k} className="mh-tag mh-t-fault">{leg(k)}</span>)}</p>
                ))}
                {r.status === 'avoid' && <p className="mh-win mh-why">{W('Rejected by', 'वर्जित करने वाले')}: {r.rejects.concat(r.blocked).filter((k, i, a) => a.indexOf(k) === i).map(leg).join(', ')}</p>}
                {(r.regional.length > 0 || r.depends.length > 0) && <p className="mh-win">{r.regional.concat(r.depends).map((k) => <span key={k} className="mh-tag mh-t-regional">{leg(k)}</span>)}</p>}
                {Object.keys(r.personal).length > 0 && r.status !== 'avoid' && (
                  <p className="mh-win mh-pers">
                    {Object.entries(r.personal).map(([k, s]) => (
                      <span key={k} className={`mh-tag mh-p-${s}`}>{PERS[k]} · {who(k === 'guru' || k === 'moon_bride' ? 'bride' : 'groom')}: {s === 'ok' ? '+' : s === 'avoid' ? '−' : '~'}</span>
                    ))}
                  </p>
                )}
                {day?.date === r.date && <Day d={day} />}
              </li>
            ))}
          </ul>
          <p className="km-small">{W('Tags after a time: a red tag is a fault verse met in that stretch. An amber tag is a rule the text limits to some regions. The last row reads Guru, the Sun and the Moon from each person’s Moon sign by the translator’s table: + favourable, ~ middle row, − unfavourable.',
            'समय के बाद के टैग: लाल टैग उस समय पर लगा दोष का श्लोक है। पीला टैग वह नियम है जिसे ग्रंथ कुछ प्रदेशों तक सीमित करता है। अंतिम पंक्ति अनुवादक की सारणी से हर व्यक्ति की जन्म राशि से गुरु, सूर्य और चंद्र पढ़ती है: + शुभ, ~ बीच की पंक्ति, − अशुभ।')}</p>
          <details className="mh-more">
            <summary>{W('What is not tested, and how we read the verses', 'क्या नहीं जाँचा गया, और श्लोक कैसे पढ़े गए')}</summary>
            <ul>{list.not_checked.map((x, i) => <li key={i}>{x[L]} {cite(`${list.source.text} ${x.cite}`)}</li>)}</ul>
            <p className="km-small"><b>{W('Our reading, declared:', 'हमारा पाठ, घोषित:')}</b> {list.readings.map((x) => x[L]).join(' ')}</p>
            <p className="km-small">{W('Results that speak of a death or a loss are not shown at all. The page says only that the text rejects the hour.', 'मृत्यु या हानि की बात करने वाले फल बिल्कुल नहीं दिखाए गए। पृष्ठ केवल यह कहता है कि ग्रंथ उस समय को वर्जित करता है।')}</p>
          </details>
        </>
      )}
    </section>
  )

  function Day({ d }) {
    const usable = d.lagnas.filter((l) => l.status !== 'avoid')
    return (
      <div className="mh-detail">
        <p className="km-small">{W(`Sunrise ${hm(d.sunrise)}, sunset ${hm(d.sunset)}, next sunrise ${hm(d.next_sunrise)}.`, `सूर्योदय ${hm(d.sunrise)}, सूर्यास्त ${hm(d.sunset)}, अगला सूर्योदय ${hm(d.next_sunrise)}।`)}</p>

        <h4>{W('Hours with a rising sign the text accepts', 'वे घंटे जिनका लग्न ग्रंथ मानता है')}</h4>
        {d.windows.length === 0
          ? <p>{W('No stretch of this day has both a listed time and an accepted rising sign.', 'इस दिन का कोई भाग ऐसा नहीं जिसमें सूची का समय और मान्य लग्न दोनों हों।')}</p>
          : (
            <ul className="mh-wins">
              {d.windows.map((w, i) => (
                <li key={i} className={w.lifted ? 'mh-lifted' : 'mh-ok'}>
                  <b>{span(w, d.date)}</b> <span className="mh-min">{w.minutes} {W('min', 'मिनट')}</span> · {N.rasi(w.lagna)} {W('rising', 'लग्न')}
                  {' '}<span className="km-chip">{w.lifted ? STATUS.lifted : STATUS.ok}</span>
                  {w.faults.map((k, j) => <span key={j} className="mh-tag mh-t-fault">{leg(k)}</span>)}
                </li>
              ))}
            </ul>
          )}
        <p className="km-small">{W('“Fault, lifted” means a verse rejects this rising sign and a removal verse of the same text is met. Both are shown below.', '“दोष, निवारण सहित” का अर्थ है कि एक श्लोक इस लग्न को वर्जित करता है और उसी ग्रंथ का निवारण वाला श्लोक पूरा है। दोनों नीचे दिखाए गए हैं।')}</p>

        <details>
          <summary>{W('The season', 'ऋतु और ग्रह स्थिति')}</summary>
          <ul className="mh-checks">{d.season.map((c, i) => <Check key={i} c={c} />)}</ul>
        </details>
        {d.segments.map((s, i) => (
          <details key={i}>
            <summary>{span(s, d.date)} · {N.nakshatra({ name: d.nakshatras[s.nakshatra] })} {W('Pada', 'चरण')} {s.pada} · {s.tithi[L]} <span className={`mh-dot mh-${s.status}`}>{STATUS[s.status === 'depends' ? 'regional' : s.status]}</span></summary>
            <ul className="mh-checks">{s.checks.map((c, j) => <Check key={j} c={c} />)}</ul>
            {s.personal.length > 0 && (
              <>
                <p className="km-small"><b>{W('From each person’s Moon sign. Shown apart, and not part of the day’s status.', 'हर व्यक्ति की जन्म राशि से। अलग दिखाया गया है, और दिन की स्थिति का भाग नहीं।')}</b></p>
                <ul className="mh-checks">{s.personal.map((c, j) => <Check key={j} c={c} personal />)}</ul>
              </>
            )}
          </details>
        ))}
        {d.blocked.length > 0 && (
          <details>
            <summary>{W('Junctions and Bhadra cut out of the day', 'दिन से काटे गए गंडांत और भद्रा')}</summary>
            <ul className="mh-checks">{d.blocked.map((b, i) => <li key={i} className="mh-c mh-avoid"><span className="km-chip">{STATUS.avoid}</span>{span(b, d.date)} · {leg(b.key)} {cites(b.cite)}</li>)}</ul>
          </details>
        )}
        <details>
          <summary>{W(`The rising signs of the day (${usable.length} of ${d.lagnas.length} accepted or lifted)`, `दिन के लग्न (${d.lagnas.length} में से ${usable.length} मान्य या निवारण सहित)`)}</summary>
          {d.lagnas.map((l, i) => (
            <div key={i} className={`mh-lagna mh-l-${l.status}`}>
              <p><b>{N.rasi(l.sign)}</b> {span(l, d.date)} · {l.part === 'day' ? W('day', 'दिन') : W('night', 'रात')} <span className="km-chip">{STATUS[l.status]}</span>
                {l.status === 'lifted' && <> {W('Removal verse met:', 'पूरा हुआ निवारण श्लोक:')} {l.lifted_by.map((k) => src[k]?.verse || k).join(', ')}</>}</p>
              <ul className="mh-checks">
                {l.checks.filter((c) => c.status !== 'ok').map((c, j) => <Check key={j} c={c} />)}
                {l.exceptions.map((c, j) => <Check key={`x${j}`} c={c} />)}
              </ul>
              {l.good_places.length > 0 && <p className="km-small">{W('In a place verse 6.87 praises:', 'श्लोक 6.87 के प्रशंसित स्थान में:')} {l.good_places.map((g) => N.grahaKey(g)).join(', ')}. {cites(['6.87'])}</p>}
              {l.navamshas.filter((n) => n.taken).length > 0 && <p className="km-small">{W('Navamshas verse 6.84 praises:', 'श्लोक 6.84 के प्रशंसित नवांश:')} {l.navamshas.filter((n) => n.taken).map((n) => `${N.rasi(n.sign)} ${hm(n.start)}–${hm(n.end)}`).join(', ')}. {cites(['6.84', '6.85'])}</p>}
            </div>
          ))}
        </details>
        <details>
          <summary>{W(`The dusk hour, around ${hm(d.godhuli.sunset)}`, `गोधूलि वेला, लगभग ${hm(d.godhuli.sunset)}`)}</summary>
          <p>{src['6.99']?.gist[L]} {cites(['6.99'])}</p>
          <ul className="mh-checks">{d.godhuli.checks.map((c, i) => <Check key={i} c={c} />)}</ul>
          {d.godhuli.checks.length === 0 && <p className="km-small">{W('Verse 6.101 names nothing against the dusk hour of this day.', 'श्लोक 6.101 इस दिन की गोधूलि के विरुद्ध कुछ नहीं कहता।')} {cites(['6.101'])}</p>}
        </details>
      </div>
    )
  }
}
