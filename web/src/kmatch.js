/**
 * Client for the Worker's /api/kmatch (web/kmatch-worker.js): the opt-in Kundli Milan match list.
 * The session is { userid, authId } from the site's account (account.js deriveAccount): the password
 * never leaves the browser, the Worker checks a verifier derived from it.
 */
import { API_BASE } from './account.js'

const BASE = import.meta.env.VITE_KMATCH_URL || `${API_BASE}/api/kmatch`

export async function kcall(session, path, { method = 'GET', body } = {}) {
  const headers = {}
  if (session) { headers['X-User'] = session.userid; headers['X-Auth'] = session.authId }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const r = await fetch(BASE + path, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined })
  const j = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(j.error || `HTTP ${r.status}`)
  return j
}

export const kmatch = {
  count: () => kcall(null, '/count'),
  mine: (s) => kcall(s, '/mine'),
  list: (s, listing) => kcall(s, '/listings', { method: 'POST', body: listing }),
  remove: (s, id) => kcall(s, `/listings/${id}`, { method: 'DELETE' }),
  top: (s, from, n, ageMin, ageMax) => kcall(s, '/top', { method: 'POST', body: { from, n, age_min: ageMin, age_max: ageMax } }),
  interest: (s, from, to, on) => kcall(s, '/interest', { method: 'POST', body: { from, to, on } }),
}
