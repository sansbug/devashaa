// node web/test_nature.mjs — the numbered Nature and temperament list
import { buildNature, clauses } from './src/nature.js'
let bad = 0
const ok = (c, m) => { console.log(`  ${c ? 'OK' : 'FAIL'} ${m}`); if (!c) bad++ }
const src = { author: 'Mantreśvara', translator: 'V. Subrahmanya Sastri' }
const chart = (over = {}) => ({
  analysis: {
    character: {
      source: src,
      lagna: { sign: 10, citation: 'Phaladīpikā 9.11', gist: 'A doer of wrong in secret; of very limited means; fond of perfumes and flowers.' },
      moon: { sign: 9, citation: 'Phaladīpikā 9.10', gist: 'Indolent; fortunate.', basis: { citation: 'Phaladīpikā 9.13' } },
      nakshatra: {
        index: 22, name: 'Dhanishta', source: { hora_sara: { author: 'Pṛthuyaśas', translator: 'R. Santhanam' }, brihat_jataka: { author: 'Varāhamihira' } },
        readings: [
          { source: 'brihat_jataka', citation: 'Bṛhat Jātaka 16.12', gist: 'Liberal; rich.', sensitive: false },
          { source: 'hora_sara', citation: 'Horā Sāra 28.23', gist: 'Wealthy; loss of the spouse; talkative.', sensitive: true },
        ],
        missing: [], note: { citation: 'n' },
      },
      ...over,
    },
    classical: { readings: [{ graha: 'moon', sign: 9, sources: [{ citation: 'Sārāvalī 23.65', gist: 'A singer and poet; averse to cold.', source: { author: 'Kalyāṇavarman' } }] }, { graha: 'sun', sign: 9, sources: [{ citation: 'x', gist: 'Not this.' }] }] },
  },
})
ok(clauses('a b; c d; e.').join('|') === 'A b|C d|E', 'a passage splits at its semicolons and keeps every clause')
const n = buildNature(chart())
ok(n.groups.map((g) => g.factor).join() === 'lagna,moon,nakshatra', 'three factors in order: rising sign, Moon sign, birth Nakshatr')
const all = n.groups.flatMap((g) => g.blocks.flatMap((b) => b.lines))
ok(all.map((l) => l.n).join() === all.map((_, i) => i + 1).join(), 'the numbering runs on without a gap')
ok(all.length === 3 + 2 + 2 + 2 && n.count === all.length, 'every clause of every shown passage is a line')
ok(all.some((l) => l.text === 'A doer of wrong in secret'), 'an unflattering clause is kept')
ok(n.groups[1].blocks.length === 2 && n.groups[1].blocks[1].citation === 'Sārāvalī 23.65', 'the Moon sign lists each text in its own block')
ok(!all.some((l) => l.text === 'Not this'), 'another planet’s passage is not pulled in')
const hs = n.groups[2].blocks[1]
ok(hs.sensitive && hs.hidden && hs.lines.length === 0, 'a sensitive passage gives no lines until asked')
ok(!all.some((l) => /spouse/.test(l.text)), 'not even its favourable clauses are shown')
const n2 = buildNature(chart(), new Set(['nak-1']))
const hs2 = n2.groups[2].blocks[1]
ok(!hs2.hidden && hs2.lines.map((l) => l.text).join('|') === 'Wealthy|Loss of the spouse|Talkative', 'asked for, it is shown whole')
ok(hs2.attr.startsWith('Horā Sāra 28.23 — Pṛthuyaśas, tr. R. Santhanam'), 'each block carries its own text, author and translator')
const same = buildNature(chart({ moon: { sign: 10, citation: 'Phaladīpikā 9.11', gist: 'x; y.' } }))
ok(same.groups[1].same && !same.groups[1].blocks.some((b) => b.id === 'moon'), 'Moon in the rising sign: the verse is not repeated')
const old = buildNature(chart({ nakshatra: undefined }))
ok(old.groups.length === 2, 'a chart shared before this existed has no Nakshatr group and nothing breaks')
ok(buildNature({}) === null && buildNature({ analysis: { error: 'x' } }) === null, 'no analysis gives no list')
// Hora Sara's Moon-sign block: its own condition (29.13) rides with it, and a sensitive one is held
const hsc = chart()
hsc.analysis.classical.moon_sign_note = { text: 't', citation: 'Horā Sāra 29.13' }
ok(buildNature(hsc).groups[1].note === null, 'no Hora Sara block for the Moon sign: no 29.13 note')
hsc.analysis.classical.readings[0].sources.push({ citation: 'Horā Sāra 29.10', gist: 'Short; expert.', sensitive: true, source: { id: 'hora_sara', author: 'Pṛthuyaśas' } })
const hn = buildNature(hsc)
ok(hn.groups[1].note && hn.groups[1].note.citation === 'Horā Sāra 29.13', 'with a Hora Sara block the Moon group carries the 29.13 note')
ok(hn.groups[1].blocks.at(-1).hidden && hn.groups[1].blocks.at(-1).lines.length === 0, 'a sensitive Moon-sign passage gives no line until asked')
console.log(bad ? `\n${bad} FAILED` : '\nALL PASS ✓'); process.exit(bad ? 1 : 0)
