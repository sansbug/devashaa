/**
 * /api/kmatch — "Find my best matches" for Kundli Milan (owner, 2026-12-14).
 *
 * A signed-in person may LIST a kundli for matching. Listing is opt-in, per kundli, off by default, and
 * "Remove" deletes the row at once (deleting the account deletes every listing: worker.js calls
 * forgetMatches). The owner chose to keep the full birth details (date, time, place) so more can be
 * computed later. They are NEVER sent to anyone but the account that listed them.
 *
 * What another person sees of a listing: the display name, the age (whole years), the city it gives,
 * the 36-Guna result with the seeker, and the Mangal dosh status beside it. The contact is shown only
 * when BOTH listings have said "interested" in each other.
 *
 * "Best" is ONE method: the plain 36-Guna total of Muhurta Chintamani ch.6, ties to the higher Nadi,
 * then Bhakoot points. The Python API scores (POST /api/match/rank, api/ashtakoota.py rank): only the
 * Moon longitudes and opaque listing ids travel there. Nothing else is blended into the order.
 *
 * Pairing is woman with man, as the text's bride and groom. Only adults (18+ by the birth date) can be
 * listed, and the lister confirms the kundli is theirs or listed with the person's consent.
 *
 * Configuration: optional var KMATCH_API (default https://devashaa-api.onrender.com).
 */

const USERID = /^(?:[a-z0-9][a-z0-9._-]{2,31}|[a-z0-9._%+-]{1,64}@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,24})$/
const LID = /^[0-9a-f]{16}$/
const DATE = /^\d{4}-\d{2}-\d{2}$/
const TIME = /^\d{2}:\d{2}$/
const MAX_LISTINGS = 20          // per account: a family may list a few, not a crowd
const MAX_POOL = 20000           // candidates scored in one request
const MANGAL = ['met', 'cancelled', 'none']

function cors(request) {
  const origin = request.headers.get('Origin') || ''
  const ok = /^https:\/\/(www\.)?devashaa\.com$/.test(origin) || /^http:\/\/localhost:\d+$/.test(origin)
  return ok
    ? {
        'Access-Control-Allow-Origin': origin,
        'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type,X-Auth,X-User,X-Refs',
        'Access-Control-Max-Age': '86400',
        Vary: 'Origin',
      }
    : {}
}
const json = (body, status, request) => new Response(JSON.stringify(body), {
  status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', ...cors(request) },
})
const clip = (v, n) => String(v ?? '').trim().slice(0, n)
const lid = () => [...crypto.getRandomValues(new Uint8Array(8))].map((x) => x.toString(16).padStart(2, '0')).join('')

/** Whole years from a YYYY-MM-DD birth date to today (UTC). */
export function ageOn(date, now = new Date()) {
  const [y, m, d] = date.split('-').map(Number)
  let a = now.getUTCFullYear() - y
  if (now.getUTCMonth() + 1 < m || (now.getUTCMonth() + 1 === m && now.getUTCDate() < d)) a -= 1
  return a
}

let ready = false
async function ensure(db) {
  if (ready) return
  await db.exec('CREATE TABLE IF NOT EXISTS kmatch_listings (id TEXT PRIMARY KEY, userid TEXT NOT NULL, name TEXT NOT NULL, gender TEXT NOT NULL, city TEXT, contact TEXT NOT NULL, birth_date TEXT NOT NULL, birth_time TEXT NOT NULL, place_name TEXT, latitude REAL NOT NULL, longitude REAL NOT NULL, timezone TEXT, moon REAL NOT NULL, mangal TEXT, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL)')
  await db.exec('CREATE INDEX IF NOT EXISTS kmatch_by_user ON kmatch_listings(userid)')
  await db.exec('CREATE INDEX IF NOT EXISTS kmatch_by_gender ON kmatch_listings(gender)')
  await db.exec('CREATE TABLE IF NOT EXISTS kmatch_interest (from_id TEXT NOT NULL, to_id TEXT NOT NULL, created_at INTEGER NOT NULL, PRIMARY KEY (from_id, to_id))')
  await db.exec('CREATE INDEX IF NOT EXISTS kmatch_interest_to ON kmatch_interest(to_id)')
  ready = true
}

/** Account deletion: every listing of this account and every interest to or from them. */
export async function forgetMatches(env, userid) {
  const db = env.DB
  if (!db) return
  await ensure(db)
  const ids = ((await db.prepare('SELECT id FROM kmatch_listings WHERE userid = ?').bind(userid).all()).results || []).map((r) => r.id)
  for (const id of ids) await dropListing(db, id)
}
async function dropListing(db, id) {
  await db.batch([
    db.prepare('DELETE FROM kmatch_interest WHERE from_id = ? OR to_id = ?').bind(id, id),
    db.prepare('DELETE FROM kmatch_listings WHERE id = ?').bind(id),
  ])
}

