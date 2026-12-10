/**
 * The Yog and Rin tab (owner, 2026-12-08). Three parts:
 *   1. Yogs: the classical Yogs the chart forms (YogaPanel, each with its verse), then Ravan Samhita's Yogs
 *      checked on the chart (RavanYogs, words and checks in ravansamhita.js), labelled a modern compilation.
 *      Then the popular doshas (Doshas, doshas.js): each checked, each labelled by where its rule comes from.
 *   2. Rin: what Lal Kitab (1952) says about pitri-rin, and the two conditions it states, checked on the chart.
 *   3. Check a remedy: the charities the book lists as harmful for a placement, the give/take rule, the book's
 *      remedy kinds for each planet with pages, and what the book does not contain.
 * Nothing is prescribed or sold. The words and pages are in lalkitab.js; test_lalkitab.mjs pins them.
 */
import { useState } from 'react'
import { useLang } from './LangContext.jsx'
import YogaPanel from './YogaPanel.jsx'
import {
  LK_SOURCE, INTRO, RIN_FACTS, RIN_ABSENT, rinChecks, charityChecks, CHARITY_NOTE, CHARITY_PAGE,
  giveTake, GIVE_TAKE, PLANETS, NINE, GENERAL, RED_FLAGS, YOG_NOTE, planetName,
} from './lalkitab.js'
import { rsYogs, RS_SOURCE, RS_NOTE, RS_LEFT_OUT } from './ravansamhita.js'
import { doshChecks, DOSH_NOTE, TIER, SEARCHED } from './doshas.js'

const Pg = ({ p, l }) => <span className="lk-pg">{l === 'hi' ? 'पृ.' : 'p.'}{p}</span>

