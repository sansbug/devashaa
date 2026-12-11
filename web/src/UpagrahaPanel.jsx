/**
 * Sub-planets (upagraha): Dhooma's group, Gulika's group and Pranapada.
 *
 * Places: BPHS ch.3 vv.61-74. House results: ch.25, each verse whole, in the
 * translator's words (api/upagraha.py). Nothing here is ours except the layout
 * and the notes marked as ours. A point whose house depends on the definition of
 * sunrise carries no result, and the panel says why. A verse on a lifespan or on
 * private conduct is counted, never quoted.
 */
import Cite from './Cite.jsx'
import { useLang } from './LangContext.jsx'

const GROUPS = ['dhooma', 'gulika', 'pranapada']
const dm = (d) => {
  const total = Math.round(d * 60)
  return `${Math.floor(total / 60)}°${String(total % 60).padStart(2, '0')}′`
}

export default function UpagrahaPanel({ data, namer }) {
  const { t, lang } = useLang()
  if (!data || data.error || !Array.isArray(data.points)) return null
  const hi = lang === 'hi'
  const nm = (p) => (hi ? p.name_hi : p.name)
  const fx = data.effects || {}
  const byKey = Object.fromEntries(data.points.map((p) => [p.key, p]))
  const withheld = (fx.withheld || []).length

  return (
    <section className="table-panel up-panel" id="rg-upagraha" aria-label={t('up.title')}>
      <h3>{t('up.title')}</h3>
      <p className="rc-note">{t('up.lead')}</p>

      <div className="mp-scroll">
        <table className="mp-table up-table">
          <thead>
            <tr>
              <th>{t('up.col.point')}</th>
              <th>{t('up.col.place')}</th>
              <th className="num">{t('up.col.house')}</th>
            </tr>
          </thead>
          {GROUPS.map((g) => (
            <tbody key={g}>
              <tr className="up-group"><th colSpan={3}>{t(`up.group.${g}`)}</th></tr>
              {data.points.filter((p) => p.group === g).map((p) => (
                <tr key={p.key}>
                  <td className="mp-graha">{nm(p)}</td>
                  <td>{namer.rasiFull(p.rasi)} {dm(p.degree)}</td>
                  <td className="num">
                    {p.house}
                    {p.uncertain && <span className="up-unc"> · {t('up.uncertainTag')}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>

      {(fx.matches || []).length > 0 && (
        <>
          <h4 className="mp-sub">{t('up.says')}</h4>
          <ul className="up-list">
            {fx.matches.map((m) => (
              <li key={m.key}>
                <p className="up-why">{hi ? m.why.hi : m.why.en}</p>
                <blockquote className="up-text">{m.text}</blockquote>
                <Cite className="src" detail={`${fx.source?.text}, tr. ${fx.source?.translator}\n${m.citation}`}>
                  ch.25 v.{m.verse}
                </Cite>
              </li>
            ))}
          </ul>
        </>
      )}

      {(fx.uncertain || []).map((u) => (
        <p className="up-note up-uncertain" key={u.key}>
          <strong>{byKey[u.key] ? nm(byKey[u.key]) : u.key}.</strong>{' '}
          {t('up.alt').replace('{a}', u.house).replace('{b}', u.alt_house)}{' '}
          {hi ? u.reason.hi : u.reason.en}
        </p>
      ))}

      {withheld > 0 && (
        <p className="up-note">
          {t(withheld === 1 ? 'up.withheld.one' : 'up.withheld.many').replace('{n}', withheld)}
        </p>
      )}

      {fx.caution && (
        <>
          <h4 className="mp-sub">{t('up.caution.title')}</h4>
          <blockquote className="up-text">{fx.caution.text}</blockquote>
          <Cite className="src" detail={fx.caution.citation}>ch.25 vv.86-87</Cite>
        </>
      )}

      <p className="up-note">{t('up.note.pranapada')}</p>
      <p className="up-note">{t('up.note.sunrise')}</p>
      <p className="up-note">{t('up.note.noresults')}</p>
    </section>
  )
}
