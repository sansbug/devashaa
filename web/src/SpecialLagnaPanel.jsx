/**
 * Special Lagns: Bhava Lagn, Hora Lagn and Ghati Lagn.
 *
 * BPHS ch.5 vv.1-9 (api/special_lagna.py). The places and the house counts are
 * the verses' method. The chapter states no result for them, so none is shown.
 * A Lagn whose sign depends on which sunrise is meant is marked and gets no
 * house count.
 */
import Cite from './Cite.jsx'
import { useLang } from './LangContext.jsx'

const COLS = ['lagna', 'bhava', 'hora', 'ghati']
const ORDER = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'rahu', 'ketu']
const dm = (d) => {
  const total = Math.round(d * 60)
  return `${Math.floor(total / 60)}°${String(total % 60).padStart(2, '0')}′`
}

export default function SpecialLagnaPanel({ data, namer }) {
  const { t, lang } = useLang()
  if (!data || data.error || !Array.isArray(data.points)) return null
  const hi = lang === 'hi'
  const nm = (p) => (hi ? p.name_hi : p.name)
  const src = `${data.source?.text}, tr. ${data.source?.translator}`
  const byKey = Object.fromEntries(data.points.map((p) => [p.key, p]))
  const head = (c) => (c === 'lagna' ? t('sl.col.lagna') : nm(byKey[c]))

  return (
    <section className="table-panel up-panel" id="rg-speciallagna" aria-label={t('sl.title')}>
      <h3>{t('sl.title')}</h3>
      <p className="rc-note">{t('sl.lead')}</p>

      <div className="mp-scroll">
        <table className="mp-table up-table">
          <thead>
            <tr>
              <th>{t('sl.col.point')}</th>
              <th>{t('sl.col.place')}</th>
              <th>{t('sl.col.speed')}</th>
            </tr>
          </thead>
          <tbody>
            {data.points.map((p) => (
              <tr key={p.key}>
                <td className="mp-graha">
                  {nm(p)}{' '}
                  <Cite className="src" detail={`${src}\n${p.citation}`}>{p.citation.replace(/^.*(ch\.5 vv\.[\d-]+).*$/, '$1')}</Cite>
                </td>
                <td>
                  {namer.rasiFull(p.rasi)} {dm(p.degree)}
                  {p.uncertain && (
                    <span className="up-unc"> · {t('sl.or')} {namer.rasiFull(p.alt_rasi)}</span>
                  )}
                </td>
                <td>{t(`sl.speed.${p.key}`)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h4 className="mp-sub">{t('sl.houses')}</h4>
      <div className="mp-scroll">
        <table className="mp-table up-table">
          <thead>
            <tr>
              <th>{t('sl.col.planet')}</th>
              {COLS.map((c) => <th className="num" key={c}>{head(c)}</th>)}
            </tr>
          </thead>
          <tbody>
            {ORDER.filter((g) => data.houses && data.houses[g]).map((g) => (
              <tr key={g}>
                <td className="mp-graha">{namer.grahaKey(g)}</td>
                {COLS.map((c) => <td className="num" key={c}>{data.houses[g][c] ?? '–'}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {data.use && (
        <>
          <h4 className="mp-sub">{t('sl.use.title')}</h4>
          <blockquote className="up-text">{data.use.text}</blockquote>
          <Cite className="src" detail={`${src}\n${data.use.citation}`}>ch.5 v.{data.use.verses}</Cite>
        </>
      )}

      <p className="up-note">{t('sl.note.noresult')}</p>
      <p className="up-note">{t('sl.note.time')}</p>
      <p className="up-note">{t('sl.note.sunrise')}</p>
    </section>
  )
}
