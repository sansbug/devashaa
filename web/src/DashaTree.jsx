/**
 * Viṁśottarī daśā — collapsible Mahā → Antar → Pratyantar tree.
 *
 * The period running *now* is flagged is_current by the API at every level, so
 * each node defaults open when it is current: the tree auto-drills to today's
 * running Mahā › Antar › Pratyantar on first render.
 */
import { useState, useEffect } from 'react'
import DashaTimeline from './DashaTimeline.jsx'
import DashaBoard from './DashaBoard.jsx'
import { useLang } from './LangContext.jsx'
import { API } from './config.js'

function fmtYears(y, yearDays) {
  const monthDays = yearDays / 12
  const totalDays = y * yearDays
  const yy = Math.floor(totalDays / yearDays)
  const rem = totalDays - yy * yearDays
  const mm = Math.floor(rem / monthDays)
  const dd = Math.round(rem - mm * monthDays)
  return [yy && `${yy}y`, mm && `${mm}m`, dd && `${dd}d`].filter(Boolean).join(' ') || '0d'
}

function DashaNode({ node, nameOf, yearDays, yogini, signName }) {
  const [open, setOpen] = useState(node.is_current)
  const { t } = useLang()
  const hasSub = node.sub && node.sub.length > 0
  // Yogini: the period is the Yogini's; her planet is shown beside her name.
  const label = signName && node.sign != null ? signName(node.sign) : yogini ? `${node.lord_name} · ${nameOf(node.lord) || node.lord}` : (nameOf(node.lord) || node.lord_name)

  return (
    <div className={`d-node lvl-${node.level}${node.is_current ? ' current' : ''}`}>
      <button
        type="button"
        className="d-row"
        onClick={() => hasSub && setOpen((o) => !o)}
        aria-expanded={hasSub ? open : undefined}
      >
        <span className="d-toggle">{hasSub ? (open ? '▾' : '▸') : '·'}</span>
        <span className="d-lord">{label}</span>
        <span className="d-dates">{node.start} → {node.end}</span>
        <span className="d-dur">{fmtYears(node.years, yearDays)}</span>
        {node.is_current && <span className="d-now">{t('dt.node.now')}</span>}
      </button>
      {open && hasSub && (
        <div className="d-children">
          {node.sub.map((s, i) => (
            <DashaNode key={i} node={s} nameOf={nameOf} yearDays={yearDays} yogini={yogini} signName={signName} />
          ))}
        </div>
      )}
    </div>
  )
}

/**
 * The four states of BPHS Vol II ch.47 vv.5-6. Not a scale — the verse names
 * two branches and nothing in between, so `not stated` is the honest result for
 * any placement it does not name, and it is usually the commonest outcome.
 */
function DashaLegend() {
  const { t } = useLang()
  return (
    <p className="dt-legend">
      <span className="dt-key"><span className="dt-swatch v-favourable" /> {t('dt.legend.favourable')}</span>
      <span className="dt-key"><span className="dt-swatch v-adverse" /> {t('dt.legend.adverse')}</span>
      <span className="dt-key"><span className="dt-swatch v-contested" /> {t('dt.legend.both_stated')}</span>
      <span className="dt-key"><span className="dt-swatch v-not_stated" /> {t('dt.legend.no_stated_verdict')}</span>
      <br />
      {t('dt.legend.prose')}
    </p>
  )
}

