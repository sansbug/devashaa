// Birth-time check (api/birthtime.py, /api/chart/sensitivity). The chart is cast again at
// times a little earlier and later, and the panel shows what stays and what changes.
// Facts only: no text is applied and no reading is drawn from any cell here.
import { useEffect, useState } from 'react'
import { API } from './config.js'
import { useLang } from './LangContext.jsx'

const VARGAS = ['D3', 'D7', 'D9', 'D10', 'D12', 'D60']
const WINDOWS = ['lagna', 'd9', 'd10', 'moon_pada', 'moon_nakshatra']
const sgn = (n) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0')
const hm = (stamp) => (stamp || '').slice(11, 16)
const ymd = (stamp) => (stamp || '').slice(0, 10)

// The tone of a row: how near the given time the first change comes. Never red: an edge is a fact.
export function toneOf(row) {
  if (!row || row.steady) return 'steady'
  const n = Math.min(row.earlier ?? Infinity, row.later ?? Infinity)
  return n <= 5 ? 'n5' : n <= 10 ? 'n10' : 'n30'
}

export function windowTone(w) {
  const n = Math.min(w.minutes_before ?? Infinity, w.minutes_after ?? Infinity)
  return n < 5 ? 'n5' : n < 15 ? 'n10' : n < 30 ? 'n30' : 'steady'
}

