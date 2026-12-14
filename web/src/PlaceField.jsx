/** The birth-place search box (the local place index, /api/places). Shared by the chart form and /match. */
import { useEffect, useRef, useState } from 'react'
import { useLang } from './LangContext.jsx'
import { useSlow } from './SimpleView.jsx'
import { API } from './config.js'

export default function PlaceField({ onPick, place, id = 'place' }) {
  const { t } = useLang()
  const [q, setQ] = useState(place?.name || '')
  const [hits, setHits] = useState([])
  const [busy, setBusy] = useState(false)
  const timer = useRef(null)
  const slow = useSlow(busy)

  // Loading a saved profile sets `place` from outside; without this the input
  // would sit empty while a place was in fact selected. The search effect below
  // then no-ops, because q === place.name.
  useEffect(() => {
    if (place?.name) setQ(place.name)
  }, [place])

  useEffect(() => {
    if (!q.trim() || (place && q === place.name)) { setHits([]); return }
    clearTimeout(timer.current)
    // Short debounce: the lookup is a local SQLite query (~0.05 ms), so this only
    // needs to coalesce keystrokes. (It was 600 ms to respect Nominatim's
    // 1 req/sec policy back when place search hit the network.)
    timer.current = setTimeout(async () => {
      setBusy(true)
      try {
        const r = await fetch(`${API}/api/places?q=${encodeURIComponent(q)}`)
        const j = await r.json()
        setHits(j.places || [])
      } catch {
        setHits([])
      } finally {
        setBusy(false)
      }
    }, 150)
    return () => clearTimeout(timer.current)
  }, [q, place])

  return (
    <div className="field place-field">
      <label htmlFor={id}>{t('form.place.label')}</label>
      <input
        id={id} type="text" value={q} autoComplete="off"
        placeholder={t('form.place')}
        onChange={(e) => setQ(e.target.value)}
      />
      {busy && <div className="hint">{slow ? t('form.waking', 'Waking the server. The first search can take up to a minute…') : t('form.searching')}</div>}
      {hits.length > 0 && (
        <ul className="hits">
          {hits.map((p, i) => (
            <li key={i}>
              <button type="button" onClick={() => { onPick(p); setQ(p.name); setHits([]) }}>
                <strong>{p.name.split(',')[0]}</strong>
                <span>{p.name.split(',').slice(1).join(',').trim()}</span>
                <em>{p.latitude.toFixed(4)}, {p.longitude.toFixed(4)} · {p.timezone}</em>
              </button>
            </li>
          ))}
        </ul>
      )}
      {place && (
        <div className="picked">
          {place.latitude.toFixed(4)}, {place.longitude.toFixed(4)} · {place.timezone}
        </div>
      )}
    </div>
  )
}
