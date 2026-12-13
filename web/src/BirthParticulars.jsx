// Birth particulars and the Hindu calendar at birth (api/birth_particulars.py).
// Clock and calendar arithmetic only: no reading is drawn from any line here.
import { useLang } from './LangContext.jsx'

const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']
const hm = (stamp) => (stamp || '').slice(11)
const gh = (g) => (g ? `${g.ghati}:${String(g.pala).padStart(2, '0')}:${String(g.vipala).padStart(2, '0')}` : '')

export default function BirthParticulars({ data, date, namer }) {
  const { t, lang } = useLang()
  if (!data || data.error) return null
  const nm = (x) => (lang === 'hi' ? x.name_hi : x.name)
  const day = (stamp) => (stamp && stamp.slice(0, 10) !== date ? ` (${stamp.slice(8, 10)}/${stamp.slice(5, 7)})` : '')
  const ends = (x) => `${hm(x.ends)}${day(x.ends)}`
  const paksha = (p) => t(`bp.paksha.${p}`)
  const tithi = (x) => `${paksha(x.paksha)} ${nm(x)}`
  const limb = (key, label, name) => {
    const L = data[key]
    return [
      [t('bp.at_sunrise').replace('{x}', label), name(L.at_sunrise)],
      [t('bp.ends').replace('{x}', label), `${ends(L.at_sunrise)} · ${gh(L.at_sunrise.ends_ghatis)} ${t('bp.ghatis')}`],
      [t('bp.at_birth').replace('{x}', label), name(L.at_birth)],
    ]
  }
  const left = [
    [t('bp.weekday'), t(`bp.day.${DAYS[data.weekday]}`)],
    [t('bp.ishtkaal'), `${gh(data.ishtkaal)} ${t('bp.ghatis')}`],
    [t('bp.sunrise'), `${hm(data.sunrise)}${day(data.sunrise)}`],
    [t('bp.sunset'), `${hm(data.sunset)}${day(data.sunset)}`],
    [t('bp.next_sunrise'), `${hm(data.next_sunrise)}${day(data.next_sunrise)}`],
    [t('bp.zone'), data.zone_offset],
    [t('bp.utc'), `${hm(data.utc)}${day(data.utc)}`],
    [t('bp.lmt_corr'), data.lmt_correction],
    [t('bp.lmt'), data.local_mean_time],
    [t('bp.sidereal'), data.sidereal_time],
    [t('bp.western'), lang === 'hi' ? namer.rasiFull(data.western_sun_sign) : data.western_sun_sign_name],
  ]
  const right = [
    [t('bp.vikram_c'), data.years.vikram_chaitradi],
    [t('bp.vikram_k'), data.years.vikram_kartikadi],
    [t('bp.saka'), data.years.saka],
    [t('bp.month_p'), nm(data.month.purnimanta) + (data.month.adhika ? ` (${t('bp.adhika')})` : '')],
    [t('bp.month_a'), nm(data.month.amanta) + (data.month.adhika ? ` (${t('bp.adhika')})` : '')],
    [t('bp.ayana'), `${t(`bp.ayana.${data.ayana}`)} · ${t(`bp.gola.${data.gola}`)}`],
    [t('bp.season'), t(`bp.season.${data.season}`)],
    [t('bp.paksha'), paksha(data.paksha)],
    ...limb('tithi', t('bp.tithi'), tithi),
    ...limb('nakshatra', t('bp.nakshatra'), nm),
    ...limb('yoga', t('bp.yoga'), nm),
    ...limb('karana', t('bp.karana'), nm),
  ]
  const table = (rows) => (
    <table className="lk-table bp-table">
      <tbody>{rows.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}</tbody>
    </table>
  )
  const g = data.geometric
  return (
    <section className="table-panel bp-panel" id="rg-birthparticulars">
      <h3>{t('bp.title')}</h3>
      <div className="bp-cols">
        <div><h4>{t('bp.h.birth')}</h4>{table(left)}</div>
        <div><h4>{t('bp.h.calendar')}</h4>{table(right)}</div>
      </div>
      <p className="up-note">{t('bp.note.day')}</p>
      <p className="up-note">{t('bp.note.sunrise')}</p>
      {g && (
        <p className="up-note">
          {t('bp.note.geometric').replace('{rise}', hm(g.sunrise)).replace('{set}', hm(g.sunset)).replace('{ishta}', gh(g.ishtkaal))}
        </p>
      )}
      <p className="up-note">{t('bp.note.month')}</p>
      <p className="up-note">{t('bp.note.season')}</p>
    </section>
  )
}