/** The fields of a listing request, checked. Returns [row, error]. */
function readListing(b) {
  if (!b || typeof b !== 'object') return [null, 'expected a JSON body']
  if (b.consent !== true) return [null, 'Confirm that this is your kundli, or that the person agreed to be listed.']
  if (b.adult !== true) return [null, 'Confirm that the person is 18 or older.']
  const name = clip(b.name, 60)
  if (name.length < 2) return [null, 'A display name is needed.']
  if (!['f', 'm'].includes(b.gender)) return [null, 'Choose woman or man.']
  const contact = clip(b.contact, 120)
  if (contact.length < 5) return [null, 'A contact (phone or email) is needed. It is shown only when both say yes.']
  if (!DATE.test(b.date || '') || !TIME.test(b.time || '')) return [null, 'Date and time of birth are needed.']
  if (Number.isNaN(Date.parse(`${b.date}T00:00:00Z`))) return [null, 'That birth date is not a real date.']
  const age = ageOn(b.date)
  if (age < 18) return [null, 'Only people aged 18 or older can be listed.']
  if (age > 120) return [null, 'That birth date is not plausible.']
  const p = b.place || {}
  const lat = Number(p.latitude), lon = Number(p.longitude), moon = Number(b.moon)
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return [null, 'The place of birth is needed.']
  if (!Number.isFinite(moon) || moon < 0 || moon >= 360) return [null, 'The chart must be cast first.']
  return [{
    name, gender: b.gender, city: clip(b.city, 80), contact, birth_date: b.date, birth_time: b.time,
    place_name: clip(p.name, 160), latitude: lat, longitude: lon, timezone: clip(p.timezone, 60),
    moon, mangal: MANGAL.includes(b.mangal) ? b.mangal : null,
  }, null]
}

/** What anyone else may see of a listing. Never the birth details, never the userid. */
const publicOf = (r) => ({ id: r.id, name: r.name, gender: r.gender, age: ageOn(r.birth_date), city: r.city || '', mangal: r.mangal })

async function score(env, seeker, candidates, n) {
  const base = env.KMATCH_API || 'https://devashaa-api.onrender.com'
  const r = await fetch(`${base}/api/match/rank`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      seeker_moon: seeker.moon, seeker_role: seeker.gender === 'f' ? 'bride' : 'groom', n,
      candidates: candidates.map((c) => ({ id: c.id, moon: c.moon })),
    }),
  })
  if (!r.ok) throw new Error(`rank ${r.status}`)
  return r.json()
}

