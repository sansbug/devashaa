/**
 * Kundli Milan's match list — the Worker end to end, against a LOCAL `wrangler dev` whose KMATCH_API
 * points at a local Python API (for POST /api/match/rank):
 *
 *   npx wrangler d1 execute devashaa-accounts --local --file schema.sql     (once)
 *   npx wrangler dev --port 8797 --var KMATCH_API:http://127.0.0.1:5195
 *   node test_kmatch_worker.mjs [http://localhost:8797] [http://127.0.0.1:5195]
 *
 * Its men are 48-58 and every query asks that range, so other local listings cannot crowd them out.
 * It makes throwaway accounts, so it refuses to run against anything but a local host.
 */
const BASE = process.argv[2] || 'http://localhost:8797'
const API = process.argv[3] || 'http://127.0.0.1:5195'
if (!/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(BASE)) { console.error('local hosts only'); process.exit(2) }
const rnd = (n) => [...crypto.getRandomValues(new Uint8Array(n))].map((b) => b.toString(16).padStart(2, '0')).join('')

let failed = 0
const ok = (name, cond, detail = '') => { console.log(`  ${cond ? 'OK ' : 'XX '}${name} ${detail}`); if (!cond) failed += 1 }
async function call(path, { method = 'GET', body, as } = {}) {
  const headers = {}
  if (as) { headers['X-User'] = as.userid; headers['X-Auth'] = as.authId }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const r = await fetch(BASE + path, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined })
  return { status: r.status, body: await r.json().catch(() => ({})) }
}
async function account(tag) {
  const a = { userid: `${tag}-${rnd(4)}@example.com`, authId: rnd(32) }
  const r = await call('/api/account', { method: 'POST', body: a })
  if (r.status !== 201) throw new Error(`could not make the test account (${r.status})`)
  return a
}
const PLACE = { name: 'Delhi, India', latitude: 28.61, longitude: 77.21, timezone: 'Asia/Kolkata' }
const listing = (o) => ({ name: 'Test', gender: 'f', city: 'Pune', contact: 'test@example.com', date: '1995-03-04', time: '10:30', place: PLACE, moon: 5, mangal: 'none', consent: true, adult: true, ...o })

const her = await account('kmf'), him1 = await account('kmm'), him2 = await account('kmm'), him3 = await account('kmm')

console.log('listing')
ok('signed out → 401', (await call('/api/kmatch/mine')).status === 401)
ok('no consent → 400', (await call('/api/kmatch/listings', { method: 'POST', as: her, body: listing({ consent: false }) })).status === 400)
const kid = new Date(); kid.setUTCFullYear(kid.getUTCFullYear() - 17)
ok('under 18 → 400', (await call('/api/kmatch/listings', { method: 'POST', as: her, body: listing({ date: kid.toISOString().slice(0, 10) }) })).status === 400)
const H = (await call('/api/kmatch/listings', { method: 'POST', as: her, body: listing({ name: 'Asha', moon: 5, mangal: 'met' }) })).body.id
const M1 = (await call('/api/kmatch/listings', { method: 'POST', as: him1, body: listing({ name: 'Ravi', gender: 'm', moon: 45, contact: '+91 90000 00001', mangal: 'met', date: '1974-01-01' }) })).body.id
const M2 = (await call('/api/kmatch/listings', { method: 'POST', as: him2, body: listing({ name: 'Kiran', gender: 'm', moon: 200, contact: '+91 90000 00002', date: '1972-06-01' }) })).body.id
const M3 = (await call('/api/kmatch/listings', { method: 'POST', as: him3, body: listing({ name: 'Old', gender: 'm', moon: 100, date: '1950-06-01' }) })).body.id
ok('four listed', [H, M1, M2, M3].every((x) => /^[0-9a-f]{16}$/.test(x || '')))

