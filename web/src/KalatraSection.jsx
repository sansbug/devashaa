// Kundli Milan, section 4: the 7th-house chapters of Phaladeepika (Adhyaya 10) and Jataka Parijata (Adhyaya 14).
// Everything here comes from `chart.analysis.kalatra` (api/kalatra.py, register in api/kalatra_rules.py).
// No score, no net verdict. A sensitive verse is shown whole and only when the reader asks.
// The gists, "not carried" lines and notes are EN + HI (kalatra_rules_hi.py). The per-chart "says / why" lines are English only so far: the page says so in Hindi.

const PHASE = {
  start: ['at the start of its Dasha', 'अपनी दशा के आरंभ में'],
  middle: ['in the middle of its Dasha', 'अपनी दशा के मध्य में'],
  end: ['at the end of its Dasha', 'अपनी दशा के अंत में'],
  whole: ['through its whole Dasha', 'अपनी पूरी दशा में'],
}

const ORD = (n) => `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}`

function dashaTree(c) {
  const dv = c?.dasha?.variants
  if (!dv) return null
  const dk = String(c.dasha.default_year_days).replace('.0', '')
  return dv[dk] || dv['360'] || Object.values(dv)[0] || null
}

export default function KalatraSection({ cb, cg, L, W, N, who, cite, Held }) {
  const kb = cb?.analysis?.kalatra
  const kg = cg?.analysis?.kalatra
  if (!kb || !kg || kb.error || kg.error) return null
  const fill = (t) => String(t || '').replace(/\{g:([a-z]+)\}/g, (_, k) => N.grahaKey(k)).replace(/\{s:(\d+)\}/g, (_, i) => N.rasi(Number(i)))
  const signs = (a) => a.map((i) => N.rasi(i)).join(', ')
  const names = (a) => a.map((k) => N.grahaKey(k)).join(', ')
  const ref = (v) => cite(`${v.citation}, p.${v.page}`)
  const hi = L === 'hi'
  const gist = (v) => (hi && v.gist_hi) || v.gist
  const leftOut = (v) => (hi && v.left_out_hi) || v.left_out
  const notes = (v) => (hi && v.notes_hi && v.notes_hi.length === (v.notes || []).length ? v.notes_hi : v.notes) || []
  const moonOf = (c) => (c.grahas || []).find((x) => x.key === 'moon')
  const src = kb.source
  const sides = [['bride', cb, kb, 'woman'], ['groom', cg, kg, 'man']]

  const Extra = ({ v }) => (
    <>
      {v.left_out && <p className="km-small">{W('Not carried:', 'नहीं लिया गया:')} {leftOut(v)}</p>}
      {notes(v).map((n, i) => <p key={i} className="km-small">{n}</p>)}
    </>
  )
  const Verse = ({ v, clauses }) => (
    <div className="kl-verse">
      <blockquote className="km-q">{gist(v)} {ref(v)}</blockquote>
      {clauses.length > 0 && (
        <ul className="kl-why">
          {clauses.map((c, i) => <li key={i}><b>{c.says}</b> {fill(c.why)}</li>)}
        </ul>
      )}
      <Extra v={v} />
    </div>
  )

  // ── a. what each chart meets ──
  const Meets = ({ k, kal, role }) => {
    const rows = kal.verses.map((v) => ({ v, clauses: v.clauses.filter((c) => !c.who || c.who === role) })).filter((r) => r.clauses.length)
    const open = rows.filter((r) => !r.v.sensitive)
    const held = rows.filter((r) => r.v.sensitive)
    return (
      <div className="km-card">
        <h4>{who(k)}</h4>
        {rows.length === 0 && <p className="km-small">{W('This chart meets no registered verse of the two chapters.', 'यह कुंडली दोनों अध्यायों के किसी दर्ज श्लोक की शर्त पूरी नहीं करती।')}</p>}
        {open.map((r) => <Verse key={r.v.id} v={r.v} clauses={r.clauses} />)}
        {held.length > 0 && (
          <Held id={`kl-${k}`} text={held.map((r) => <Verse key={r.v.id} v={r.v} clauses={r.clauses} />)}>
            {W(`${held.length} more verse${held.length > 1 ? 's' : ''} that this chart meets ${held.length > 1 ? 'speak' : 'speaks'} of a death, a loss or a spouse’s character. ${held.length > 1 ? 'They are' : 'It is'} not shown unasked.`,
              `इस कुंडली पर लागू ${held.length} और श्लोक मृत्यु, हानि या जीवनसाथी के चरित्र की बात करते हैं। ये बिना पूछे नहीं दिखाए गए।`)}
          </Held>
        )}
      </div>
    )
  }

  // ── b. the partner's Moon sign ──
  const pairs = []
  const ids = [...new Set([...kg.partner, ...kb.partner].map((p) => p.id))]
  for (const id of ids) {
    const fromG = kg.partner.find((p) => p.id === id)
    const fromB = kb.partner.find((p) => p.id === id)
    if (fromG) pairs.push({ p: fromG, from: 'groom', to: 'bride', moon: moonOf(cb) })
    if (fromB && fromB.for === 'both') pairs.push({ p: fromB, from: 'bride', to: 'groom', moon: moonOf(cg) })
  }
  const Pair = ({ x }) => {
    const { p, from, to, moon } = x
    const hit = p.groups.filter((gr) => gr.signs.includes(moon.rasi))
    const d9 = moon.vargas?.D9
    return (
      <li className={`km-ex-${hit.length ? 'met' : 'not_met'}`}>
        <span className="km-chip">{hit.length ? W('Among them', 'इनमें है') : W('Not among them', 'इनमें नहीं')}</span>
        {W(`${who(from)}’s chart names ${p.signs.length} of the 12 signs: ${signs(p.signs)}. ${who(to)}’s Moon is in ${N.rasi(moon.rasi)}.`,
          `${who(from)} की कुंडली 12 में से ${p.signs.length} राशियाँ बताती है: ${signs(p.signs)}। ${who(to)} का चंद्र ${N.rasi(moon.rasi)} में है।`)}
        {hit.map((gr, i) => <i key={i}> {fill(gr.why)}</i>)}
        {p.navamsa != null && d9 != null && (
          <> {W(`The verse also names the Navamsha of ${N.rasi(p.navamsa)}. That Moon’s Navamsha is ${N.rasi(d9)}.`, `श्लोक ${N.rasi(p.navamsa)} का नवांश भी बताता है। उस चंद्र का नवांश ${N.rasi(d9)} है।`)}</>
        )}
      </li>
    )
  }
  const pairVerses = ids.map((id) => ({ v: (kg.partner.find((p) => p.id === id) || kb.partner.find((p) => p.id === id)), rows: pairs.filter((x) => x.p.id === id) }))
  const PairBlock = ({ pv }) => (
    <div className="kl-verse">
      <blockquote className="km-q">{gist(pv.v)} {ref(pv.v)}</blockquote>
      <ul className="km-ex">{pv.rows.map((x, i) => <Pair key={i} x={x} />)}</ul>
      <Extra v={pv.v} />
    </div>
  )

  // ── c. when a marriage may come ──
  const Timing = ({ k, c, kal }) => {
    const tree = dashaTree(c)
    const maha = tree?.mahadashas?.find((m) => m.is_current)
    const antar = maha?.sub?.find((a) => a.is_current)
    const span = (g) => {
      const ms = (tree?.mahadashas || []).filter((m) => m.lord === g)
      if (!ms.length) return ''
      const s = ms.map((m) => `${m.start.slice(0, 4)} ${W('to', 'से')} ${m.end.slice(0, 4)}`).join(', ')
      return W(` Its Maha-Dasha: ${s}.`, ` इसकी महादशा: ${s}।`)
    }
    const run = (g) => (maha?.lord === g ? W(' Its Maha-Dasha is running now.', ' इसकी महादशा अभी चल रही है।') : '') + (antar?.lord === g ? W(' Its Antar-Dasha is running now.', ' इसकी अंतर्दशा अभी चल रही है।') : '')
    const Planet = ({ p }) => (
      <li><b>{N.grahaKey(p.g)}</b>: {fill(p.why)}
        {p.phase && <> {W(`By Jataka Parijata 14.30 it acts ${PHASE[p.phase][0]}.`, `जातक पारिजात 14.30 के अनुसार यह ${PHASE[p.phase][1]} फल देता है।`)}</>}
        {span(p.g)}{run(p.g)}
      </li>
    )
    const Transit = ({ t }) => (
      <p className="kl-tr">{W(`${t.movers.map((k) => N.grahaKey(k)).join(t.all ? ' and ' : ' or ')} passing through: `, `${t.movers.map((k) => N.grahaKey(k)).join(t.all ? ' और ' : ' या ')} का गोचर: `)}<b>{signs(t.signs)}</b>. <span className="km-small">{fill(t.why)}</span></p>
    )
    return (
      <div className="km-card">
        <h4>{who(k)}</h4>
        {kal.timing.map((t) => (
          <div key={t.id} className="kl-verse">
            <blockquote className="km-q">{gist(t)} {ref(t)}</blockquote>
            {t.kind === 'transit' && <Transit t={{ ...t, all: t.id === 'jp.31' }} />}
            {t.id === 'pd.14' && <p className="km-small">{W('Jataka Parijata 14.28 states the same rule. The planets and signs are listed once, under it.', 'जातक पारिजात 14.28 यही नियम कहता है। ग्रह और राशियाँ एक बार, उसी के नीचे दी गई हैं।')}</p>}
            {t.kind === 'dasha' && t.id !== 'pd.14' && (
              <>
                {t.choose === 'in_order' && <p className="km-small">{W('In the verse’s order:', 'श्लोक के क्रम में:')}</p>}
                {t.choose === 'in_order' ? <ol className="kl-pl">{t.planets.map((p, i) => <Planet key={i} p={p} />)}</ol> : <ul className="kl-pl">{t.planets.map((p, i) => <Planet key={i} p={p} />)}</ul>}
                {(t.or_planets || []).length > 0 && (
                  <><p className="km-small">{W('Or the verse’s second pair:', 'या श्लोक की दूसरी जोड़ी:')}</p><ul className="kl-pl">{t.or_planets.map((p, i) => <Planet key={i} p={p} />)}</ul></>
                )}
              </>
            )}
            {t.also && t.id !== 'pd.14' && <Transit t={t.also} />}
            <Extra v={t} />
          </div>
        ))}
        {!tree && <p className="km-small">{W('This chart carries no Dasha dates, so only the planets are named.', 'इस कुंडली में दशा की तिथियाँ नहीं हैं, इसलिए केवल ग्रह बताए गए हैं।')}</p>}
      </div>
    )
  }

  // ── d. Jataka Parijata's own Mars rule ──
  const mg = { bride: kb.mangal, groom: kg.mangal }
  const MarsLine = ({ k }) => {
    const m = mg[k]
    return (
      <div className={`km-card km-md-${m.mars_34 ? 'met' : 'none'}`}>
        <b>{who(k)}</b>
        <p>{m.mars_34
          ? W(`Mangal is in the ${ORD(m.mars_house)} house. That house is in this text’s list.`, `मंगल ${m.mars_house}वें भाव में है। यह भाव इस ग्रंथ की सूची में है।`)
          : W(`Mangal is in the ${ORD(m.mars_house)} house. That house is not in this text’s list.`, `मंगल ${m.mars_house}वें भाव में है। यह भाव इस ग्रंथ की सूची में नहीं है।`)}</p>
        {k === 'bride' && m.malefic_8.map((x, i) => <p key={i}>{fill(x.why)} {cite('Jātaka Pārijāta 14.35')}</p>)}
        {m.malefics_2_7.met && <p>{W(`Malefics are in the 2nd (${names(m.malefics_2_7.second)}) and in the 7th (${names(m.malefics_2_7.seventh)}).`, `दूसरे (${names(m.malefics_2_7.second)}) और सातवें (${names(m.malefics_2_7.seventh)}) भाव में पाप ग्रह हैं।`)} {cite('Jātaka Pārijāta 14.36')}</p>}
      </div>
    )
  }
  const bothMars = mg.bride.mars_34 && mg.groom.mars_34
  const both27 = mg.bride.malefics_2_7.met && mg.groom.malefics_2_7.met
  const marsVerses = kg.mangal.verses

  return (
    <section className="km-sec kl">
      <h3>{W('4. Phaladeepika and Jataka Parijata on the 7th house', '4. सातवें भाव पर फलदीपिका और जातक पारिजात')} <small>{W('Phaladeepika ch.10 · Jataka Parijata ch.14, verses 1-47', 'फलदीपिका अध्याय 10 · जातक पारिजात अध्याय 14, श्लोक 1-47')}</small></h3>
      <p className="km-note">{W(`Each verse is tested on its own stated condition. ${kb.registered} verses are registered. The wording is ours, after V. Subrahmanya Sastri’s translations. ${kb.silent}`,
        `हर श्लोक अपनी ही बताई शर्त पर जाँचा गया है। ${kb.registered} श्लोक दर्ज हैं। शब्द हमारे हैं, वी. सुब्रह्मण्य शास्त्री के अनुवादों के आधार पर। दोनों अध्याय कोई अंक या तौलने का तरीका नहीं देते।`)}
        {' '}{cite(`${src.pd.text}, ${src.pd.translator}, ${src.pd.edition} · ${src.jp.text}, ${src.jp.translator}`)}</p>
      {L === 'hi' && <p className="km-small">हर श्लोक का सार हिंदी में है। उसके नीचे कुंडली पर लागू होने के कारण की पंक्तियाँ अभी अंग्रेज़ी में हैं।</p>}
      <p className="km-small">{W('Both chapters were written for another time. Many verses state a hard result as a flat rule. A verse is one text’s statement and is not a forecast for a person.',
        'दोनों अध्याय किसी और समय के लिए लिखे गए थे। कई श्लोक कठोर फल को सीधा नियम कहते हैं। श्लोक एक ग्रंथ का कथन है, किसी व्यक्ति का भविष्य नहीं।')}</p>

      <h4>{W('What each chart meets', 'हर कुंडली पर क्या लागू होता है')}</h4>
      <div className="km-two">{sides.map(([k, , kal, role]) => <Meets key={k} k={k} kal={kal} role={role} />)}</div>

      <h4>{W('The two charts together: the partner’s Moon sign', 'दोनों कुंडलियाँ साथ: साथी की चंद्र राशि')}</h4>
      <p className="km-small">{W('These verses name signs for the partner’s Moon. A verse written for a man’s chart is read from the groom’s chart only.', 'ये श्लोक साथी के चंद्र की राशियाँ बताते हैं। पुरुष की कुंडली के लिए लिखा श्लोक केवल वर की कुंडली से पढ़ा गया है।')}</p>
      {pairVerses.filter((pv) => !pv.v.sensitive).map((pv) => <PairBlock key={pv.v.id} pv={pv} />)}
      {pairVerses.filter((pv) => pv.v.sensitive).map((pv) => (
        <Held key={pv.v.id} id={`kl-${pv.v.id}`} text={<PairBlock pv={pv} />}>
          {W('One more verse of this kind ties the Moon sign to having no children. It is not shown unasked.', 'इसी तरह का एक और श्लोक चंद्र राशि को संतान न होने से जोड़ता है। यह बिना पूछे नहीं दिखाया गया।')}
        </Held>
      ))}

      <h4>{W('Mangal, by Jataka Parijata’s own rule for joining two charts', 'मंगल, दो कुंडलियाँ जोड़ने के जातक पारिजात के अपने नियम से')}</h4>
      <p className="km-small">{W('This text lists the 2nd, 12th, 7th, 4th and 8th houses. It does not list the 1st house. It is shown apart from section 2 and changes nothing there.',
        'यह ग्रंथ दूसरा, बारहवाँ, सातवाँ, चौथा और आठवाँ भाव गिनाता है। पहला भाव इसकी सूची में नहीं है। यह भाग 2 से अलग दिखाया गया है और वहाँ कुछ नहीं बदलता।')} {cite('Jātaka Pārijāta 14.34, p.863-864')}</p>
      <div className="km-two"><MarsLine k="bride" /><MarsLine k="groom" /></div>
      {both27 && <p className="km-hl">{W('Both charts have malefics in the 2nd and in the 7th. Verse 36 says such a couple lives with children, wealth and other blessings.', 'दोनों कुंडलियों में दूसरे और सातवें भाव में पाप ग्रह हैं। श्लोक 36 कहता है कि ऐसा जोड़ा संतान, धन और अन्य सुखों के साथ रहता है।')}</p>}
      {bothMars && !both27 && <p className="km-small">{W('Both charts have Mangal in a listed house. Verse 36 states its cancelling rule for malefics in the 2nd and the 7th only.', 'दोनों कुंडलियों में मंगल सूची के भाव में है। श्लोक 36 अपना निवारण केवल दूसरे और सातवें भाव के पाप ग्रहों के लिए कहता है।')}</p>}
      <Held id="kl-mars" text={marsVerses.map((v) => <div key={v.id} className="kl-verse"><blockquote className="km-q">{gist(v)} {ref(v)}</blockquote><Extra v={v} /></div>)}>
        {W('Verses 34 to 36 tie these placements to the loss of a spouse, so they are not shown unasked.', 'श्लोक 34 से 36 इन स्थितियों को जीवनसाथी के खोने से जोड़ते हैं, इसलिए बिना पूछे नहीं दिखाए गए।')}
      </Held>

      <h4>{W('When a marriage may come, by these two texts', 'इन दो ग्रंथों के अनुसार विवाह कब हो सकता है')}</h4>
      <p className="km-small">{W('The verses are written for a man’s chart. They are run here for both charts in the same way, and that choice is ours. Where a verse takes the stronger planet, both are listed.',
        'ये श्लोक पुरुष की कुंडली के लिए लिखे गए हैं। यहाँ दोनों कुंडलियों पर एक ही तरह चलाए गए हैं, और यह चुनाव हमारा है। जहाँ श्लोक बलवान ग्रह लेता है, वहाँ दोनों दिए हैं।')}</p>
      <div className="km-two">{sides.map(([k, c, kal]) => <Timing key={k} k={k} c={c} kal={kal} />)}</div>

      <details className="kl-out">
        <summary>{W('Verses of the two chapters that are not registered, and why', 'दोनों अध्यायों के श्लोक जो दर्ज नहीं हैं, और क्यों')}</summary>
        <ul>{kb.not_registered.map((n) => <li key={n.citation}><b>{n.citation}</b>: {(hi && n.reason_hi) || n.reason}</li>)}</ul>
        <p className="km-small">{W('Strength, combustion and the higher divisional dignities are not assessed here. A clause that needs one is skipped, and its verse says so.', 'बल, अस्त और ऊँचे वर्गों की स्थिति यहाँ नहीं आँकी गई। जिस खंड को इनकी ज़रूरत है वह छोड़ा गया है, और उसका श्लोक यह बताता है।')}</p>
      </details>
    </section>
  )
}
