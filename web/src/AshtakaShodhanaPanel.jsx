/**
 * The Ashtakavarga reductions and the Pinda.
 *
 * BPHS Vol II chs 67-69 (api/ashtaka_shodhana.py). Each planet's points by sign,
 * the two reductions, and the three sums. The uses of the sums (chs 70-72) are
 * about lifespan and losses and are kept out, so the table shows numbers only.
 */
import Cite from './Cite.jsx'
import { useLang } from './LangContext.jsx'

const SIGNS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]

export default function AshtakaShodhanaPanel({ data, namer }) {
  const { t } = useLang()
  if (!data || data.error || !data.rows) return null
  const order = (data.order || []).filter((g) => data.rows[g])
  const steps = [['before', 'as.step.before'], ['trikona', 'as.step.trikona'], ['ekadhipatya', 'as.step.ekadhipatya']]

  return (
    <section className="table-panel up-panel" id="rg-ashtakashodhana" aria-label={t('as.title')}>
      <h3>{t('as.title')}</h3>
      <p className="up-note">{t('as.lead')}</p>
      <Cite className="src" detail={data.source}>Vol II chs 67-69</Cite>

      <div className="mp-scroll">
        <table className="mp-table up-table">
          <thead>
            <tr>
              <th>{t('as.col.planet')}</th>
              <th>{t('as.col.step')}</th>
              {SIGNS.map((s) => <th key={s} className="num" title={namer.rasiFull(s)}>{namer.rasiAbbr(s)}</th>)}
            </tr>
          </thead>
          <tbody>
            {order.flatMap((g) => steps.map(([key, label], i) => (
              <tr key={`${g}-${key}`}>
                <td className="mp-graha">{i === 0 ? namer.grahaKey(g) : ''}</td>
                <td>{t(label)}</td>
                {SIGNS.map((s) => {
                  const v = data.rows[g][key][s]
                  const occ = (data.occupied || []).includes(s)
                  return <td key={s} className="num">{key === 'ekadhipatya' && v > 0 ? <strong>{v}</strong> : v}{i === 0 && occ ? '•' : ''}</td>
                })}
              </tr>
            )))}
          </tbody>
        </table>
      </div>
      <p className="up-note">{t('as.note.dot')}</p>

      <h4>{t('as.pinda.title')}</h4>
      <p className="up-note">{t('as.pinda.lead')}</p>
      <div className="mp-scroll">
        <table className="mp-table up-table">
          <thead>
            <tr>
              <th>{t('as.col.planet')}</th>
              <th className="num">{t('as.col.rasi')}</th>
              <th className="num">{t('as.col.graha')}</th>
              <th className="num">{t('as.col.yoga')}</th>
              {data.lagna_fork && <th className="num">{t('as.col.lagna')}</th>}
              {data.virgo_fork && <th className="num">{t('as.col.virgo')}</th>}
            </tr>
          </thead>
          <tbody>
            {order.map((g) => {
              const r = data.rows[g]
              return (
                <tr key={g}>
                  <td className="mp-graha">{namer.grahaKey(g)}</td>
                  <td className="num">{r.rasi_pinda}</td>
                  <td className="num">{r.graha_pinda}</td>
                  <td className="num"><strong>{r.yoga_pinda}</strong></td>
                  {data.lagna_fork && <td className="num">{r.with_lagna ? r.with_lagna.yoga_pinda : '–'}</td>}
                  {data.virgo_fork && <td className="num">{r.virgo_5 ? r.virgo_5.yoga_pinda : '–'}</td>}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {data.lagna_fork && <p className="up-note">{data.note_lagna}</p>}
      {data.virgo_fork && <p className="up-note">{data.note_virgo}</p>}
      <p className="up-note">{t('as.note.use')}</p>
    </section>
  )
}
