/**
 * "Find my best matches": the pop-up on /match (owner, 2026-12-14). A signed-in person lists a kundli
 * (opt-in, 18+, with consent), then asks for the top 1 or top 3 among the listed kundlis of the other
 * gender. The order is ONE method, the plain 36-Guna total (Muhurta Chintamani ch.6), ties to Nadi then
 * Bhakoot; Mangal dosh and the exceptions are shown beside it, never merged. The contact appears only
 * when both say "interested". Storage and rules: web/kmatch-worker.js.
 */
import { useEffect, useState } from 'react'
import PlaceField from './PlaceField.jsx'
import { API } from './config.js'
import { doshChecks } from './doshas.js'
import { kmatch } from './kmatch.js'
import { signIn, getSession, onSession } from './pooja/papi.js'

const pts = (n) => (n === 0.5 ? '½' : Number.isInteger(n) ? String(n) : `${Math.floor(n)}½`)
const KOOTA = { varna: ['Varna', 'वर्ण'], vashya: ['Vashya', 'वश्य'], tara: ['Tara', 'तारा'], yoni: ['Yoni', 'योनि'], maitri: ['Graha-maitri', 'ग्रह मैत्री'], gana: ['Gana', 'गण'], bhakoot: ['Bhakoot', 'भकूट'], nadi: ['Nadi', 'नाड़ी'] }
const MAX = { varna: 1, vashya: 2, tara: 3, yoni: 4, maitri: 5, gana: 6, bhakoot: 7, nadi: 8 }
const EMPTY = { name: '', gender: '', city: '', contact: '', date: '', time: '', place: null, consent: false, adult: false }