console.log('top matches')
const t3 = (await call('/api/kmatch/top', { method: 'POST', as: her, body: { from: H, n: 3, age_min: 48, age_max: 58 } })).body
ok('top 3 returns men only, age range applied', t3.top?.length >= 2 && t3.top.every((t) => t.gender === 'm') && !t3.top.some((t) => t.id === M3), JSON.stringify(t3.top?.map((t) => t.name)))
ok('she takes the bride side', t3.seeker_role === 'bride')
const leak = JSON.stringify(t3)
ok('no birth details, userid or contact leak', !/1974-01-01|10:30|28\.61|Delhi|@example\.com|90000/.test(leak) && !leak.includes(him1.userid))
const sorted = t3.top.map((t) => t.guna.total)
ok('ordered by the 36-Guna total', sorted.every((v, i) => i === 0 || sorted[i - 1] >= v), sorted.join(','))
const direct = await (await fetch(`${API}/api/match`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ bride_moon: 5, groom_moon: 45 }) })).json()
const ravi = t3.top.find((t) => t.id === M1)
ok('Ravi\'s total equals /api/match for the same pair', ravi && ravi.guna.total === direct.total, `${ravi?.guna.total} vs ${direct.total}`)
ok('Mangal dosh beside', ravi?.mangal === 'met')
const t1 = (await call('/api/kmatch/top', { method: 'POST', as: her, body: { from: H, n: 1, age_min: 48, age_max: 58 } })).body
ok('top 1 returns one', t1.top?.length === 1)
ok('cannot ask from someone else\'s listing', (await call('/api/kmatch/top', { method: 'POST', as: him1, body: { from: H, n: 1, age_min: 48, age_max: 58 } })).status === 400)
const t2 = (await call('/api/kmatch/top', { method: 'POST', as: him1, body: { from: M1, n: 3 } })).body
ok('from the other side, he sees women only', t2.top?.length >= 1 && t2.top.every((t) => t.gender === 'f') && t2.seeker_role === 'groom')

console.log('interest')
let r = (await call('/api/kmatch/interest', { method: 'POST', as: her, body: { from: H, to: M1 } })).body
ok('one-sided: no contact', r.ok && !r.mutual && r.contact === null)
let mine = (await call('/api/kmatch/mine', { as: him1 })).body
ok('he sees her interest, without her contact', mine.listings[0].interested_in_me.length === 1 && mine.listings[0].interested_in_me[0].contact === null)
r = (await call('/api/kmatch/interest', { method: 'POST', as: him1, body: { from: M1, to: H } })).body
ok('mutual: he gets her contact', r.mutual && r.contact === 'test@example.com')
const t3b = (await call('/api/kmatch/top', { method: 'POST', as: her, body: { from: H, n: 3, age_min: 48, age_max: 58 } })).body
ok('mutual: she gets his contact', t3b.top.find((t) => t.id === M1)?.contact === '+91 90000 00001')
ok('M2 still hidden', t3b.top.find((t) => t.id === M2)?.contact === null)
mine = (await call('/api/kmatch/mine', { as: her })).body
ok('her own listing returns her birth details to her', mine.listings[0].date === '1995-03-04' && mine.listings[0].place.name === 'Delhi, India')

console.log('remove and delete')
ok('he cannot remove her listing', (await call(`/api/kmatch/listings/${H}`, { method: 'DELETE', as: him1 })).status === 404)
ok('he removes his own', (await call(`/api/kmatch/listings/${M1}`, { method: 'DELETE', as: him1 })).status === 200)
const t3c = (await call('/api/kmatch/top', { method: 'POST', as: her, body: { from: H, n: 3, age_min: 48, age_max: 58 } })).body
ok('removed listing is gone from her results', !t3c.top.some((t) => t.id === M1))
ok('account delete', (await call(`/api/account/${him2.userid}`, { method: 'DELETE', as: him2 })).status === 200)
const t3d = (await call('/api/kmatch/top', { method: 'POST', as: her, body: { from: H, n: 3, age_min: 48, age_max: 58 } })).body
ok('deleted account\'s listing is gone', !t3d.top.some((t) => t.id === M2))
for (const a of [her, him1, him3]) await call(`/api/account/${a.userid}`, { method: 'DELETE', as: a })

console.log(failed ? `\n${failed} FAILED` : '\nall passed')
process.exit(failed ? 1 : 0)
