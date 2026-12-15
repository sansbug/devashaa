// Kundli Milan, section 5: the ten Poruthams of Kalaprakasika ch.13 (api/porutham.py, in the /api/match answer as `porutham`).
// A separate South Indian method. The text gives no points: each Porutham has a status, and the text's own count is
// "agree in at least five". Nothing here is added to the Kootas. The results the text ties to a bad Ganam, Raashi or
// Rajju, and some named pairs, speak of a death or a loss: they are shown whole and only when the reader asks.

export default function PoruthamSection({ p, L, W, N, who, cite, Held }) {
  if (!p || p.error || !p.poruthams) return null
  const fill = (t) => String(t || '')
    .replace(/\{n:(\d+)\}/g, (_, i) => N.nakshatra({ name: p.nakshatras[Number(i)] }))
    .replace(/\{s:(\d+)\}/g, (_, i) => N.rasi(Number(i)))
    .replace(/\{g:([a-z]+)\}/g, (_, k) => N.grahaKey(k))
  const t = (x) => (x ? fill(x[L] || x.en) : '')
  const STATUS = {
    agrees: W('Agrees', 'सहमत'), middling: W('Middling', 'मध्यम'), not: W('Does not agree', 'सहमत नहीं'), undetermined: W('Not stated', 'नहीं कहा गया'),
    met: W('Met', 'पूरी'), not_met: W('Not met', 'पूरी नहीं'), left_out: W('Left out of the rule', 'नियम से बाहर'),
  }
  const name = (k) => p.poruthams.find((x) => x.key === k).name[L]
  const names = (ks) => ks.map(name).join(', ')
  const src = p.source
  const pairsOpen = p.star_rules.filter((s) => !s.sensitive)
  const pairsHeld = p.star_rules.filter((s) => s.sensitive)
  const Rule = ({ s }) => (
    <li className={s.status ? `km-ex-${s.status === 'left_out' ? 'undetermined' : s.status}` : ''}>
      {s.status && <span className="km-chip">{STATUS[s.status]}</span>}
      {t(s.says)} <i>{t(s.why)}</i> {cite(s.citation)}
      {s.flag && <p className="km-flag">⚠ {t(s.flag)}</p>}
    </li>
  )

  return (
    <section className="km-sec pr">
      <h3>{W('5. The ten Poruthams (South Indian matching)', '5. दस पोरुत्तम (दक्षिण भारतीय मिलान)')} <small>{W('Kalaprakasika, chapter 13', 'कालप्रकाशिका, अध्याय 13')}</small></h3>
      <p className="km-note">{W('This is a separate method from the eight Kootas of section 1. It is not added to them.', 'यह भाग 1 के अष्टकूट से अलग विधि है। इसे उनमें जोड़ा नहीं गया।')} {t(p.no_points)}
        {' '}{W('The wording is ours, after N.P. Subramania Iyer’s English translation of 1917.', 'शब्द हमारे हैं, एन.पी. सुब्रमण्य अय्यर के 1917 के अंग्रेज़ी अनुवाद के आधार पर।')}
        {' '}{cite(`${src.text} ch.${src.chapter}, ${src.translator}, ${src.edition}, pp.68-77`)}</p>

      <p className="km-hl">{W(`${p.agree_count} of the ten agree for ${who('bride')} and ${who('groom')}.`, `${who('bride')} और ${who('groom')} के लिए दस में से ${p.agree_count} सहमत हैं।`)}</p>
      <p>{t(p.five_rule)} {t(p.chief_rule)} {cite(`${src.text} ch.${src.chapter}, p.76`)}</p>
      <p className="km-small">
        {p.tally.middling.length > 0 && <>{W(`Middling: ${names(p.tally.middling)}.`, `मध्यम: ${names(p.tally.middling)}।`)} </>}
        {p.tally.undetermined.length > 0 && <>{W(`Not stated by the text for this pair: ${names(p.tally.undetermined)}.`, `इस जोड़ी के लिए ग्रंथ में नहीं कहा गया: ${names(p.tally.undetermined)}।`)} </>}
        {W('Only the ones marked “Agrees” are counted.', 'केवल “सहमत” वाले गिने गए हैं।')}
      </p>

      <ul className="km-ex pr-list">
        {p.poruthams.map((x) => (
          <li key={x.key} className={`pr-${x.status}`}>
            <p className="pr-head"><span className="km-chip">{STATUS[x.status]}</span><b>{x.name[L]}</b>{x.chief && <small className="pr-chief">{W('one of the five chief ones', 'पाँच मुख्य में से एक')}</small>}</p>
            <p><b>{t(x.why)}</b></p>
            <p className="km-small">{t(x.gist)} {cite(x.citation)}</p>
            {x.status === 'agrees' && <p className="km-small">{W(`The text says agreement here gives ${x.when_agrees.en}.`, `ग्रंथ कहता है कि यहाँ की सहमति ${x.when_agrees.hi} देती है।`)} {cite(`${src.text} ch.${src.chapter}, p.76`)}</p>}
            {x.flags.map((f, i) => <p key={i} className="km-flag">⚠ {t(f)}</p>)}
            {x.held && (
              <Held id={`pr-${x.key}`} text={<>{t(x.held)} {cite(x.citation)}</>}>
                {W('The text states results under this head that speak of a death or a loss. They are not shown unasked.', 'इस शीर्षक के नीचे ग्रंथ ऐसे फल कहता है जो मृत्यु या हानि की बात करते हैं। ये बिना पूछे नहीं दिखाए गए।')}
              </Held>
            )}
          </li>
        ))}
      </ul>

      {p.exceptions.length > 0 && (
        <>
          <h4>{W('The exceptions the text states', 'ग्रंथ के बताए अपवाद')}</h4>
          <p className="km-small">{W('No status above is changed by an exception. Each one is listed with its condition.', 'ऊपर की कोई स्थिति किसी अपवाद से नहीं बदली गई। हर अपवाद अपनी शर्त के साथ दिया है।')}</p>
          <ul className="km-ex">
            {p.exceptions.map((e, i) => (
              <li key={i} className={`km-ex-${e.status}`}>
                <span className="km-chip">{STATUS[e.status]}</span>
                <b>{names(e.applies_to)}:</b> {t(e.condition)} <i>{t(e.why)}</i> {cite(e.citation)}
              </li>
            ))}
          </ul>
        </>
      )}

      {(pairsOpen.length > 0 || pairsHeld.length > 0) && (
        <>
          <h4>{W('Other rules of the chapter on these two stars', 'इन दो नक्षत्रों पर अध्याय के अन्य नियम')}</h4>
          {pairsOpen.length > 0 && <ul className="km-ex">{pairsOpen.map((s, i) => <Rule key={i} s={s} />)}</ul>}
          {pairsHeld.length > 0 && (
            <Held id="pr-pairs" text={<ul className="km-ex">{pairsHeld.map((s, i) => <Rule key={i} s={s} />)}</ul>}>
              {W('The text names this pair of stars with a result that speaks of a death or a loss. It is not shown unasked.', 'ग्रंथ नक्षत्रों की इस जोड़ी के साथ ऐसा फल कहता है जो मृत्यु या हानि की बात करता है। यह बिना पूछे नहीं दिखाया गया।')}
            </Held>
          )}
        </>
      )}

      <p className="km-note">{t(p.readings)}</p>
      <p className="km-small">{t(p.not_registered)} {W('Four stars have no Gana in the printed lists, so Ganam is not stated for them.', 'छपी सूचियों में चार नक्षत्रों का कोई गण नहीं है, इसलिए उनके लिए गण नहीं कहा गया।')}</p>
    </section>
  )
}
