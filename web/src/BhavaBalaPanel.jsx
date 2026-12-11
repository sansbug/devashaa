/**
 * Bhava Bala: the strength of each house.
 *
 * BPHS ch.27 vv.26-31 (api/bhava_bala.py). Five parts and the verse's own sum.
 * The text gives a house no pass mark, so the table shows numbers and no verdict.
 */
import Cite from './Cite.jsx'
import { useLang } from './LangContext.jsx'

const n0 = (v) => (v === null || v === undefined ? '–' : Math.round(v))
const signed = (v) => (v === null || v === undefined ? '–' : (Math.round(v) > 0 ? `+${Math.round(v)}` : `${Math.round(v)}`))

export default function BhavaBalaPanel({ data, namer }) {
  const { t } = useLang()
  if (!data || data.error || !Array.isArray(data.houses)) return null
  const rows = data.houses
  const moved = rows.flatMap((r) => (r.occupant_moved || []).map((m) => ({ ...m, house: r.house })))
  const scorpio = (data.not_applied || []).includes('scorpio_rising')

  return (
    <section className="table-panel up-panel" id="rg-bhavabala" aria-label={t('bb.title')}>
      <h3>{t('bb.title')}</h3>
      <p className="up-note">{t('bb.lead')}</p>
      <Cite className="src" detail={data.source}>ch.27 vv.26-31</Cite>

      <div className="mp-scroll">
        <table className="mp-table up-table">
          <thead>
            <tr>
              <th>{t('bb.col.house')}</th>
              <th>{t('bb.col.sign')}</th>
              <th>{t('bb.col.lord')}</th>
              <th className="num">{t('bb.col.lordstrength')}</th>
              <th className="num">{t('bb.col.direction')}</th>
              <th className="num">{t('bb.col.aspects')}</th>
              <th className="num">{t('bb.col.occupants')}</th>
              <th className="num">{t('bb.col.daynight')}</th>
              <th className="num">{t('bb.col.total')}</th>
              <th className="num">{t('bb.col.rupa')}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.house}>
                <td className="mp-graha">{r.house}</td>
                <td>{namer.rasiFull(r.rasi)}</td>
                <td>{namer.grahaKey(r.lord)}</td>
                <td className="num">{n0(r.lord_strength)}</td>
                <td className="num">{n0(r.direction)}</td>
                <td className="num">{signed(r.aspects)}</td>
                <td className="num">{r.occupants ? signed(r.occupants) : '0'}</td>
                <td className="num">{r.day_night === null || r.day_night === undefined ? '–' : n0(r.day_night)}</td>
                <td className="num"><strong>{n0(r.total)}</strong></td>
                <td className="num">{r.rupa === null || r.rupa === undefined ? '–' : r.rupa.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="up-note">{t('bb.note.unit')}</p>
      <p className="up-note">{t('bb.note.parts')}</p>
      <p className="up-note">{t('bb.note.noverdict')}</p>
      <p className="up-note">{t('bb.note.middles')}</p>
      <p className="up-note">{t('bb.note.twilight')}</p>
      {data.birth === 'uncertain' && <p className="up-note">{t('bb.note.uncertain')}</p>}
      {scorpio && <p className="up-note">{t('bb.note.scorpio')}</p>}
      {moved.map((m) => (
        <p className="up-note" key={m.graha}>
          {t('bb.note.moved').replace('{g}', namer.grahaKey(m.graha)).replace('{a}', m.house).replace('{b}', m.chalit_house)}
        </p>
      ))}
    </section>
  )
}
