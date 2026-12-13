// The neecha-bhanga list (api/neecha_bhanga.py): for each debilitated planet, every registered
// condition for cancelling the debilitation, marked as met or not met. No rule is added here.
import { useLang } from './LangContext.jsx'

export default function NeechaBhanga({ data, namer, refs }) {
  const { t } = useLang()
  if (!data || data.error) return null
  const g = (k) => namer.grahaKey(k)
  const line = (k) => {
    const s = t(`nb.check.${k.id}`).replace('{by}', g(k.by)).replace('{with}', k.with ? g(k.with) : '')
    return k.reading === 'note' ? `${s} ${t('nb.reading.note')}` : s
  }
  const where = (k) => {
    if (k.id === 'lord_aspect') return k.holds && k.outside_6_8_12 ? t('nb.outside') : ''
    if (k.apart) return t('nb.apart').replace('{n}', k.apart)
    const parts = [t('nb.from_lagna').replace('{n}', k.house)]
    if (k.from_moon) parts.push(t('nb.from_moon').replace('{n}', k.from_moon))
    return parts.join(' · ')
  }
  return (
    <section className="table-panel" id="rg-neechabhanga">
      <h3>{t('nb.title')}</h3>
      <p className="up-note">{t('nb.lead')}</p>
      {data.planets.length === 0 && <p className="up-note"><strong>{t('nb.none')}</strong></p>}
      {data.planets.map((p) => (
        <div key={p.planet} className="nb-planet">
          <h4>{t('nb.planet').replace('{planet}', g(p.planet)).replace('{sign}', namer.rasiFull(p.sign)).replace('{n}', p.house)}</h4>
          <table className="lk-table">
            <thead><tr><th>{t('nb.col.condition')}</th><th>{t('nb.col.where')}</th><th>{t('nb.col.met')}</th>{refs && <th>{t('nb.col.verse')}</th>}</tr></thead>
            <tbody>
              {p.checks.map((k) => (
                <tr key={k.id}>
                  <td>{line(k)}</td>
                  <td>{where(k)}</td>
                  <td><strong>{k.holds ? t('nb.met') : t('nb.not_met')}</strong></td>
                  {refs && <td>7.{k.verse}</td>}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="up-note">{t('nb.count').replace('{n}', p.holding).replace('{of}', p.checks.length)}</p>
        </div>
      ))}
      <p className="up-note">{t('nb.nodes')}</p>
      <p className="up-note">{t('nb.unchecked')}</p>
      {refs && <p className="src">{data.citation}</p>}
    </section>
  )
}
