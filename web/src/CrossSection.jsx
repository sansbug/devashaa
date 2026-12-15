// Kundli Milan, section 6: what each chart brings to the other (crosschart.js). OUR reading, labelled: no text
// gives a cross-chart rule. Planets of one chart laid on the houses of the other. No score, no net.
import { buildCross, crossLines, CROSS_TEXT as T, houseName, houseTopic } from './crosschart.js'

export default function CrossSection({ cb, cg, L, N, who, cite }) {
  const x = buildCross(cb, cg)
  if (!x.a || !x.b) return null
  const t = (o) => o[L === 'hi' ? 'hi' : 'en']
  const cell = (inn, asp) => {
    const parts = [...inn.map((k) => `${N.grahaKey(k)} (${t(T.sits)})`), ...asp.map((k) => `${N.grahaKey(k)} (${t(T.aspect)})`)]
    return parts.length ? parts.join(', ') : '·'
  }
  // The picture (owner, 2026-12-15: "shown graphically ... which planet/house bring good or bad"): one tile a house.
  // Green chips are the partner's benefics, red chips the partner's malefics. A filled chip sits in the house,
  // an outlined chip with an arrow aspects it. Each chip also carries + or −, so colour is never the only cue.
  const Chip = ({ k, kind, asp }) => (
    <span className={`cx-pl cx-pl-${kind}${asp ? ' cx-pl-asp' : ''}`} title={`${N.grahaKey(k)}: ${t(asp ? T.aspect : T.sits)}`}>
      <i aria-hidden="true">{kind === 'ben' ? '+' : '−'}{asp ? '→' : ''}</i>{N.grahaKey(k)}
    </span>
  )
  const HouseMap = ({ o }) => (
    <div className="cx-map" role="list">
      {o.rows.map((r) => {
        const p = r.partner, any = p.benIn.length + p.benAsp.length + p.malIn.length + p.malAsp.length > 0
        return (
          <div key={r.house} role="listitem" className={`cx-tile cx-t-${r.state}${r.strained ? ' cx-t-strained' : ''}`}>
            <div className="cx-tile-head"><b>{r.house}</b><span>{houseTopic(r.house, L)}</span>{r.luck && <em title={t(T.luckTag)}>★</em>}</div>
            {r.strained && <div className="cx-tile-own">{t(T.strain)}: {[...r.own.malIn, ...r.own.malAsp].map((k) => N.grahaKey(k)).join(', ')}</div>}
            <div className="cx-tile-pl">
              {p.benIn.map((k) => <Chip key={`bi${k}`} k={k} kind="ben" />)}
              {p.benAsp.map((k) => <Chip key={`ba${k}`} k={k} kind="ben" asp />)}
              {p.malIn.map((k) => <Chip key={`mi${k}`} k={k} kind="mal" />)}
              {p.malAsp.map((k) => <Chip key={`ma${k}`} k={k} kind="mal" asp />)}
              {!any && <span className="cx-tile-none">·</span>}
            </div>
            <div className="cx-tile-read">{t(T.state[r.state])}</div>
          </div>
        )
      })}
    </div>
  )
  const Block = ({ o, self, partner, label }) => {
    const s = crossLines(o, { L, N, self, partner })
    return (
      <div className="cx-block">
        <h5>{label}</h5>
        <HouseMap o={o} />
        <ul className="cx-sum">
          {s.luck.map((l, i) => <li key={`l${i}`} className="cx-luck">{l}</li>)}
          {s.strained.map((l, i) => <li key={`s${i}`}>{l}</li>)}
        </ul>
        {s.planets.length > 0 && (
          <ul className="km-ex">
            {s.planets.map((p) => (
              <li key={p.graha} className={`cx-${p.state}`}><span className="km-chip">{t(T.state[p.state])}</span>{p.lines.join(' ')}</li>
            ))}
          </ul>
        )}
        <details className="cx-all">
          <summary>{L === 'hi' ? 'सभी बारह भाव देखें' : 'See all twelve houses'}</summary>
          <table className="km-table cx-table">
            <thead><tr><th>{t(T.col.house)}</th><th>{t(T.col.own)}</th><th>{t(T.col.ben)}</th><th>{t(T.col.mal)}</th><th>{t(T.col.read)}</th></tr></thead>
            <tbody>
              {o.rows.map((r) => (
                <tr key={r.house} className={`cx-${r.state}${r.strained ? ' cx-strained' : ''}`}>
                  <th>{houseName(r.house, L)} <small>{N.rasi(r.sign)} · {houseTopic(r.house, L)}{r.luck ? ` · ${t(T.luckTag)}` : ''}</small></th>
                  <td data-l={t(T.col.own)}>{r.strained ? <><b className="cx-tag">{t(T.strain)}</b> {cell(r.own.malIn, r.own.malAsp)}</> : t(T.noStrain)}</td>
                  <td data-l={t(T.col.ben)}>{cell(r.partner.benIn, r.partner.benAsp)}</td>
                  <td data-l={t(T.col.mal)}>{cell(r.partner.malIn, r.partner.malAsp)}</td>
                  <td data-l={t(T.col.read)}><span className="km-chip">{t(T.state[r.state])}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </div>
    )
  }
  const Side = ({ k, self, partner }) => (
    <div className="cx-side">
      <h4>{L === 'hi' ? `${partner} के ग्रह ${self} की कुंडली पर` : `The planets of ${partner} on the chart of ${self}`}</h4>
      <Block o={x[k]} self={self} partner={partner} label={t(T.d1)} />
      {x.d9 && <Block o={x.d9[k]} self={self} partner={partner} label={t(T.d9)} />}
    </div>
  )
  return (
    <section className="km-sec cx">
      <h3>{t(T.title)} <small>{t(T.tag)}</small></h3>
      <p className="km-note">{t(T.basis)} {cite('BPHS ch.3 v.11, ch.26 vv.2-5, ch.11')}</p>
      <p className="km-small">{t(T.how)}</p>
      <p className="cx-legend">
        <span className="cx-pl cx-pl-ben"><i aria-hidden="true">+</i>{t(T.lg.benIn)}</span>
        <span className="cx-pl cx-pl-ben cx-pl-asp"><i aria-hidden="true">+→</i>{t(T.lg.benAsp)}</span>
        <span className="cx-pl cx-pl-mal"><i aria-hidden="true">−</i>{t(T.lg.malIn)}</span>
        <span className="cx-pl cx-pl-mal cx-pl-asp"><i aria-hidden="true">−→</i>{t(T.lg.malAsp)}</span>
        <span className="cx-lg-strain">{t(T.lg.strain)}</span>
        <span>★ {t(T.lg.luck)}</span>
      </p>
      <div className="km-two">
        <Side k="a" self={who('bride')} partner={who('groom')} />
        <Side k="b" self={who('groom')} partner={who('bride')} />
      </div>
      {x.d9 && <p className="km-small">{t(T.d9note)} {cite('BPHS ch.7 vv.1-5')}</p>}
      <p className="km-small">{t(T.limits)}</p>
    </section>
  )
}
