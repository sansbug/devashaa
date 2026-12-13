// Yogs from modern authors (api/modern_yogas.py). A tier of their own: never in the classical Yog list.
import { useLang } from './LangContext.jsx'

export default function ModernYogas({ data, namer, refs }) {
  const { t } = useLang()
  if (!data || data.error || !data.yogas) return null
  const g = (k) => namer.grahaKey(k)
  return (
    <section className="table-panel" id="rg-modernyogas">
      <h3>{t('my.title')}</h3>
      <p className="up-note">{t('my.lead')}</p>
      {data.yogas.map((y) => (
        <div key={y.key} className="nb-planet">
          <h4>{t(`my.${y.key}.name`)}{': '}{y.present ? t('my.present') : t('my.absent')}</h4>
          <p className="up-note">{t(`my.${y.key}.condition`)}</p>
          <table className="lk-table">
            <thead><tr><th>{t('my.col.check')}</th><th>{t('my.col.chart')}</th><th>{t('nb.col.met')}</th></tr></thead>
            <tbody>
              <tr>
                <td>{t('my.guru_rules')}</td>
                <td>{y.jupiter_rules.length ? y.jupiter_rules.join(', ') : t('my.none')}</td>
                <td><strong>{y.jupiter_rules.length ? t('nb.met') : t('nb.not_met')}</strong></td>
              </tr>
              {y.lords.map((r) => (
                <tr key={r.planet}>
                  <td>{t('my.lord_of').replace('{planet}', g(r.planet)).replace('{houses}', r.houses.join(', '))}</td>
                  <td>{r.from_moon ? t('nb.from_moon').replace('{n}', r.from_moon) : t('my.is_moon')}</td>
                  <td><strong>{r.in_kendra ? t('nb.met') : t('nb.not_met')}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
          {y.present && <p className="up-note">{t(`my.${y.key}.result`)}</p>}
          <p className="up-note">{t(`my.${y.key}.name_note`)}</p>
          {refs && <p className="src">{y.citation}</p>}
        </div>
      ))}
    </section>
  )
}