export async function handleKmatch(request, env, authorise) {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(request) })
  const db = env.DB
  if (!db) return json({ error: 'storage is not configured' }, 503, request)
  await ensure(db)
  const url = new URL(request.url)
  const seg = url.pathname.split('/').filter(Boolean)        // api, kmatch, ...

  // How many are listed, by gender: public, so the page can say "not many yet".
  if (seg[2] === 'count' && request.method === 'GET') {
    const rows = (await db.prepare('SELECT gender, COUNT(*) AS n FROM kmatch_listings GROUP BY gender').all()).results || []
    const out = { f: 0, m: 0 }
    for (const r of rows) out[r.gender] = r.n
    return json(out, 200, request)
  }

  const userid = (request.headers.get('X-User') || '').toLowerCase().trim()
  const authed = USERID.test(userid) ? await authorise(db, userid, request) : false
  if (!authed) return json({ error: 'sign in first' }, 401, request)
  const body = ['POST', 'PUT'].includes(request.method) ? await request.json().catch(() => null) : null
  const mineRow = async (id) => (LID.test(id || '') ? db.prepare('SELECT * FROM kmatch_listings WHERE id = ? AND userid = ?').bind(id, userid).first() : null)

  // --- my listings, with who has said "interested" in each -------------------------
  if (seg[2] === 'mine' && request.method === 'GET') {
    const mine = (await db.prepare('SELECT * FROM kmatch_listings WHERE userid = ? ORDER BY created_at').bind(userid).all()).results || []
    const listings = []
    for (const m of mine) {
      const inc = (await db.prepare('SELECT l.*, (SELECT 1 FROM kmatch_interest x WHERE x.from_id = ? AND x.to_id = l.id) AS back FROM kmatch_interest i JOIN kmatch_listings l ON l.id = i.from_id WHERE i.to_id = ? ORDER BY i.created_at DESC LIMIT 50').bind(m.id, m.id).all()).results || []
      let scores = {}
      if (inc.length) {
        try { scores = Object.fromEntries((await score(env, m, inc, inc.length)).top.map((t) => [t.id, t])) } catch { scores = {} }
      }
      listings.push({
        id: m.id, name: m.name, gender: m.gender, city: m.city || '', contact: m.contact, age: ageOn(m.birth_date),
        date: m.birth_date, time: m.birth_time, place: { name: m.place_name, latitude: m.latitude, longitude: m.longitude, timezone: m.timezone },
        mangal: m.mangal, created_at: m.created_at,
        interested_in_me: inc.map((r) => ({ ...publicOf(r), guna: scores[r.id] || null, mutual: !!r.back, contact: r.back ? r.contact : null })),
      })
    }
    return json({ listings }, 200, request)
  }

  // --- list a kundli, or change one -----------------------------------------------
  if (seg[2] === 'listings' && seg.length === 3 && request.method === 'POST') {
    const [row, err] = readListing(body)
    if (err) return json({ error: err }, 400, request)
    const { n } = await db.prepare('SELECT COUNT(*) AS n FROM kmatch_listings WHERE userid = ?').bind(userid).first()
    if (n >= MAX_LISTINGS) return json({ error: `At most ${MAX_LISTINGS} kundlis per account.` }, 409, request)
    const id = lid(), now = Date.now()
    await db.prepare('INSERT INTO kmatch_listings (id, userid, name, gender, city, contact, birth_date, birth_time, place_name, latitude, longitude, timezone, moon, mangal, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
      .bind(id, userid, row.name, row.gender, row.city, row.contact, row.birth_date, row.birth_time, row.place_name, row.latitude, row.longitude, row.timezone, row.moon, row.mangal, now, now).run()
    return json({ id }, 201, request)
  }
  if (seg[2] === 'listings' && seg.length === 4 && request.method === 'PUT') {
    if (!await mineRow(seg[3])) return json({ error: 'not found' }, 404, request)
    const [row, err] = readListing(body)
    if (err) return json({ error: err }, 400, request)
    await db.prepare('UPDATE kmatch_listings SET name=?, gender=?, city=?, contact=?, birth_date=?, birth_time=?, place_name=?, latitude=?, longitude=?, timezone=?, moon=?, mangal=?, updated_at=? WHERE id = ? AND userid = ?')
      .bind(row.name, row.gender, row.city, row.contact, row.birth_date, row.birth_time, row.place_name, row.latitude, row.longitude, row.timezone, row.moon, row.mangal, Date.now(), seg[3], userid).run()
    return json({ ok: true }, 200, request)
  }
  // --- remove: the row and every interest to or from it, at once ----------------------
  if (seg[2] === 'listings' && seg.length === 4 && request.method === 'DELETE') {
    if (!await mineRow(seg[3])) return json({ error: 'not found' }, 404, request)
    await dropListing(db, seg[3])
    return json({ ok: true }, 200, request)
  }

  // --- the best 1 or 3 for one of my listings -------------------------------------------
  if (seg[2] === 'top' && request.method === 'POST') {
    const me = await mineRow(body?.from)
    if (!me) return json({ error: 'List your kundli first, then ask for its matches.' }, 400, request)
    const n = body?.n === 1 ? 1 : 3
    const lo = Math.max(18, Number(body?.age_min) || 18), hi = Math.min(120, Number(body?.age_max) || 120)
    const want = me.gender === 'f' ? 'm' : 'f'
    const pool = ((await db.prepare('SELECT * FROM kmatch_listings WHERE gender = ? AND userid != ? LIMIT ?').bind(want, userid, MAX_POOL).all()).results || [])
      .filter((r) => { const a = ageOn(r.birth_date); return a >= lo && a <= hi })
    if (!pool.length) return json({ considered: 0, top: [] }, 200, request)
    let ranked
    try { ranked = await score(env, me, pool, n) } catch { return json({ error: 'The Guna count is not available just now. Try again in a minute.' }, 502, request) }
    const byId = Object.fromEntries(pool.map((r) => [r.id, r]))
    const top = []
    for (const t of ranked.top) {
      const r = byId[t.id]
      const mine = !!(await db.prepare('SELECT 1 AS x FROM kmatch_interest WHERE from_id = ? AND to_id = ?').bind(me.id, r.id).first())
      const theirs = !!(await db.prepare('SELECT 1 AS x FROM kmatch_interest WHERE from_id = ? AND to_id = ?').bind(r.id, me.id).first())
      top.push({ ...publicOf(r), guna: t, i_said_yes: mine, mutual: mine && theirs, contact: mine && theirs ? r.contact : null })
    }
    return json({ considered: ranked.considered, rank_by: ranked.rank_by, tie_break: ranked.tie_break, seeker_role: me.gender === 'f' ? 'bride' : 'groom', top }, 200, request)
  }

  // --- "interested" (on: true) or take it back (on: false) -------------------------------
  if (seg[2] === 'interest' && request.method === 'POST') {
    const me = await mineRow(body?.from)
    if (!me || !LID.test(body?.to || '')) return json({ error: 'not found' }, 404, request)
    const other = await db.prepare('SELECT * FROM kmatch_listings WHERE id = ?').bind(body.to).first()
    if (!other || other.userid === userid || other.gender === me.gender) return json({ error: 'not found' }, 404, request)
    if (body.on === false) {
      await db.prepare('DELETE FROM kmatch_interest WHERE from_id = ? AND to_id = ?').bind(me.id, other.id).run()
      return json({ ok: true, mutual: false, contact: null }, 200, request)
    }
    await db.prepare('INSERT OR IGNORE INTO kmatch_interest (from_id, to_id, created_at) VALUES (?,?,?)').bind(me.id, other.id, Date.now()).run()
    const back = !!(await db.prepare('SELECT 1 AS x FROM kmatch_interest WHERE from_id = ? AND to_id = ?').bind(other.id, me.id).first())
    return json({ ok: true, mutual: back, contact: back ? other.contact : null }, 200, request)
  }

  return json({ error: 'not found' }, 404, request)
}
