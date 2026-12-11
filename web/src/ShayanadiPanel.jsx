/**
 * The twelve states of a planet at birth (Shayanadi avastha).
 *
 * BPHS ch.45 vv.30-155: the calculation and each verse whole, in the translator's
 * words (api/shayanadi.py). Nothing here is ours except the layout and the notes.
 * A state that depends on which sunrise is meant, or on a planet sitting on a
 * Navamsa line, carries no result and the panel says why. A verse on private
 * conduct or on a loss in the family is counted, never quoted.
 */
import Cite from './Cite.jsx'
import { useLang } from './LangContext.jsx'

export default function ShayanadiPanel({ data, namer }) {
  const { t, lang } = useLang()
  if (!data || data.error || !Array.isArray(data.states)) return null
  const hi = lang === 'hi'
  const fx = data.effects || {}
  const src = `${fx.source?.text}, tr. ${fx.source?.translator}`
  const withheld = (fx.withheld || []).length
  const reasons = []
  for (const u of fx.uncertain || []) {
    if (!reasons.some((r) => r.kind === u.kind)) reasons.push(u)
  }
  const passage = (m, i) => (
    <li key={`${m.key}-${m.verse}-${i}`}>
      <p className="up-why">{hi ? m.why.hi : m.why.en}</p>
      <blockquote className="up-text">{m.text}</blockquote>
      <Cite className="src" detail={`${src}\n${m.citation}`}>ch.45 v.{m.verse}</Cite>
    </li>
  )

  return (
    <section className="table-panel up-panel" id="rg-shayanadi" aria-label={t('sh.title')}>
      <h3>{t('sh.title')}</h3>
      <p className="rc-note">{t('sh.lead')}</p>

      <div className="mp-scroll">
        <table className="mp-table up-table">
          <thead>
            <tr>
              <th>{t('sh.col.planet')}</th>
              <th>{t('sh.col.state')}</th>
              <th className="num">{t('sh.col.number')}</th>
            </tr>
          </thead>
          <tbody>
            {data.states.map((s) => (
              <tr key={s.key}>
                <td className="mp-graha">{namer.grahaKey(s.key)}</td>
                <td>
                  {hi ? s.name_hi : s.name}
                  {s.uncertain && <span className="up-unc"> · {t('sh.uncertainTag')}</span>}
                </td>
                <td className="num">{s.number}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {(fx.matches || []).length > 0 && (
        <>
          <h4 className="mp-sub">{t('sh.says')}</h4>
          <ul className="up-list">{fx.matches.map(passage)}</ul>
        </>
      )}

      {(fx.general || []).length > 0 && (
        <>
          <h4 className="mp-sub">{t('sh.general')}</h4>
          <ul className="up-list">{fx.general.map(passage)}</ul>
        </>
      )}

      {reasons.map((u) => (
        <p className="up-note up-uncertain" key={u.kind}>
          <strong>
            {(fx.uncertain || []).filter((x) => x.kind === u.kind).map((x) => namer.grahaKey(x.key)).join(', ')}.
          </strong>{' '}
          {hi ? u.reason.hi : u.reason.en}
        </p>
      ))}

      {withheld > 0 && (
        <p className="up-note">
          {t(withheld === 1 ? 'sh.withheld.one' : 'sh.withheld.many').replace('{n}', withheld)}
        </p>
      )}

      {(fx.caution || []).length > 0 && (
        <>
          <h4 className="mp-sub">{t('sh.caution.title')}</h4>
          {fx.caution.map((c) => (
            <div key={c.verses}>
              <blockquote className="up-text">{c.text}</blockquote>
              <Cite className="src" detail={`${src}\n${c.citation}`}>ch.45 vv.{c.verses}</Cite>
            </div>
          ))}
        </>
      )}

      <p className="up-note">{t('sh.note.whole')}</p>
      <p className="up-note">{t('sh.note.ghati')}</p>
      <p className="up-note">{t('sh.note.sub')}</p>
    </section>
  )
}