export default function DashaTree({
  dasha, chartMeta, nameOf = () => null, verdicts, positions, lagna, namer, chart, refs,
}) {
  const [systemKey, setSystemKey] = useState('vimshottari')
  // ch.52-60's conditions for whichever mahādaśā the timeline is showing.
  // Fetched per mahādaśā rather than with the chart: the whole 81-cell matrix
  // with its quoted ślokas is ~650 KB, one mahādaśā's slice is a fraction.
  const [antarMaha, setAntarMaha] = useState(null)
  const [antarCells, setAntarCells] = useState(null)
  const [data, setData] = useState(dasha)   // {default_year_days, variants}
  const [variant, setVariant] = useState('360')
  const [loading, setLoading] = useState(false)
  const { t, lang } = useLang()

  useEffect(() => {
    if (!antarMaha || !positions || lagna === undefined || lagna === null) return
    let cancelled = false
    fetch(`${API}/api/antardasa`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ maha_lord: antarMaha, positions, lagna, lang }),
    })
      .then((r) => r.json())
      .then((j) => { if (!cancelled) setAntarCells(j.error ? null : j.cells) })
      .catch(() => { if (!cancelled) setAntarCells(null) })
    return () => { cancelled = true }
  }, [antarMaha, positions, lagna, lang])

  // A fresh chart resets to the (precomputed) Viṁśottarī that came with it.
  useEffect(() => {
    setSystemKey('vimshottari')
    setData(dasha)
    if (dasha && !dasha.error) setVariant(String(dasha.default_year_days).replace('.0', ''))
  }, [dasha])

  // Non-default systems are fetched on demand from the Moon-nakṣatra data the
  // chart already carries — no full recompute.
  useEffect(() => {
    if (systemKey === 'vimshottari') { setData(dasha); return }
    let cancelled = false
    setLoading(true)
    fetch(`${API}/api/dasha`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ system: systemKey, ...chartMeta, positions, lagna }),
    })
      .then((r) => r.json())
      .then((d) => { if (!cancelled) setData(d) })
      .catch(() => { if (!cancelled) setData({ error: t('dt.error.fetch_failed') }) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [systemKey, dasha, chartMeta])

  if (!dasha) return null
  if (dasha.error) return <div className="error">{dasha.error}</div>

  const systems = dasha.available_systems || []
  if (data.error) return <div className="error">{data.error}</div>
  const tree = data.variants[variant] || Object.values(data.variants)[0]

  // Walk the is_current chain for the summary line.
  const chain = []
  let list = tree.mahadashas
  while (list) {
    const cur = list.find((n) => n.is_current)
    if (!cur) break
    chain.push(cur)
    list = cur.sub
  }

  // Kala Chakra is a Dasha of signs: its periods are named by sign.
  const kc = tree.kalachakra
  const ch = tree.chara
  const dg = tree.drig
  const signs = kc || tree.sign_dasha
  const signName = (i) => (namer ? namer.rasiFull(i) : String(i + 1))

  return (
    <div className="dasha">
      <div className="dasha-controls">
        <span className="d-label">{t('dt.controls.system')}</span>
        <select
          className="dasha-select"
          value={systemKey}
          onChange={(e) => setSystemKey(e.target.value)}
        >
          {systems.map((s) => (
            <option key={s.key} value={s.key} title={s.applicability}>
              {s.total_years ? `${s.name} · ${s.total_years}y` : s.name}
            </option>
          ))}
        </select>
        {loading && <span className="d-loading">{t('dt.loading')}</span>}

        <span className="d-label" style={{ marginLeft: 'auto' }}>{t('dt.controls.year')}</span>
        <button
          type="button"
          className={variant === '360' ? 'on' : ''}
          onClick={() => setVariant('360')}
          title={t('dt.title.360')}
        >
          360 · BPHS
        </button>
        <button
          type="button"
          className={variant === '365.25' ? 'on' : ''}
          onClick={() => setVariant('365.25')}
          title={t('dt.title.365')}
        >
          {t('dt.button.365_modern')}
        </button>
      </div>

      {/* The system / balance / running-now summary that used to sit here is
          now carried by the timeline's own chips (DashaTimeline), once. */}
      {kc && (
        <div className="kc-facts" id="rg-kalachakra">
          <p className="up-note">
            {t('kc.pada').replace('{pada}', kc.pada).replace('{chart}', t(`kc.chart.${kc.chart}`))}{' '}
            {t('kc.row')} <strong>{kc.row.map(signName).join(' → ')}</strong>.
          </p>
          <p className="up-note">
            {t('kc.deha')} <strong>{signName(kc.deha)}</strong>. {t('kc.jeeva')} <strong>{signName(kc.jeeva)}</strong>. {t('kc.dj_note')}
          </p>
          <p className="up-note">{t('kc.antar')}</p>
          {kc.row_repeats_from && (
            <p className="up-note">{t('kc.repeat').replace('{date}', kc.row_repeats_from.slice(0, 10))}</p>
          )}
          <p className="up-note">{t('kc.sensitive')}</p>
        </div>
      )}
      {ch && (
        <div className="kc-facts" id="rg-chara">
          <p className="up-note">
            {t('chp.order').replace('{ninth}', signName(ch.ninth)).replace('{way}', t(`chp.way.${ch.direction}`))}
          </p>
          <table className="lk-table">
            <thead><tr><th>{t('chp.col.sign')}</th><th>{t('chp.col.lord')}</th><th>{t('chp.col.in')}</th><th>{t('chp.col.count')}</th><th>{t('chp.col.years')}</th></tr></thead>
            <tbody>
              {ch.rows.map((r) => (
                <tr key={r.sign}>
                  <td>{signName(r.sign)}</td>
                  <td>{nameOf(r.lord) || r.lord}</td>
                  <td>{signName(r.lord_sign)}</td>
                  <td>{r.counted == null ? t('chp.own') : `${r.counted} ${t(`chp.dir.${r.count_direction}`)}`}</td>
                  <td>{r.years}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="up-note">{t('chp.rule')}</p>
          {ch.own_sign_carried.length > 0 && (
            <p className="up-note">{t('chp.own_note').replace('{signs}', ch.own_sign_carried.map(signName).join(', '))}</p>
          )}
          {ch.exaltation_clause.length > 0 && (
            <p className="up-note">{t('chp.exalt').replace('{signs}', ch.exaltation_clause.map((c) => `${signName(c.sign)} (${c.change > 0 ? '+1' : '−1'})`).join(', '))}</p>
          )}
          <p className="up-note">{t('chp.antar')}</p>
          {ch.antar_from_seventh.length > 0 && (
            <p className="up-note">{t('chp.seventh').replace('{signs}', ch.antar_from_seventh.map(signName).join(', '))}</p>
          )}
        </div>
      )}
      {dg && (
        <div className="kc-facts" id="rg-drig">
          <p className="up-note">{t('drg.lead')}</p>
          <table className="lk-table">
            <thead><tr><th>{t('drg.col.house')}</th><th>{t('drg.col.sign')}</th><th>{t('drg.col.aspects')}</th></tr></thead>
            <tbody>
              {dg.groups.map((g) => (
                <tr key={g.house}>
                  <td>{g.house}</td>
                  <td>{signName(g.sign)}</td>
                  <td>{g.aspects.map(signName).join(' → ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="up-note">{t('drg.years')}</p>
          {dg.repeated.length > 0 && (
            <p className="up-note">{t('drg.repeat').replace('{twice}', dg.repeated.map(signName).join(', ')).replace('{never}', dg.missing.map(signName).join(', '))}</p>
          )}
          <p className="up-note">{t('drg.other')}</p>
          <p className="up-note">{t('chp.antar')}</p>
        </div>
      )}
      {/* A Dasha of planets: the board (owner, 2026-12-14). A Dasha of signs keeps the timeline. */}
      {!signs && (
        <DashaBoard
          tree={tree}
          chart={chart}
          refs={refs}
          namer={namer}
          nameOf={(k) => {
            const planet = nameOf(k) || k
            if (tree.system_key !== 'yogini') return planet
            const y = (tree.mahadashas.find((m) => m.lord === k) || {}).lord_name
            return y ? `${y} · ${planet}` : planet
          }}
          birthMs={chartMeta?.jd_ut ? (chartMeta.jd_ut - 2440587.5) * 86400000 : undefined}
        />
      )}
      {signs && <DashaTimeline
        dasha={tree}
        namer={{ node: signs ? (n) => signName(n.sign) : undefined, grahaKey: (k) => {
          const planet = nameOf(k) || k
          if (tree.system_key !== 'yogini') return planet
          const y = (tree.mahadashas.find((m) => m.lord === k) || {}).lord_name
          return y ? `${y} · ${planet}` : planet
        } }}
        verdictOf={verdicts && !signs ? (lord) => verdicts[lord] : undefined}
        conditionsOf={antarCells && !signs ? (lord) => antarCells[lord] : undefined}
        onMahaChange={setAntarMaha}
        /* Birth instant, for age. JD(UT) -> epoch ms. Deliberately NOT derived
           from mahadashas[0].start, which is the NOTIONAL Dasha start and
           precedes birth by the elapsed part of the janma Nakshatr. */
        birthMs={chartMeta?.jd_ut ? (chartMeta.jd_ut - 2440587.5) * 86400000 : undefined}
        legend={verdicts && !signs ? <DashaLegend /> : null}
      />}

      <details className="db-list">
        <summary>{t('db.list')}</summary>
      <div className="dasha-tree">
        {tree.mahadashas.map((m, i) => (
          <DashaNode key={i} node={m} nameOf={nameOf} yearDays={tree.year_days} yogini={tree.system_key === 'yogini'} signName={signs ? signName : undefined} />
        ))}
      </div>
      </details>
      {lang === 'hi' ? (
      <p className="dasha-note">
        तिथियाँ जन्म स्थान के स्थानीय समय में ({tree.timezone})। <span className="src">{tree.system}, {tree.citation} के अनुसार। </span>कैलेंडर पर तिथियों के लिए {tree.year_system} वर्ष।
      </p>
      ) : (
      <p className="dasha-note">
        Dates in birth-place local time ({tree.timezone}). <span className="src">{tree.system} per{' '}
        {tree.citation}. </span>{tree.year_system} year for calendar projection.
      </p>
      )}
    </div>
  )
}
