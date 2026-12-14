/* Nature and temperament: the registered classical descriptions of the rising sign, the
 * Moon's sign and the birth Nakshatr, laid out as one numbered list (owner, 2026-12-14).
 *
 * No new doctrine. Every line is one clause of a passage already in the chart payload
 * (analysis.character, analysis.classical). A passage is split at its semicolons and
 * NOTHING is dropped: the unflattering clauses stay with the flattering ones. Each source
 * keeps its own block, so the texts are never blended. A passage marked sensitive gives
 * no lines until the reader asks for it, and then it is shown whole.
 */

/** One passage → its clauses, each a line that starts with a capital and has no end stop. */
export function clauses(gist) {
  return String(gist || '')
    .split(/;\s+/)
    .map((s) => s.trim().replace(/\.$/, ''))
    .filter(Boolean)
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
}

const attrOf = (e, src) => {
  const s = src || {}
  return `${e.citation} — ${[s.author, s.translator && `tr. ${s.translator}`].filter(Boolean).join(', ')}`
}

/** Build the list. `asked` is a Set of block ids the reader opened (sensitive passages). */
export function buildNature(chart, asked = new Set()) {
  const a = chart && chart.analysis && !chart.analysis.error ? chart.analysis : null
  const ch = a && a.character && !a.character.error ? a.character : null
  if (!ch || !ch.lagna) return null
  const groups = []
  let n = 0
  const block = (id, e, src) => {
    const hidden = !!e.sensitive && !asked.has(id)
    const lines = hidden ? [] : clauses(e.gist).map((text) => ({ n: ++n, text }))
    return { id, citation: e.citation, attr: attrOf(e, src), sensitive: !!e.sensitive, hidden, lines }
  }
  // 1. the rising sign
  groups.push({ factor: 'lagna', sign: ch.lagna.sign, blocks: [block('lagna', ch.lagna, ch.source)] })
  // 2. the Moon's sign: the rising-sign verse applied to it, then the other registered texts
  if (ch.moon) {
    const same = ch.moon.sign === ch.lagna.sign
    const blocks = same ? [] : [block('moon', ch.moon, ch.source)]
    const rows = ((a.classical && a.classical.readings) || [])
      .filter((r) => r.graha === 'moon' && r.sign === ch.moon.sign)
      .flatMap((r) => r.sources || [])
    rows.forEach((r, i) => blocks.push(block(`moon-${i}`, r, r.source)))
    // Hora Sara 29.13, the text's own condition on a Moon-sign description (shown when that text has a block here)
    const note = rows.some((r) => r.source && r.source.id === 'hora_sara') ? (a.classical.moon_sign_note || null) : null
    groups.push({ factor: 'moon', sign: ch.moon.sign, same, basis: ch.moon.basis || null, blocks, note })
  }
  // 3. the birth Nakshatr
  const nk = ch.nakshatra && !ch.nakshatra.error ? ch.nakshatra : null
  if (nk) {
    const blocks = (nk.readings || []).map((r, i) => block(`nak-${i}`, r, (nk.source || {})[r.source]))
    groups.push({ factor: 'nakshatra', index: nk.index, name: nk.name, blocks, missing: nk.missing || [], note: nk.note || null })
  }
  return { groups, count: n }
}
