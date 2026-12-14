/**
 * Classical concordance — readings from classical Sanskrit texts OTHER than BPHS,
 * on their own `classical` provenance tier and NEVER blended with Parāśara. Each is
 * a cited, dated, adaptation-classified rendering — not a fated prediction. See
 * docs/classical-sources-policy.md.
 *
 * Two axes, each a concordance whose `sources` list is the point of comparison:
 *   • planet-in-sign  (data.readings)       — Sārāvalī + Bṛhat Jātaka
 *   • planet-in-house (data.house_readings)  — Sārāvalī Ch.30 + Bṛhat Jātaka Ch.20
 *                                              + Phaladīpikā + Chamatkāra Cintāmaṇi
 *   • planet aspected by planet (data.aspect_readings) — Sārāvalī chs 22-29
 *   • planet by dignity (data.dignity_readings, data.dignity_counts) — Sārāvalī ch.45
 */
import { useState } from 'react'
import Cite from './Cite.jsx'
import { useLang } from './LangContext.jsx'

// The §5 content-classes → i18n key for the badge label (docs/classical-sources-policy.md).
const CLASS_KEY = {
  caste: 'classical.class.caste', gender: 'classical.class.gender',
  slavery: 'classical.class.slavery', occupation: 'classical.class.occupation',
  health: 'classical.class.health', archaic: 'classical.class.archaic',
}

/** The historical-context badge (policy §5): flags a reading that touches dated
 *  social content, and on tap explains how it was handled. Chrome is localized;
 *  the adaptation action/note come pre-localized from the API (ADAPT_HI). */
function HistoricalBadge({ adaptation, date }) {
  const { t } = useLang()
  const cls = (adaptation?.classes || []).filter((c) => c && c !== 'clean')
  if (!cls.length) return null
  const labels = cls.map((c) => (CLASS_KEY[c] ? t(CLASS_KEY[c], c) : c)).join(' · ')
  const detail =
    `${t('classical.hist.detailLead', 'Historical material')} (${date}). ` +
    `${t('classical.hist.detailTouches', 'This reading touches:')} ${labels}. ` +
    `${t('classical.hist.detailNote', 'Shown for completeness, not as a judgement. It is handled per our adaptation policy:')} ` +
    `${adaptation.action}. ${adaptation.note || ''}`
  return (
    <Cite className="src cl-hist" detail={detail}>
      ⧗ {t('classical.hist.prefix', 'historical')} — {labels}
    </Cite>
  )
}

/** One source's cited, adapted line — shared by the sign and house axes. */
function SourceLine({ s }) {
  const { t } = useLang()
  const [asked, setAsked] = useState(false)
  return (
    <div className="cl-source">
      <div className="cl-src-head">
        <span className="cl-tier">{s.source.tier}</span>
        <strong className="cl-src-name">{s.source.text}</strong>
        <strong className="cl-src-plain">{t('classical.plainName', 'Classical reading')}</strong>
        <span className="cl-src-meta">{s.source.author} · {s.source.date}</span>
        <Cite
          className="src"
          detail={`${s.source.text} — ${s.source.author} (${s.source.date}); ` +
                  `tr. ${s.source.translator}. ${s.citation}. Confidence: ${s.confidence}.`}
        >{s.citation}</Cite>
      </div>
      {s.sensitive && !asked ? (
        <p className="cl-gist">
          {t('classical.held', 'This passage speaks of a death, a short life or the loss of a loved one. It is shown whole, and only when you ask.')}{' '}
          <button type="button" className="sv-link" onClick={() => setAsked(true)}>{t('classical.showWhole', 'Show the whole passage')}</button>
        </p>
      ) : <p className="cl-gist">{s.gist}</p>}
      <HistoricalBadge adaptation={s.adaptation} date={s.source.date} />
    </div>
  )
}

