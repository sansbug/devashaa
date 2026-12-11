/**
 * Two more sets of planetary states: Deeptadi and Lajjitadi.
 *
 * BPHS ch.45 vv.7-29 (api/lajjitadi.py). The conditions overlap and the text
 * ranks none above another, so every state a planet meets is listed with the
 * reason. The passages are the translator's words, whole. A verse on a loss in
 * the family or on private conduct is counted, never quoted.
 */
import Cite from './Cite.jsx'
import { useLang } from './LangContext.jsx'

export default function LajjitadiPanel({ data, namer }) {
  const { t } = useLang()
  if (!data || data.error || !data.deeptadi || !data.lajjitadi) return null
  const dp = data.deeptadi
  const lj = data.lajjitadi
  const src = `${data.source?.text}, tr. ${data.source?.translator}`
  const why = (w) => t(`lz.why.${w.c}`).replace('{g}', w.g ? namer.grahaKey(w.g) : '')
  const states = (row) => (
    row.states.length === 0
      ? <span className="up-unc">{t('lz.none')}</span>
      : (
        <ul className="lz-states">
          {row.states.map((s) => (
            <li key={s.key}>
              <strong>{t(`lz.state.${s.key}`)}</strong>
              <span className="up-unc"> · {s.why.map(why).join(' · ')}</span>
            </li>
          ))}
        </ul>
      )
  )
  const table = (rows, withHouse) => (
    <div className="mp-scroll">
      <table className="mp-table up-table lz-table">
        <thead>
          <tr>
            <th>{t('lz.col.planet')}</th>
            {withHouse && <th className="num">{t('lz.col.house')}</th>}
            <th>{t('lz.col.states')}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.graha}>
              <td className="mp-graha">{namer.grahaKey(r.graha)}</td>
              {withHouse && <td className="num">{r.house}</td>}
              <td>{states(r)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
  const names = (list) => list.map((g) => namer.grahaKey(g)).join(', ')
  const holders = (key) => names(lj.rows.filter((r) => r.states.some((s) => s.key === key)).map((r) => r.graha))
  const withheld = Object.keys(lj.withheld || {}).length + (lj.withheld_rules || []).length
  const fx = (lj.order || []).filter((k) => lj.effects && lj.effects[k])

  return (
    <section className="table-panel up-panel" id="rg-lajjitadi" aria-label={t('lz.title')}>
      <h3>{t('lz.title')}</h3>
      <p className="up-note">{t('lz.lead')}</p>

      <h4 className="mp-sub">{t('lz.lajjitadi.title')}</h4>
      {table(lj.rows, true)}
      <blockquote className="up-text">{lj.text}</blockquote>
      <Cite className="src" detail={`${src}\n${lj.citation}`}>ch.45 vv.11-18</Cite>

      {fx.length > 0 && (
        <>
          <h4 className="mp-sub">{t('lz.effects.title')}</h4>
          <ul className="up-list">
            {fx.map((k) => (
              <li key={k}>
                <p className="up-why">{t(`lz.state.${k}`)}: {holders(k)}</p>
                <blockquote className="up-text">{lj.effects[k].text}</blockquote>
                <Cite className="src" detail={`${src}\n${lj.effects[k].citation}`}>ch.45 v.{lj.effects[k].verses}</Cite>
              </li>
            ))}
            {(lj.house_rules || []).map((h) => (
              <li key={h.verses}>
                <p className="up-why">{names(h.grahas)}</p>
                <blockquote className="up-text">{h.text}</blockquote>
                <Cite className="src" detail={`${src}\n${h.citation}`}>ch.45 v.{h.verses}</Cite>
              </li>
            ))}
          </ul>
          <h4 className="mp-sub">{t('lz.caution.title')}</h4>
          <blockquote className="up-text">{lj.caution.rule}</blockquote>
          <Cite className="src" detail={`${src}\n${lj.caution.citation}`}>ch.45 vv.{lj.caution.verses}</Cite>
        </>
      )}
      {withheld > 0 && <p className="up-note">{t('lz.note.withheld').replace('{n}', withheld)}</p>}

      <h4 className="mp-sub">{t('lz.deeptadi.title')}</h4>
      {table(dp.rows, false)}
      <blockquote className="up-text">{dp.text}</blockquote>
      <Cite className="src" detail={`${src}\n${dp.citation}`}>ch.45 vv.7-10</Cite>

      <p className="up-note">{t('lz.note.all')}</p>
      <p className="up-note">{t('lz.note.kopa')}</p>
      <p className="up-note">{t('lz.note.terms')}</p>
      <p className="up-note">{t('lz.note.nodes')}</p>
    </section>
  )
}