export default function MatchFinder({ acct, L, onClose }) {
  const W = (en, hi) => (L === 'hi' ? hi : en)
  const [sess, setSess] = useState(() => (acct ? { userid: acct.userid, authId: acct.authId } : getSession()))
  useEffect(() => onSession((s) => { if (!acct) setSess(s) }), [acct])
  const [mine, setMine] = useState(null)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [adding, setAdding] = useState(false)
  const [res, setRes] = useState({})          // listing id → top result
  const [ages, setAges] = useState({ lo: 18, hi: 60 })
  const [counts, setCounts] = useState(null)

  const load = async () => {
    try { const j = await kmatch.mine(sess); setMine(j.listings); if (!j.listings.length) setAdding(true) } catch (e) { setErr(e.message) }
  }
  useEffect(() => { kmatch.count().then(setCounts).catch(() => {}) }, [])
  useEffect(() => { if (sess) load() }, [sess]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])

  const ask = async (m, n) => {
    setErr(''); setBusy(true)
    setRes((r) => ({ ...r, [m.id]: { n, loading: true } }))
    try {
      const j = await kmatch.top(sess, m.id, n, ages.lo, ages.hi)
      setRes((r) => ({ ...r, [m.id]: { n, ...j } }))
    } catch (e) { setErr(e.message); setRes((r) => ({ ...r, [m.id]: null })) } finally { setBusy(false) }
  }
  const interest = async (m, other, on) => {
    setErr('')
    try {
      const j = await kmatch.interest(sess, m.id, other.id, on)
      setRes((r) => ({ ...r, [m.id]: { ...r[m.id], top: (r[m.id]?.top || []).map((t) => (t.id === other.id ? { ...t, i_said_yes: on, mutual: j.mutual, contact: j.contact } : t)) } }))
      load()
    } catch (e) { setErr(e.message) }
  }
  const remove = async (m) => {
    if (!window.confirm(W(`Remove ${m.name} from matching? The listing and its birth details are deleted now.`, `${m.name} को मिलान से हटाएँ? सूची और उसके जन्म विवरण अभी मिटा दिए जाएँगे।`))) return
    try { await kmatch.remove(sess, m.id); load() } catch (e) { setErr(e.message) }
  }

  return (
    <div className="kf-back" role="presentation" onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="kf" role="dialog" aria-modal="true" aria-label={W('Find my best matches', 'मेरे सबसे अच्छे मिलान')}>
        <button type="button" className="kf-x" aria-label={W('Close', 'बंद करें')} onClick={onClose}>×</button>
        <h3>{W('Find my best matches', 'मेरे सबसे अच्छे मिलान खोजें')}</h3>
        <p className="kf-lede">{W('This looks among the kundlis people have listed for matching. A woman is matched with men and a man with women, as the text’s bride and groom.',
          'यह उन कुंडलियों में खोजता है जिन्हें लोगों ने मिलान के लिए सूची में रखा है। स्त्री का मिलान पुरुषों से और पुरुष का स्त्रियों से होता है, जैसे ग्रंथ में वधू और वर।')}</p>
        <p className="kf-rule">{W('The order uses one method only: the 36-Guna total of Muhurta Chintamani. A tie goes to the higher Nadi points, then Bhakoot. Mangal dosh is shown beside each match and does not change the order.',
          'क्रम केवल एक विधि से है: मुहूर्त चिंतामणि का 36 गुण का जोड़। बराबरी पर अधिक नाड़ी गुण, फिर भकूट। मंगल दोष हर मिलान के साथ दिखता है और क्रम नहीं बदलता।')}</p>
        {counts && <p className="kf-small">{W(`Listed now: ${counts.f} women, ${counts.m} men.`, `अभी सूची में: ${counts.f} स्त्रियाँ, ${counts.m} पुरुष।`)}</p>}
        {err && <p className="error">{err}</p>}

        {!sess && <SignIn W={W} onDone={setSess} />}

        {sess && mine && mine.map((m) => (
          <section key={m.id} className="kf-mine">
            <header>
              <b>{m.name}</b> · {m.gender === 'f' ? W('woman', 'स्त्री') : W('man', 'पुरुष')} · {m.age}{m.city ? ` · ${m.city}` : ''}
              <button type="button" className="sv-link kf-rm" onClick={() => remove(m)}>{W('Remove from matching', 'मिलान से हटाएँ')}</button>
            </header>
            <div className="kf-ask">
              <label>{W('Age from', 'आयु')} <input type="number" min="18" max="120" value={ages.lo} onChange={(e) => setAges({ ...ages, lo: +e.target.value })} /></label>
              <label>{W('to', 'से')} <input type="number" min="18" max="120" value={ages.hi} onChange={(e) => setAges({ ...ages, hi: +e.target.value })} /></label>
              <button type="button" className="km-go kf-btn" disabled={busy} onClick={() => ask(m, 1)}>{W('Top match', 'सबसे अच्छा मिलान')}</button>
              <button type="button" className="km-go kf-btn" disabled={busy} onClick={() => ask(m, 3)}>{W('Top 3 matches', 'शीर्ष 3 मिलान')}</button>
            </div>
            {res[m.id]?.loading && <p className="kf-small">{W('Counting the Gunas…', 'गुण गिने जा रहे हैं…')}</p>}
            {res[m.id]?.top && (res[m.id].top.length === 0
              ? <p className="kf-small">{W('No listed kundli of the other gender in this age range yet.', 'इस आयु में दूसरे लिंग की कोई कुंडली अभी सूची में नहीं।')}</p>
              : <>
                  <p className="kf-small">{W(`${res[m.id].considered} listed kundlis were counted. ${m.name} takes the ${res[m.id].seeker_role} side of the text.`, `${res[m.id].considered} कुंडलियाँ गिनी गईं। ${m.name} ग्रंथ में ${res[m.id].seeker_role === 'bride' ? 'वधू' : 'वर'} की ओर हैं।`)}</p>
                  <ol className="kf-top">{res[m.id].top.map((t) => <Match key={t.id} t={t} me={m} W={W} L={L} onInterest={(on) => interest(m, t, on)} />)}</ol>
                </>)}
            {m.interested_in_me.length > 0 && (
              <div className="kf-inc">
                <h4>{W('Interested in this kundli', 'इस कुंडली में रुचि')}</h4>
                <ul>{m.interested_in_me.map((t) => (
                  <li key={t.id}>
                    <b>{t.name}</b>, {t.age}{t.city ? `, ${t.city}` : ''}{t.guna ? ` · ${pts(t.guna.total)} / 36 ${W('Gunas', 'गुण')}` : ''}
                    {t.mutual
                      ? <span className="kf-contact"> · {W('Both said yes. Contact:', 'दोनों ने हाँ कहा। संपर्क:')} <b>{t.contact}</b></span>
                      : <button type="button" className="sv-link" onClick={() => interest(m, t, true)}>{W('I’m interested too', 'मेरी भी रुचि है')}</button>}
                  </li>
                ))}</ul>
              </div>
            )}
          </section>
        ))}

        {sess && mine && !adding && <button type="button" className="sv-link" onClick={() => setAdding(true)}>{W('+ List another kundli for matching', '+ मिलान के लिए एक और कुंडली रखें')}</button>}
        {sess && adding && <ListForm W={W} sess={sess} onDone={() => { setAdding(false); load(); kmatch.count().then(setCounts).catch(() => {}) }} onCancel={mine?.length ? () => setAdding(false) : null} />}

        <p className="kf-small kf-foot">{W('These are cultural and interpretive systems, not scientifically tested predictors. Birth details are never shown to anyone else. See the privacy page.',
          'ये सांस्कृतिक और व्याख्या पर टिकी पद्धतियाँ हैं, वैज्ञानिक रूप से परखे अनुमान नहीं। जन्म विवरण किसी और को कभी नहीं दिखाए जाते। गोपनीयता पृष्ठ देखें।')} <a href="/privacy">/privacy</a></p>
      </div>
    </div>
  )
}

