/**
 * The Janm Patrika's readings, as running text (owner, 2026-12-14: "the interpretations need to be in texts like
 * interpretations in p9 software", and "the yogs and rins that are not in the kundli why show?").
 *
 * A heading per item and plain paragraphs under it, the way a printed interpretation reads. ONLY what this chart
 * has: the Yogs it forms, the doshas present (or running now), the rins whose condition it meets. A page with
 * nothing in it is left out. The builders are the simple view's (nature.js, walkthrough.js, findings.js,
 * doshas.js, lalkitab.js, ravansamhita.js, dashareading.js, areasummary.js), so their rules hold: a sensitive
 * passage is not printed, a text's words stay in quotes, our reading is labelled ours, references follow the switch.
 */
import { useEffect, useMemo, useState } from 'react'
import { yogaName } from './naming.js'
import { yogaNameIn } from './yogaHi.js'
import { buildNature } from './nature.js'
import { buildFindings, SENSITIVE } from './findings.js'
import { doshChecks, TIER } from './doshas.js'
import { rinChecks, LK_SOURCE } from './lalkitab.js'
import { rsYogs, RS_SOURCE } from './ravansamhita.js'
import { buildDashaReading } from './dashareading.js'
import { buildAreaSummary, KIND } from './areasummary.js'
import { loadLagnaPhal } from './lagnaphal/index.js'