export default function ClassicalPanel({ data, namer }) {
  const { t } = useLang()
  const signReadings = (data && !data.error && data.readings) || []
  const houseReadings = (data && !data.error && data.house_readings) || []
  const aspectReadings = (data && !data.error && data.aspect_readings) || []
  const dignityReadings = (data && !data.error && data.dignity_readings) || []
  const dignityCounts = (data && !data.error && data.dignity_counts) || []
  const DIG = {
    exalted: t('classical.dig.exalted', 'sign of exaltation'), moolatrikona: t('classical.dig.moolatrikona', 'Mul-Trikon'),
    own: t('classical.dig.own', 'own sign'), friend: t('classical.dig.friend', 'a friend\u2019s sign'),
    debilitated: t('classical.dig.debilitated', 'sign of fall'), enemy: t('classical.dig.enemy', 'an enemy\u2019s sign'),
  }
  if (!signReadings.length && !houseReadings.length && !aspectReadings.length && !dignityReadings.length) return null
  return (
    <section className="table-panel classical-panel" id="rg-classical">
      <h3>{t('classical.title', 'Classical sources')}</h3>

      {signReadings.length > 0 && (
        <>
          {data.note && <p className="rc-note">{data.note}</p>}
          {signReadings.map((r) => (
            <div className="cl-reading" key={`sign-${r.graha}-${r.sign}`}>
              <h4 className="cl-place">
                {namer.grahaKey(r.graha)} {t('classical.in', 'in')} {namer.rasiFull(r.sign)}
              </h4>
              {r.sources.map((s, i) => <SourceLine key={i} s={s} />)}
            </div>
          ))}
          {data.coverage && <p className="cl-coverage">{data.coverage}</p>}
        </>
      )}

      {houseReadings.length > 0 && (
        <div className="cl-house-axis">
          <h4 className="cl-axis-title">{t('classical.houseTitle', 'Planet-in-house (bhāva)')}</h4>
          {data.house_note && <p className="rc-note">{data.house_note}</p>}
          {data.house_caveat && (
            <p className="rc-note">{t('classical.caveatLead', 'One of these texts adds a rule of its own.')} {data.house_caveat.text} <span className="cl-src-name">({data.house_caveat.citation})</span></p>
          )}
          {houseReadings.map((r) => (
            <div className="cl-reading" key={`house-${r.graha}-${r.house}`}>
              <h4 className="cl-place">
                {namer.grahaKey(r.graha)} · {t('classical.bhava', 'bhāva')} {r.house}
              </h4>
              {r.sources.map((s, i) => <SourceLine key={i} s={s} />)}
            </div>
          ))}
        </div>
      )}

      {aspectReadings.length > 0 && (
        <div className="cl-house-axis">
          <h4 className="cl-axis-title">{t('classical.aspectTitle', 'A planet aspected by another')}</h4>
          {data.aspect_note && <p className="rc-note">{data.aspect_note}</p>}
          {data.moon_aspect_note && aspectReadings.some((r) => r.graha === 'moon') && (
            <p className="rc-note">{t('classical.moonAspectLead', 'The text adds a condition for the Moon.')} {data.moon_aspect_note.text} <span className="cl-src-name">({data.moon_aspect_note.citation})</span></p>
          )}
          {aspectReadings.map((r) => (
            <div className="cl-reading" key={`asp-${r.graha}-${r.aspector}`}>
              <h4 className="cl-place">
                {namer.grahaKey(r.graha)} {t('classical.in', 'in')} {namer.rasiFull(r.sign)} · {t('classical.aspectedBy', 'aspected by')} {namer.grahaKey(r.aspector)}
              </h4>
              {r.sources.map((s, i) => <SourceLine key={i} s={s} />)}
            </div>
          ))}
        </div>
      )}

      {dignityReadings.length > 0 && (
        <div className="cl-house-axis">
          <h4 className="cl-axis-title">{t('classical.dignityTitle', 'A planet by the standing of its sign')}</h4>
          {data.dignity_note && <p className="rc-note">{data.dignity_note}</p>}
          {data.navamsa_note && (
            <p className="rc-note">{data.navamsa_note.text} <span className="cl-src-name">({data.navamsa_note.citation})</span></p>
          )}
          {dignityReadings.map((r) => (
            <div className="cl-reading" key={`dig-${r.graha}-${r.state}`}>
              <h4 className="cl-place">
                {namer.grahaKey(r.graha)} {t('classical.in', 'in')} {namer.rasiFull(r.sign)} · {DIG[r.state] || r.state}
              </h4>
              {r.sources.map((s, i) => <SourceLine key={i} s={s} />)}
            </div>
          ))}
          {dignityCounts.map((r) => (
            <div className="cl-reading" key={`digc-${r.state}`}>
              <h4 className="cl-place">
                {r.count} {t('classical.dignityCount', 'planets, each in')} {DIG[r.state] || r.state}: {r.grahas.map((k) => namer.grahaKey(k)).join(', ')}
              </h4>
              {r.sources.map((s, i) => <SourceLine key={i} s={s} />)}
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