function Match({ t, me, W, L, onInterest }) {
  const g = t.guna
  const MD = { met: W('present', 'है'), cancelled: W('placement there, a benefic joins or aspects Mangal', 'स्थिति है, शुभ ग्रह मंगल के साथ या दृष्टि'), none: W('not present', 'नहीं है') }
  const BAND = { not_suitable: W('not suitable', 'उचित नहीं'), middling: W('middling', 'मध्यम'), excellent: W('excellent', 'उत्तम'), most_excellent: W('most excellent', 'अति उत्तम') }
  const exMet = g.exceptions.filter((e) => e.status === 'met').length
  return (
    <li className="kf-match">
      <div className="kf-head">
        <span className="kf-name"><b>{t.name}</b>, {t.age}{t.city ? `, ${t.city}` : ''}</span>
        <span className="kf-score"><b>{pts(g.total)}</b> / 36 {W('Gunas', 'गुण')}</span>
      </div>
      <p className="kf-small">{W(`By the translator’s quotation of Jyotirnibandha: ${BAND[g.band]}.`, `ज्योतिर्निबंध के अनुवादक के उद्धरण से: ${BAND[g.band]}।`)}
        {g.defects.length > 0 && ` ${W('Defects:', 'दोष:')} ${g.defects.map((k) => KOOTA[k][L === 'hi' ? 1 : 0]).join(', ')}.`}
        {g.defects.length > 0 && ` ${W(`The text states exceptions: ${exMet} met of ${g.exceptions.length}. They do not change the total.`, `ग्रंथ के अपवाद: ${g.exceptions.length} में से ${exMet} पूरे। ये जोड़ नहीं बदलते।`)}`}</p>
      <table className="kf-k"><tbody><tr>{Object.keys(MAX).map((k) => <td key={k}><small>{KOOTA[k][L === 'hi' ? 1 : 0]}</small><br />{pts(g.kootas[k])}/{MAX[k]}</td>)}</tr></tbody></table>
      <p className="kf-md">{W('Mangal dosh, shown beside (BPHS ch.80), not part of the order:', 'मंगल दोष, साथ में (बृहत् पाराशर होरा शास्त्र अ.80), क्रम का भाग नहीं:')} {me.name}: {MD[me.mangal] || W('not known', 'ज्ञात नहीं')} · {t.name}: {MD[t.mangal] || W('not known', 'ज्ञात नहीं')}.
        {me.mangal === 'met' && t.mangal === 'met' && ` ${W('Both have it. BPHS vv.48 and 49 say it then has no effect.', 'दोनों में है। श्लोक 48 और 49 कहते हैं कि तब इसका प्रभाव नहीं रहता।')}`}</p>
      {t.mutual
        ? <p className="kf-contact">{W('You both said yes. Contact:', 'आप दोनों ने हाँ कहा। संपर्क:')} <b>{t.contact}</b> <button type="button" className="sv-link" onClick={() => onInterest(false)}>{W('Take back', 'वापस लें')}</button></p>
        : t.i_said_yes
          ? <p className="kf-small">{W('You said you are interested. The contact shows here if they say yes too.', 'आपने रुचि बताई। उनकी हाँ पर संपर्क यहाँ दिखेगा।')} <button type="button" className="sv-link" onClick={() => onInterest(false)}>{W('Take back', 'वापस लें')}</button></p>
          : <button type="button" className="kf-yes" onClick={() => onInterest(true)}>{W('I’m interested', 'मेरी रुचि है')}</button>}
    </li>
  )
}

function SignIn({ W, onDone }) {
  const [u, setU] = useState('')
  const [p, setP] = useState('')
  const [create, setCreate] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const go = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true)
    try { onDone(await signIn(u, p, create)) } catch (x) { setErr(x.message) } finally { setBusy(false) }
  }
  return (
    <form className="kf-form" onSubmit={go}>
      <p>{W('Listing a kundli needs an account, so that only you can change or remove it.', 'कुंडली सूची में रखने के लिए खाता चाहिए, ताकि केवल आप उसे बदल या हटा सकें।')}</p>
      <label>{W('User id or email', 'यूज़र आईडी या ईमेल')}<input value={u} onChange={(e) => setU(e.target.value)} autoComplete="username" /></label>
      <label>{W('Password', 'पासवर्ड')}<input type="password" value={p} onChange={(e) => setP(e.target.value)} autoComplete={create ? 'new-password' : 'current-password'} /></label>
      <label className="kf-check"><input type="checkbox" checked={create} onChange={(e) => setCreate(e.target.checked)} /> {W('Create a new account (a forgotten password cannot be recovered)', 'नया खाता बनाएँ (भूला पासवर्ड वापस नहीं मिलता)')}</label>
      {err && <p className="error">{err}</p>}
      <button type="submit" className="km-go kf-btn" disabled={busy || !u || !p}>{busy ? W('Signing in…', 'साइन इन…') : create ? W('Create and sign in', 'बनाएँ और साइन इन करें') : W('Sign in', 'साइन इन करें')}</button>
    </form>
  )
}