// the planets in the patrika's own order, Surya first
const ORDER9 = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'rahu', 'ketu']
const isSensitive = (s) => SENSITIVE.en.test(String(s || '')) || SENSITIVE.hi.test(String(s || ''))
// Drop a leading verse-number label ("20-22. ") the extraction sometimes keeps (as YogaPanel does).
const effectText = (t) => String(t || '').replace(/^\d+\s*[-–]?\s*\d*\.\s*/, '')
const sentence = (s) => { const t = String(s || '').trim(); return t && !/[.!?।”"]$/.test(t) ? t + '.' : t }

/** One item: a heading and its paragraphs. */
const Item = ({ head, sub, children }) => (
  <div className="jpt-item">
    <h4 className="jpt-h">{head}{sub ? <span className="jpt-sub"> · {sub}</span> : null}</h4>
    {children}
  </div>
)
const Lead = ({ children }) => <i className="jpt-lead">{children} </i>
const Cite = ({ refs, children }) => (refs && children ? <span className="jpt-cite"> ({children})</span> : null)

export default function PatrikaText({ chart, namer, refs, dated, transit, L, W, Page, planets }) {
  const c = dated ? chart : { ...chart, dasha: undefined }
  const analysis = chart.analysis && !chart.analysis.error ? chart.analysis : null

  // the Bhrigu-tradition readings per Lagn (areasummary's `placement`), loaded as AreaSummary does
  const [phal, setPhal] = useState({ lagna: null, data: null })
  const lagna = chart.lagna_rasi
  useEffect(() => {
    let live = true
    loadLagnaPhal(lagna).then((data) => { if (live) setPhal({ lagna, data }) }).catch(() => {})
    return () => { live = false }
  }, [lagna])
  const phalData = phal.lagna === lagna ? phal.data : null

  const nature = useMemo(() => { try { return buildNature(chart, undefined, L) } catch { return null } }, [chart, L])
  const findings = useMemo(() => { try { return buildFindings(c, namer) } catch { return null } }, [c.dasha, chart, namer.style])  // eslint-disable-line react-hooks/exhaustive-deps
  const dasha = useMemo(() => { try { return dated ? buildDashaReading(chart, namer) : null } catch { return null } }, [chart, dated, namer.style])  // eslint-disable-line react-hooks/exhaustive-deps
  const areas = useMemo(() => {
    try { return findings ? buildAreaSummary(c, findings, namer, Date.now(), phalData) : null } catch { return null }
  }, [findings, phalData])  // eslint-disable-line react-hooks/exhaustive-deps

  const yogs = ((analysis && analysis.yogas && !analysis.yogas.error && analysis.yogas.detected) || [])
  const ravan = useMemo(() => { try { return rsYogs(chart).filter((y) => y.status === 'met') } catch { return [] } }, [chart])
  const doshas = useMemo(() => {
    try { return doshChecks(c, dated ? transit : null).filter((d) => d.status === 'met' || d.status === 'cancelled') } catch { return [] }
  }, [chart, dated, transit])  // eslint-disable-line react-hooks/exhaustive-deps
  const rins = rinChecks(chart).filter((r) => r.met)
  const sign = (i) => (L === 'hi' ? namer.rasi(i) : `${namer.rasi(i)} (${namer.rasiEnglish(i)})`)

  /* 1. nature: the Lagn, the Moon's sign, the birth Nakshatr, as the texts describe them */
  const natureHead = (g) => (g.factor === 'lagna' ? `${W('Lagn', 'लग्न')}: ${sign(g.sign)}`
    : g.factor === 'moon' ? `${W('Moon sign', 'चंद्र राशि')}: ${sign(g.sign)}`
      : `${W('Birth Nakshatr', 'जन्म नक्षत्र')}: ${namer.nakshatra({ name: g.name }) || g.name || ''}`)
  const naturePage = nature && nature.groups.some((g) => g.blocks.length) && (
    <Page sa="लग्नादिफलम्" sub={W('Nature and temperament, as the texts describe it', 'स्वभाव और प्रकृति, ग्रंथों के शब्दों में')} className="jp-read jpt">
      <p className="jpt-note">{W('A family patrika also carries Sanskrit verses of phal for the tithi, vaar, nakshatr, yog, karan, Lagn and each planet. They are not printed yet, because their edition is not registered here.', 'पारिवारिक पत्रिका में तिथि, वार, नक्षत्र, योग, करण, लग्न और हर ग्रह के फल के संस्कृत श्लोक भी होते हैं। उनका संस्करण यहाँ दर्ज नहीं है, इसलिए वे अभी नहीं छपे।')}</p>
      {nature.groups.filter((g) => g.blocks.length).map((g) => (
        <Item key={g.factor} head={natureHead(g)}>
          {g.factor === 'moon' && g.blocks.some((b) => b.id === 'moon') && (
            <p className="jpt-note">{W('The description of a rising sign is applied to the Moon’s sign as well.', 'लग्न की राशि का वर्णन चंद्र की राशि पर भी लागू किया जाता है।')}</p>
          )}
          {g.blocks.map((b) => (b.hidden
            ? <p key={b.id} className="jpt-note">{W('One passage here speaks of a death or a loss. It is not printed.', 'यहाँ एक अंश मृत्यु या हानि की बात करता है। वह छापा नहीं गया।')}</p>
            : <p key={b.id}><Lead>{W('The text says:', 'ग्रंथ कहता है:')}</Lead>{sentence(b.lines.map((x) => x.text).join('; '))}<Cite refs={refs}>{b.attr}</Cite></p>))}
        </Item>
      ))}
      <p className="jpt-note">{W('These old texts describe a type of person by one factor each. They are not a verdict on you.', 'ये पुराने ग्रंथ एक-एक कारक से व्यक्ति का प्रकार बताते हैं। यह आप पर निर्णय नहीं है।')}</p>
    </Page>
  )

  /* 2. each planet: where it sits and what it rules, then the texts' passages on that placement */
  const byGraha = {}
  for (const f of (findings && findings.findings) || []) if (f.kind === 'graha') byGraha[f.graha] = f
  const planetPage = planets.length > 0 && (
    <Page sa="ग्रहफलम्" sub={W('Each planet: its place, and what the texts say of it', 'हर ग्रह: उसकी स्थिति, और ग्रंथ उसके बारे में क्या कहते हैं')} className="jp-read jpt">
      {[...planets].sort((a, b) => ORDER9.indexOf(a.key.slice(6)) - ORDER9.indexOf(b.key.slice(6))).map((s) => {
        const key = s.key.replace('graha_', '')
        const texts = ((byGraha[key] && byGraha[key].texts) || [])
        const shown = texts.filter((t) => !t.held && !isSensitive(t.says))
        const held = texts.length - shown.length
        return (
          <Item key={s.key} head={s.title[L]}>
            <p>{s.lines[L].join(' ')}</p>
            {shown.map((t, i) => (
              <p key={i}>
                {t.applies && <Lead>{t.applies[L]}</Lead>}
                “{effectText(t.says)}”
                <Cite refs={refs}>{[t.cite, t.source && t.source.translator && `tr. ${t.source.translator}`].filter(Boolean).join(', ')}</Cite>
              </p>
            ))}
            {held > 0 && <p className="jpt-note">{(held > 1
              ? W(`${held} more passages on this placement speak of a death, a lifespan or a loss. They are not printed.`, `इस स्थिति पर ${held} और अंश मृत्यु, आयु या हानि की बात करते हैं। वे छापे नहीं गए।`)
              : W('One more passage on this placement speaks of a death, a lifespan or a loss. It is not printed.', 'इस स्थिति पर एक और अंश मृत्यु, आयु या हानि की बात करता है। वह छापा नहीं गया।'))}</p>}
          </Item>
        )
      })}
    </Page>
  )

  /* 3. the Yogs this chart forms (classical, then Ravan Samhita's) */
  const yogPage = (yogs.length > 0 || ravan.length > 0) && (
    <Page sa="योगफलम्" sub={W('The Yogs formed in this chart', 'इस कुंडली में बने योग')} className="jp-read jpt">
      {yogs.map((y) => (
        <Item key={y.name} head={yogaNameIn(y.name, L, yogaName(y.name))}>
          {isSensitive(y.effect)
            ? <p className="jpt-note">{W('The text’s result for this Yog speaks of a death, a lifespan or a loss. It is not printed.', 'इस योग का ग्रंथोक्त फल मृत्यु, आयु या हानि की बात करता है। वह छापा नहीं गया।')}</p>
            : <p><Lead>{W('The text says:', 'ग्रंथ कहता है:')}</Lead>“{effectText(y.effect)}”<Cite refs={refs}>{y.citation}</Cite></p>}
          {y.strength && !y.strength.fructifies && !/balakramat/.test(y.strength.role || '') && (
            <p className="jpt-note">{W('The planet this Yog depends on is not strong enough here. By the text’s rule, the Yog does not give its result.', 'जिस ग्रह पर यह योग टिका है, वह यहाँ पर्याप्त बली नहीं है। ग्रंथ के नियम से यह योग अपना फल नहीं देता।')}</p>
          )}
        </Item>
      ))}
      {ravan.map((y) => (
        <Item key={y.id} head={y.name[L] + (y.form ? ` (${y.form[L]})` : '')} sub={W('Ravan Samhita', 'रावण संहिता')}>
          <p>{y.chart[L]}{y.extra ? ' ' + y.extra[L] : ''}</p>
          <p><Lead>{W('The book says:', 'पुस्तक कहती है:')}</Lead>{y.effect[L]}<Cite refs={refs}>{(L === 'hi' ? 'पृ.' : 'p.') + y.p}</Cite></p>
        </Item>
      ))}
      {ravan.length > 0 && refs && <p className="jpt-note">{RS_SOURCE[L]}</p>}
    </Page>
  )

  /* 4. the popular doshas present in this chart, or running now */
  const doshPage = doshas.length > 0 && (
    <Page sa="दोषविचारः" sub={W('The doshas present in this chart, or running now', 'इस कुंडली में उपस्थित, या अभी चल रहे दोष')} className="jp-read jpt">
      {doshas.map((d) => (
        <Item key={d.id} head={d.name[L]} sub={TIER[d.tier][L]}>
          {d.status === 'cancelled' && <p className="jpt-note">{W('The pattern is present, but its own rule cancels it.', 'योग है, पर उसका अपना नियम उसे भंग करता है।')}</p>}
          {d.lines && <p>{d.lines[L].join(' ')}</p>}
          {d.dates && <p>{d.dates[L].join(' ')}</p>}
          <p>{d.note[L]}{d.extraNote ? ' ' + d.extraNote[L] : ''}<Cite refs={refs}>{d.cite}</Cite></p>
        </Item>
      ))}
    </Page>
  )

  /* 5. the Lal Kitab rins whose condition this chart meets */
  const rinPage = rins.length > 0 && (
    <Page sa="ऋणविचारः" sub={W('Rin in Lal Kitab (1952): the conditions this chart meets', 'लाल किताब (1952) में ऋण: इस कुंडली में पूरी होने वाली शर्तें')} className="jp-read jpt">
      {rins.map((r) => (
        <Item key={r.id} head={W('Pitri-rin', 'पितृ-ऋण')}>
          <p>{r.rule[L]}<Cite refs={refs}>{(L === 'hi' ? 'पृ.' : 'p.') + r.p}</Cite></p>
          <p>{r.chart[L]}</p>
        </Item>
      ))}
      <p className="jpt-note">{LK_SOURCE[L]}</p>
    </Page>
  )

  /* 6. the Dasha reading: what runs now and what comes next */
  const dashaPage = dasha && dasha.rows && dasha.rows.length > 0 && (
    <Page sa="दशाफलम्" sub={W('The Dasha reading: now and next', 'दशा फल: अभी और आगे')} className="jp-read jpt">
      {dasha.rows.map((r, i) => (
        <Item key={i} head={r.title[L]} sub={r.span[L]}>
          <p>{r.brings[L]} {r.verdict && r.verdict.line ? r.verdict.line[L] : ''}</p>
        </Item>
      ))}
      {dasha.rule && (
        <p><Lead>{W('The rule the text gives:', 'ग्रंथ का नियम:')}</Lead>“{dasha.rule.verse}”<Cite refs={refs}>{dasha.rule.cite}</Cite></p>
      )}
      {dasha.changes && dasha.changes[L].length > 0 && (
        <Item head={W('What changes', 'क्या बदलता है')}>
          {dasha.changes[L].map((x, i) => <p key={i}>{x}</p>)}
        </Item>
      )}
      {dasha.notes && dasha.notes[L].length > 0 && (
        <Item head={W('Notes', 'टिप्पणियाँ')} sub={W('our reading', 'हमारा पाठ')}>
          {dasha.notes[L].map((x, i) => <p key={i}>{x}</p>)}
        </Item>
      )}
    </Page>
  )

  /* 7. life, area by area. A line that points elsewhere on the site is left out here. */
  const areaPage = areas && areas.length > 0 && (
    <Page sa="भावफलम्" sub={W('Life, area by area', 'जीवन, क्षेत्र-दर-क्षेत्र')} className="jp-read jpt">
      {areas.map((A) => (
        <Item key={A.key} head={A.label[L]}>
          {A.paras.filter((p) => !(p.kind === 'text' && !p.cite)).map((p, i) => (
            <p key={i}>
              {p.kind !== 'chart' && KIND[p.kind] && <Lead>{KIND[p.kind][L]}:</Lead>}
              {p[L]}
              {(p.kind === 'text' || p.kind === 'rendered' || p.kind === 'dated') && <Cite refs={refs}>{[p.cite, p.source && p.source.translator].filter(Boolean).join(', ')}</Cite>}
            </p>
          ))}
        </Item>
      ))}
      <p className="jpt-note">{W('A chart shows tendencies, not fixed events. The texts’ words are theirs. How the factors lean is our reading.', 'कुंडली प्रवृत्ति दिखाती है, तय घटनाएँ नहीं। ग्रंथों के शब्द उनके हैं। बातें किस ओर झुकती हैं, यह हमारी व्याख्या है।')}</p>
    </Page>
  )

  return <>{naturePage}{planetPage}{yogPage}{doshPage}{rinPage}{dashaPage}{areaPage}</>
}