export default function BirthTimePanel({ date, time, place, namer }) {
  const { t } = useLang()
  const [data, setData] = useState(null)
  const [err, setErr] = useState(null)

  useEffect(() => {
    if (!date || !time || !place) return undefined
    let live = true
    setData(null); setErr(null)
    fetch(`${API}/api/chart/sensitivity`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date, time, latitude: place.latitude, longitude: place.longitude, timezone: place.timezone }),
    }).then((r) => r.json()).then((j) => {
      if (!live) return
      if (j.error) setErr(j.error); else setData(j)
    }).catch((e) => live && setErr(String(e)))
    return () => { live = false }
  }, [date, time, place && place.latitude, place && place.longitude, place && place.timezone])

  const mins = (x) => {
    if (x < 1) return t('bts.under1')
    const v = Math.round(x)
    if (v < 90) return t('bts.min').replace('{n}', String(v))
    return t('bts.hm').replace('{h}', String(Math.floor(v / 60))).replace('{m}', String(v % 60))
  }
  const beyond = (w) => t('bts.win.beyond').replace('{h}', String(Math.round(w.limit_minutes / 60)))

  if (err) return <section className="table-panel btt-panel"><h3>{t('bts.title')}</h3><p className="rc-note">{t('bts.error')}</p></section>
  if (!data) return <section className="table-panel btt-panel"><h3>{t('bts.title')}</h3><p className="rc-note">{t('bts.loading')}</p></section>

  const snaps = data.snapshots
  const nak = (n) => `${namer.nakshatra(n)} ${n.pada}`
  const period = (p) => (p ? <>{namer.grahaKey(p.lord)}<div className="btt-time">{ymd(p.start)} → {ymd(p.end)}</div></> : '')
  const rows = [
    ['lagna', t('bts.row.lagna'), (s) => namer.rasi(s.lagna.rasi)],
    ['lagna_deg', t('bts.row.lagnaDeg'), (s) => `${s.lagna.degree}°${String(s.lagna.minute).padStart(2, '0')}′`],
    ['lagna_nakshatra', t('bts.row.lagna_nakshatra'), (s) => nak(s.lagna.nakshatra)],
    ['moon_nakshatra', t('bts.row.moon_nakshatra'), (s) => nak(s.moon.nakshatra)],
    ...VARGAS.map((k) => [k, t('bts.row.varga').replace('{k}', k), (s) => namer.rasi(s.vargas[k])]),
    ['maha', t('bts.row.maha'), (s) => period(s.dasha.maha), (s) => s.dasha.maha && s.dasha.maha.lord],
    ['antar', t('bts.row.antar'), (s) => period(s.dasha.antar), (s) => s.dasha.antar && s.dasha.antar.lord],
    ['shift', t('bts.row.shift'), (s) => (s.dasha.shift_days == null ? t('bts.newseq')
      : s.offset === 0 ? '0' : t('bts.days').replace('{n}', sgn(Math.round(s.dasha.shift_days))))],
  ]
  const base = snaps.find((s) => s.offset === 0)
  const max = Math.max(...data.offsets.map(Math.abs))
  const stripText = (row) => {
    if (row.steady) return t('bts.steady').replace('{n}', String(max))
    const at = [row.earlier != null && `${sgn(-row.earlier)}`, row.later != null && `${sgn(row.later)}`].filter(Boolean).join(' · ')
    return t('bts.changes').replace('{list}', t('bts.min').replace('{n}', at))
  }
  const STRIP = ['lagna', 'lagna_nakshatra', 'moon_nakshatra', 'D9', 'D10', 'D7', 'D12', 'D3', 'D60', 'maha', 'antar']
  const label = Object.fromEntries(rows.map(([k, l]) => [k, l]))

  return (
    <section className="table-panel btt-panel" id="rg-birthtime">
      <h3>{t('bts.title')}</h3>
      <p className="rc-note">{t('bts.intro')}</p>

      <h4 className="btt-sub">{t('bts.window.title')}</h4>
      <div className="btt-cards">
        {WINDOWS.map((k) => {
          const w = data.windows[k]
          const now = k === 'lagna' ? namer.rasi(base.lagna.rasi)
            : k === 'd9' ? namer.rasi(base.vargas.D9)
              : k === 'd10' ? namer.rasi(base.vargas.D10)
                : k === 'moon_pada' ? nak(base.moon.nakshatra) : namer.nakshatra(base.moon.nakshatra)
          return (
            <div key={k} className={`btt-card btt-${windowTone(w)}`}>
              <div className="btt-card-k">{t(`bts.win.${k}`)}</div>
              <div className="btt-card-v">{now}</div>
              <div className="btt-card-r">
                {t('bts.win.range').replace('{from}', w.from ? hm(w.from) : '…').replace('{to}', w.to ? hm(w.to) : '…')}
              </div>
              <div className="btt-card-s">
                {t('bts.win.side')
                  .replace('{a}', w.minutes_before != null ? mins(w.minutes_before) : beyond(w))
                  .replace('{b}', w.minutes_after != null ? mins(w.minutes_after) : beyond(w))}
              </div>
            </div>
          )
        })}
      </div>

      <h4 className="btt-sub">{t('bts.strip.title')}</h4>
      <ul className="btt-strip">
        {STRIP.map((k) => (
          <li key={k} className={`btt-chip btt-${toneOf(data.strip[k])}`}>
            <span className="btt-chip-k">{label[k]}</span>
            <span className="btt-chip-v">{stripText(data.strip[k])}</span>
          </li>
        ))}
      </ul>

      <div className="scroll">
        <table className="btt-table">
          <thead>
            <tr>
              <th>{t('bts.col.shift')}</th>
              {snaps.map((s) => (
                <th key={s.offset} className={s.offset === 0 ? 'btt-given' : ''}>
                  {s.offset === 0 ? t('bts.given') : t('bts.min').replace('{n}', sgn(s.offset))}
                  <div className="btt-time">{hm(s.local_time)}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([k, l, fn, cmp = fn]) => {
              const b = cmp(base)
              return (
                <tr key={k}>
                  <td className="graha-name">{l}</td>
                  {snaps.map((s) => {
                    const diff = s.offset !== 0 && k !== 'lagna_deg' && k !== 'shift' && cmp(s) !== b
                    return <td key={s.offset} className={s.offset === 0 ? 'btt-given' : diff ? 'btt-diff' : ''}>{fn(s)}</td>
                  })}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="rc-note">{t('bts.note.dasha').replace('{y}', String(data.year_days))}</p>
      <p className="rc-note">{t('bts.note.method')}</p>
    </section>
  )
}
