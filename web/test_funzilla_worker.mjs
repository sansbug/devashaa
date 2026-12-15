// node web/test_funzilla_worker.mjs — the access-code gate of /funzilla, run against the handler itself.
import assert from 'node:assert/strict'
import { handleFunzilla } from './funzilla-worker.js'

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
console.log('ok')