export default function YogRinPanel({ chart, namer, transit }) {
  const { lang } = useLang()
  const l = lang === 'hi' ? 'hi' : 'en'
  const W = (en, hi) => (l === 'hi' ? hi : en)
  const [planet, setPlanet] = useState('jupiter')
  const analysis = chart?.analysis && !chart.analysis.error ? chart.analysis : null
  const rins = rinChecks(chart)
  const charity = charityChecks(chart)
  const matched = charity.filter((c) => c.match)
  const gt = giveTake(chart)
  const P = PLANETS[planet]

  return (
    <>
      <section className="table-panel lk-panel">
        <h3>{W('Yog and Rin', 'योग और ऋण')}</h3>
        <div className="lk-intro">{INTRO[l].map((s) => <p key={s}>{s}</p>)}</div>
        <div className="lk-stats">
          <div className="lk-stat">
            <b>{analysis?.yogas?.detected?.length ?? 0}</b>
            <span>{W('classical Yogs in your chart', 'आपकी कुंडली के शास्त्रीय योग')}</span>
          </div>
          <div className={'lk-stat' + (rins.some((r) => r.met) ? ' warm' : '')}>
            <b>{rins.filter((r) => r.met).length} / {rins.length}</b>
            <span>{W('rin conditions of the book met', 'पुस्तक की ऋण-शर्तें पूरी')}</span>
          </div>
          <div className={'lk-stat' + (matched.length ? ' warm' : '')}>
            <b>{matched.length}</b>
            <span>{W('charities the book lists against your placements', 'आपकी स्थितियों के विरुद्ध पुस्तक में दान')}</span>
          </div>
        </div>
        <p className="src">{LK_SOURCE[l]}</p>
      </section>

      {/* 1. Yogs */}
      {analysis?.yogas && !analysis.yogas.error && (
        <>
          <p className="rc-note lk-yognote">{YOG_NOTE[l]}</p>
          <YogaPanel data={analysis.yogas} namer={namer} />
        </>
      )}
      <RavanYogs chart={chart} l={l} W={W} />
      <Doshas chart={chart} transit={transit} l={l} W={W} />

      {/* 2. Rin */}
      <section className="table-panel lk-panel">
        <h3>{W('Rin in Lal Kitab', 'लाल किताब में ऋण')}</h3>
        <ul className="lk-absent">{RIN_ABSENT[l].map((s) => <li key={s}>{s}</li>)}</ul>
        <h4 className="lk-h">{W('The conditions the book states, checked on your chart', 'पुस्तक की शर्तें, आपकी कुंडली पर जाँची हुई')}</h4>
        <div className="lk-checks">
          {rins.map((r) => (
            <div key={r.id} className={'lk-check ' + (r.met ? 'met' : 'not')}>
              <span className="lk-mark">{r.met ? W('Met', 'है') : W('Not met', 'नहीं')}</span>
              <div>
                <p>{r.rule[l]} <Pg p={r.p} l={l} /></p>
                <p className="lk-chart">{r.chart[l]}</p>
              </div>
            </div>
          ))}
        </div>
        <h4 className="lk-h">{W('What else the book says about rin', 'ऋण के बारे में पुस्तक और क्या कहती है')}</h4>
        <table className="lk-table">
          <tbody>
            {RIN_FACTS.map((f) => (
              <tr key={f.p + f.en}><td>{f[l]}</td><td className="lk-p"><Pg p={f.p} l={l} /></td></tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* 3. Check a remedy */}
      <section className="table-panel lk-panel">
        <h3>{W('Check a remedy against the book', 'किसी उपाय को पुस्तक से मिलाएँ')}</h3>
        <p className="rc-note">{W(
          'Someone may have advised you a remedy in Lal Kitab’s name. These lists show what the book itself contains, with its pages.',
          'किसी ने लाल किताब के नाम से आपको उपाय बताया हो सकता है। ये सूचियाँ दिखाती हैं कि पुस्तक में स्वयं क्या है, पृष्ठ सहित।')}</p>

        <h4 className="lk-h">{W('Often sold in the book’s name', 'पुस्तक के नाम से अक्सर बेचा जाता है')}</h4>
        <table className="lk-table lk-flags">
          <thead><tr><th>{W('Advice', 'सलाह')}</th><th>{W('What the 1952 book says', '1952 की पुस्तक क्या कहती है')}</th><th /></tr></thead>
          <tbody>
            {RED_FLAGS.map((f) => (
              <tr key={f.id}><td>{f[l]}</td><td>{f.book[l]}</td><td className="lk-p"><Pg p={f.p} l={l} /></td></tr>
            ))}
          </tbody>
        </table>

        <h4 className="lk-h">{W('Charity the book lists as harmful', 'दान जिसे पुस्तक हानिकर बताती है')} <Pg p={CHARITY_PAGE} l={l} /></h4>
        <div className="lk-intro">{CHARITY_NOTE[l].map((s) => <p key={s}>{s}</p>)}</div>
        <table className="lk-table">
          <thead><tr><th>{W('Charity', 'दान')}</th><th>{W('Listed against', 'किस स्थिति के लिए')}</th><th>{W('Your chart', 'आपकी कुंडली')}</th></tr></thead>
          <tbody>
            {charity.map((c) => (
              <tr key={c.id} className={c.match ? 'lk-hit' : ''}>
                <td>{c[l]}</td><td>{c.when[l]}</td>
                <td>{c.match ? W('Your placement', 'आपकी स्थिति') : '·'}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <h4 className="lk-h">{W('Giving and taking', 'देना और लेना')} <Pg p={GIVE_TAKE.p} l={l} /></h4>
        <p>{GIVE_TAKE.rule[l]}</p>
        <p className="lk-chart">
          {gt.give.length
            ? W(`Exalted in your chart: ${gt.give.map((k) => planetName(k, 'en')).join(', ')}.`, `आपकी कुंडली में उच्च: ${gt.give.map((k) => planetName(k, 'hi')).join(', ')}।`)
            : W('No planet is exalted in your chart.', 'आपकी कुंडली में कोई ग्रह उच्च नहीं है।')}
          {' '}
          {gt.take.length
            ? W(`Debilitated in your chart: ${gt.take.map((k) => planetName(k, 'en')).join(', ')}.`, `आपकी कुंडली में नीच: ${gt.take.map((k) => planetName(k, 'hi')).join(', ')}।`)
            : W('No planet is debilitated in your chart.', 'आपकी कुंडली में कोई ग्रह नीच नहीं है।')}
        </p>
        <p className="rc-note">{GIVE_TAKE.basis[l]}</p>

        <h4 className="lk-h">{W('Each planet: what the book contains', 'हर ग्रह: पुस्तक में क्या है')}</h4>
        <div className="graha-picker">
          {NINE.map((k) => (
            <button type="button" key={k} className={planet === k ? 'on' : ''} onClick={() => setPlanet(k)}>
              {namer ? namer.grahaKey(k) : planetName(k, l)}
            </button>
          ))}
        </div>
        <table className="lk-table">
          <thead><tr><th>{W('Kind of remedy in the book', 'पुस्तक में उपाय का प्रकार')}</th><th>{W('Pages', 'पृष्ठ')}</th></tr></thead>
          <tbody>
            {P.kinds.map((x) => <tr key={x.en}><td>{x[l]}</td><td className="lk-p"><Pg p={x.p} l={l} /></td></tr>)}
          </tbody>
        </table>
        <p className="lk-not"><b>{W('Not in these pages:', 'इन पृष्ठों में नहीं:')}</b> {P.not[l]} <Pg p={P.pages} l={l} /></p>
        <ul className="lk-general">
          {GENERAL.map((g) => <li key={g.en}>{g[l]} <Pg p={g.p} l={l} /></li>)}
        </ul>
      </section>

    </>
  )
}

const yName = (y, l) => y.name[l] + (y.form ? ` (${y.form[l]})` : '')

/** Ravan Samhita's Yogs on this chart: formed, partly checked, not formed, not checked. */
function RavanYogs({ chart, l, W }) {
  const all = rsYogs(chart)
  const met = all.filter((y) => y.status === 'met')
  const part = all.filter((y) => y.status === 'partial')
  const not = all.filter((y) => y.status === 'not')
  const unchecked = all.filter((y) => y.status === 'unchecked')
  return (
    <section className="table-panel lk-panel">
      <h3>{W('Ravan Samhita’s Yogs, checked on your chart', 'रावण संहिता के योग, आपकी कुंडली पर जाँचे हुए')}</h3>
      <div className="lk-intro">{RS_NOTE[l].map((s) => <p key={s}>{s}</p>)}</div>
      <div className="lk-stats">
        <div className="lk-stat"><b>{met.length}</b><span>{W('Yogs formed in your chart', 'आपकी कुंडली में बने योग')}</span></div>
        <div className="lk-stat"><b>{part.length}</b><span>{W('partly met, the rest not checkable', 'आंशिक, बाकी जाँच योग्य नहीं')}</span></div>
        <div className="lk-stat"><b>{met.length + part.length + not.length}</b><span>{W('conditions checked', 'शर्तें जाँची गईं')}</span></div>
        <div className="lk-stat"><b>{unchecked.length}</b><span>{W('not checked here', 'यहाँ नहीं जाँचे गए')}</span></div>
      </div>
      {met.length > 0 && (
        <div className="rs-cards">
          {met.map((y) => (
            <article key={y.id} className={'rs-card' + (y.care ? ' care' : '')}>
              <header>
                <b>{yName(y, l)}</b>
                {y.inClassical && <span className="rs-also">{W('also in the classical list', 'शास्त्रीय सूची में भी')}</span>}
                <Pg p={y.p} l={l} />
              </header>
              <p><span className="rs-label">{W('Condition', 'शर्त')}</span>{y.rule[l]}</p>
              <p className="lk-chart">{y.chart[l]}{y.extra ? ' ' + y.extra[l] : ''}</p>
              <p className="rs-eff"><span className="rs-label">{W('Result', 'फल')}</span>{y.effect[l]}</p>
            </article>
          ))}
        </div>
      )}
      {part.length > 0 && (
        <>
          <h4 className="lk-h">{W('Partly met', 'आंशिक रूप से')}</h4>
          <table className="lk-table">
            <tbody>
              {part.map((y) => (
                <tr key={y.id}>
                  <td><b>{yName(y, l)}</b></td>
                  <td>{y.rule[l]} {y.partialNote[l]}<div className="lk-chart rs-why">{y.chart[l]}</div></td>
                  <td className="lk-p"><Pg p={y.p} l={l} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
      <details className="rs-more">
        <summary>{W(`Checked and not formed (${not.length})`, `जाँचे गए, पर नहीं बने (${not.length})`)}</summary>
        <table className="lk-table">
          <tbody>
            {not.map((y) => <tr key={y.id}><td><b>{yName(y, l)}</b></td><td>{y.rule[l]}</td><td className="lk-p"><Pg p={y.p} l={l} /></td></tr>)}
          </tbody>
        </table>
      </details>
      <details className="rs-more">
        <summary>{W(`Not checked here (${unchecked.length})`, `यहाँ नहीं जाँचे गए (${unchecked.length})`)}</summary>
        <table className="lk-table">
          <tbody>
            {unchecked.map((y) => <tr key={y.id}><td><b>{yName(y, l)}</b></td><td>{y.rule[l]} {y.unchecked?.[l]}</td><td className="lk-p"><Pg p={y.p} l={l} /></td></tr>)}
          </tbody>
        </table>
        <p className="rc-note">{W('Left out on purpose:', 'जान-बूझकर छोड़ा गया:')}</p>
        <ul className="lk-general">{RS_LEFT_OUT[l].map((s) => <li key={s}>{s}</li>)}</ul>
      </details>
      <p className="src">{RS_SOURCE[l]}</p>
    </section>
  )
}

const STATUS = {
  met: { en: 'In your chart', hi: 'आपकी कुंडली में' },
  not: { en: 'Not in your chart', hi: 'आपकी कुंडली में नहीं' },
  cancelled: { en: 'Pattern present, cancelled by its own rule', hi: 'योग है, पर अपने ही नियम से भंग' },
  unchecked: { en: 'Not checked', hi: 'जाँचा नहीं गया' },
}
// Sade Sati, Dhaiya and the Shani, Rahu and Ketu Maha-Dashas are periods of time, not patterns of the birth chart.
const PERIOD = {
  met: { en: 'Running now', hi: 'अभी चल रही है' },
  not: { en: 'Not running now', hi: 'अभी नहीं चल रही' },
}

/** The popular doshas, each checked on the chart and labelled by its source tier. */
function Doshas({ chart, transit, l, W }) {
  const all = doshChecks(chart, transit)
  const isPeriod = (d) => !!(d.transit || d.dasha)
  const n = (st) => all.filter((d) => d.status === st && !isPeriod(d)).length
  const running = all.filter((d) => d.status === 'met' && isPeriod(d)).length
  return (
    <section className="table-panel lk-panel">
      <h3>{W('Popular doshas, checked on your chart', 'प्रचलित दोष, आपकी कुंडली पर जाँचे हुए')}</h3>
      <div className="lk-intro">{DOSH_NOTE[l].map((s) => <p key={s}>{s}</p>)}</div>
      <div className="lk-stats">
        <div className={'lk-stat' + (n('met') ? ' warm' : '')}><b>{n('met')}</b><span>{W('patterns in your chart', 'आपकी कुंडली में योग')}</span></div>
        <div className="lk-stat"><b>{n('cancelled')}</b><span>{W('present but cancelled by their own rule', 'हैं, पर अपने नियम से भंग')}</span></div>
        <div className="lk-stat"><b>{n('not')}</b><span>{W('not in your chart', 'आपकी कुंडली में नहीं')}</span></div>
        <div className="lk-stat"><b>{running}</b><span>{W('Shani, Rahu and Ketu periods running now', 'अभी चल रहे शनि, राहु और केतु के समय')}</span></div>
        <div className="lk-stat"><b>{all.filter((d) => d.tier === 'popular').length}</b><span>{W('with no source in our books', 'हमारे ग्रंथों में स्रोत नहीं')}</span></div>
      </div>
      <div className="rs-cards">
        {all.map((d) => (
          <article key={d.id} className={'rs-card ds-' + d.status}>
            <header>
              <b>{d.name[l]}</b>
              <span className={'ds-tier ' + d.tier}>{TIER[d.tier][l]}</span>
            </header>
            <p className="ds-status">{((d.transit || d.dasha) && PERIOD[d.status] ? PERIOD : STATUS)[d.status][l]}</p>
            <p><span className="rs-label">{W('Rule', 'नियम')}</span>{d.rule[l]}</p>
            {d.lines && <p className="lk-chart">{d.lines[l].join(' ')}</p>}
            {d.dates && <p className="lk-chart"><span className="rs-label">{W('Dates', 'तिथियाँ')}</span>{d.dates[l].join(' ')}</p>}
            {d.status === 'unchecked' && d.unchecked && <p className="lk-chart">{d.unchecked[l]}</p>}
            <p className="rs-why">{d.note[l]}{d.extraNote ? ' ' + d.extraNote[l] : ''}</p>
            {d.sensitive && (
              <details className="rs-more">
                <summary>{W('What the verse says (marriage)', 'श्लोक क्या कहता है (विवाह)')}</summary>
                <p className="rs-why">{d.sensitive[l]}</p>
              </details>
            )}
            {d.cite && <p className="src">{d.cite}</p>}
          </article>
        ))}
      </div>
      <p className="src">{SEARCHED[l]}</p>
    </section>
  )
}