function ListForm({ W, sess, onDone, onCancel }) {
  const [v, setV] = useState(EMPTY)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const set = (k, x) => setV((o) => ({ ...o, [k]: x }))
  const ok = v.name && v.gender && v.contact && v.date && v.time && v.place && v.consent && v.adult
  const submit = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true)
    try {
      const r = await fetch(`${API}/api/chart`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date: v.date, time: v.time, latitude: v.place.latitude, longitude: v.place.longitude, timezone: v.place.timezone }),
      })
      const c = await r.json()
      if (!r.ok) throw new Error(c.error || W('The chart could not be made.', 'कुंडली नहीं बन सकी।'))
      const moon = (c.grahas || []).find((g) => g.key === 'moon')?.longitude
      const md = doshChecks(c, null).find((d) => d.id === 'mangal')?.status
      await kmatch.list(sess, {
        name: v.name, gender: v.gender, city: v.city, contact: v.contact, date: v.date, time: v.time,
        place: { name: v.place.name, latitude: v.place.latitude, longitude: v.place.longitude, timezone: v.place.timezone },
        moon, mangal: md === 'met' || md === 'cancelled' ? md : 'none', consent: v.consent, adult: v.adult,
      })
      onDone()
    } catch (x) { setErr(x.message) } finally { setBusy(false) }
  }
  return (
    <form className="kf-form" onSubmit={submit}>
      <h4>{W('List a kundli for matching', 'मिलान के लिए कुंडली रखें')}</h4>
      <p className="kf-small">{W('Others see the display name, the age, the city and the Guna count. The contact is shown only when both people say yes. The birth date, time and place are stored and are never shown to anyone else.',
        'दूसरों को नाम, आयु, शहर और गुण दिखते हैं। संपर्क तभी दिखता है जब दोनों हाँ कहें। जन्म तिथि, समय और स्थान सहेजे जाते हैं और किसी और को कभी नहीं दिखाए जाते।')}</p>
      <label>{W('Display name', 'दिखने वाला नाम')}<input value={v.name} maxLength={60} onChange={(e) => set('name', e.target.value)} /></label>
      <fieldset className="kf-gender"><legend>{W('This person is', 'यह व्यक्ति')}</legend>
        <label><input type="radio" name="kf-g" checked={v.gender === 'f'} onChange={() => set('gender', 'f')} /> {W('a woman', 'स्त्री')}</label>
        <label><input type="radio" name="kf-g" checked={v.gender === 'm'} onChange={() => set('gender', 'm')} /> {W('a man', 'पुरुष')}</label>
      </fieldset>
      <label>{W('City where they live (optional)', 'रहने का शहर (वैकल्पिक)')}<input value={v.city} maxLength={80} onChange={(e) => set('city', e.target.value)} /></label>
      <label>{W('Contact: phone or email', 'संपर्क: फ़ोन या ईमेल')}<input value={v.contact} maxLength={120} onChange={(e) => set('contact', e.target.value)} /></label>
      <div className="km-row">
        <label>{W('Date of birth', 'जन्म तिथि')}<input type="date" value={v.date} onChange={(e) => set('date', e.target.value)} /></label>
        <label>{W('Time of birth', 'जन्म समय')}<input type="time" value={v.time} onChange={(e) => set('time', e.target.value)} /></label>
      </div>
      <PlaceField id="place-kf" place={v.place} onPick={(p) => set('place', p)} />
      <label className="kf-check"><input type="checkbox" checked={v.adult} onChange={(e) => set('adult', e.target.checked)} /> {W('This person is 18 or older.', 'यह व्यक्ति 18 वर्ष या उससे अधिक का है।')}</label>
      <label className="kf-check"><input type="checkbox" checked={v.consent} onChange={(e) => set('consent', e.target.checked)} /> {W('This is my own kundli, or the person agreed to be listed. I can remove it at any time.', 'यह मेरी अपनी कुंडली है, या व्यक्ति ने सूची में रखने की सहमति दी है। मैं इसे कभी भी हटा सकता/सकती हूँ।')}</label>
      {err && <p className="error">{err}</p>}
      <div className="kf-ask">
        <button type="submit" className="km-go kf-btn" disabled={busy || !ok}>{busy ? W('Saving…', 'सहेजा जा रहा है…') : W('List for matching', 'मिलान के लिए रखें')}</button>
        {onCancel && <button type="button" className="sv-link" onClick={onCancel}>{W('Cancel', 'रद्द करें')}</button>}
      </div>
    </form>
  )
}
