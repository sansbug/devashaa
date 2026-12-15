/**
 * Saved matches (Kundli Milan). Owner, 2026-12-15: "once i give name and results should autosave for the user".
 *
 * A match is saved in THIS BROWSER (localStorage) after a successful run when at least one of the two people
 * has a name. It holds the two sets of birth details and the Guna total for the label. The results themselves
 * are not stored: opening a saved match runs it again, so it can never show a stale reading.
 * Nothing here is sent anywhere. /privacy lists this key: keep the two in step.
 */
const KEY = 'devashaa.matches'
const LIMIT = 30

const read = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '[]')
    return Array.isArray(raw) ? raw : []
  } catch {
    return []
  }
}
const write = (list) => {
  try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, LIMIT))) } catch { /* quota or private mode */ }
}
const sig = (p) => [p.date, p.time, p.place?.latitude?.toFixed(4), p.place?.longitude?.toFixed(4)].join('|')
const person = (p) => ({ name: (p.name || '').trim(), date: p.date, time: p.time, place: p.place })
const whole = (p) => p && p.date && p.time && p.place

export const listMatches = () => read()

/** Save (or refresh) a match. Skipped when neither person has a name. Returns the list. */
export function saveMatch({ bride, groom, total, max }) {
  if (!whole(bride) || !whole(groom)) return read()
  const b = person(bride), g = person(groom)
  if (!b.name && !g.name) return read()
  const entry = { id: `${sig(b)}~${sig(g)}`, bride: b, groom: g, total: total ?? null, max: max ?? null, savedAt: Date.now() }
  const list = [entry, ...read().filter((m) => m.id !== entry.id)]
  write(list)
  return list
}

export function deleteMatch(id) {
  const list = read().filter((m) => m.id !== id)
  write(list)
  return list
}
