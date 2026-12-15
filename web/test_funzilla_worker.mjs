// node web/test_funzilla_worker.mjs — the access-code gate of /funzilla, run against the handler itself.
import assert from 'node:assert/strict'
import { handleFunzilla, handlePrivatePage } from './funzilla-worker.js'

const PAGE = '<!doctype html><title>report</title><p>the private page</p>'
const bucket = (has) => ({ get: async (k) => (has && k === 'private/funzilla/report.html' ? { body: PAGE } : null) })
const env = { FUNZILLA_CODE: 'right-code-123', REC: bucket(true) }
const U = 'https://devashaa.com/funzilla'
const post = (code) => new Request(U, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'code=' + encodeURIComponent(code) })
const guarded = (r) => {
  assert.match(r.headers.get('Cache-Control'), /no-store/); assert.match(r.headers.get('X-Robots-Tag'), /noindex/)
  assert.equal(r.headers.get('Set-Cookie'), null, 'the site promises no cookies')
}

// A plain visit gets the form, never the page, whatever cookie it carries.
for (const headers of [{}, { Cookie: 'fz=right-code-123' }]) {
  const r = await handleFunzilla(new Request(U, { headers }), env)
  assert.equal(r.status, 200); guarded(r)
  const t = await r.text()
  assert.ok(t.includes('Access code') && !t.includes('the private page'))
}

// A wrong code, an empty code, a near miss, a body that is not a form: still locked.
for (const bad of ['wrong', '', 'right-code-12', 'right-code-1234', 'RIGHT-CODE-123']) {
  const r = await handleFunzilla(post(bad), env)
  assert.equal(r.status, 401, bad); guarded(r)
  assert.ok(!(await r.text()).includes('the private page'))
}
let r = await handleFunzilla(new Request(U, { method: 'POST', body: 'right-code-123' }), env)
assert.equal(r.status, 401)

// The right code: the page itself, uncached, no cookie.
r = await handleFunzilla(post(' right-code-123 '), env)
assert.equal(r.status, 200); guarded(r)
assert.equal(await r.text(), PAGE)

// No code set, or no page stored: locked for everyone.
for (const e of [{ REC: bucket(true) }, { FUNZILLA_CODE: '  ', REC: bucket(true) }, { FUNZILLA_CODE: 'right-code-123' }]) {
  for (const code of ['right-code-123', '']) {
    r = await handleFunzilla(post(code), e)
    assert.equal(r.status, 503); assert.ok(!(await r.text()).includes('the private page'))
  }
}
r = await handleFunzilla(post('right-code-123'), { ...env, REC: bucket(false) })
assert.equal(r.status, 503)

// Any deeper path goes back to the one address; other methods are refused.
r = await handleFunzilla(new Request(U + '/x'), env)
assert.equal(r.status, 302); assert.equal(r.headers.get('Location'), U)
r = await handleFunzilla(new Request(U, { method: 'DELETE' }), env)
assert.equal(r.status, 405)

// The second page: its own address, its own code, its own file. One page's code never opens the other.
const P = 'https://devashaa.com/premlabs'
const PAGE2 = '<!doctype html><title>second</title><p>the second page</p>'
const env2 = { FUNZILLA_CODE: 'right-code-123', PREMLABS_CODE: 'other-code-456', REC: { get: async (k) => (k === 'private/premlabs/report.html' ? { body: PAGE2 } : k === 'private/funzilla/report.html' ? { body: PAGE } : null) } }
const post2 = (u, code) => new Request(u, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'code=' + encodeURIComponent(code) })
r = await handlePrivatePage(new Request(P), env2, 'premlabs')
assert.equal(r.status, 200); guarded(r)
let t2 = await r.text()
assert.ok(t2.includes('action="/premlabs"') && !t2.includes('the second page'))
r = await handlePrivatePage(post2(P, 'right-code-123'), env2, 'premlabs')
assert.equal(r.status, 401, "the first page's code must not open the second"); assert.ok(!(await r.text()).includes('the second page'))
r = await handleFunzilla(post2(U, 'other-code-456'), env2)
assert.equal(r.status, 401, "the second page's code must not open the first")
r = await handlePrivatePage(post2(P, 'other-code-456'), env2, 'premlabs')
assert.equal(r.status, 200); guarded(r); assert.equal(await r.text(), PAGE2)
r = await handleFunzilla(post2(U, 'right-code-123'), env2)
assert.equal(await r.text(), PAGE)
// Only the first page's code set: the second stays locked.
r = await handlePrivatePage(post2(P, 'right-code-123'), env, 'premlabs')
assert.equal(r.status, 503)
// The address as it is shared (/Premlabs) and deeper paths go to the one address.
for (const u of ['https://devashaa.com/Premlabs', P + '/x']) {
  r = await handlePrivatePage(new Request(u), env2, 'premlabs')
  assert.equal(r.status, 302); assert.equal(r.headers.get('Location'), P)
}
r = await handlePrivatePage(new Request(P), env2, 'nothing')
assert.equal(r.status, 404)
console.log('ok')
