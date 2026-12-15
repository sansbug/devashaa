/**
 * /funzilla and /premlabs — private pages, each opened with its own access code.
 *
 * A page is NOT part of this site's code and is never in this repository: it is one HTML
 * file kept in the R2 bucket (binding REC) under the key in PAGES below, put there by hand with
 * `wrangler r2 object put`. Nothing else in the Worker reads that key.
 *
 * Who may see it: anyone who types the access code. The code is the Worker secret
 * named in PAGES (`wrangler secret put FUNZILLA_CODE`); one page's code never opens another.
 * With no secret set the page stays
 * locked for everyone. Changing the secret locks out everyone who has the old code.
 *
 * NO COOKIE, and nothing kept in the browser: this site promises none on /privacy. The code
 * is typed on each visit, and the page is the answer to that one request. Every answer is
 * `no-store` and `noindex`; public/sw.js leaves these paths alone, so the page is never saved
 * in a browser cache or shown as this site's home page offline.
 */

const PAGES = {
  funzilla: { key: 'private/funzilla/report.html', secret: 'FUNZILLA_CODE' },
  premlabs: { key: 'private/premlabs/report.html', secret: 'PREMLABS_CODE' },
}
const HEAD = { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer', 'X-Frame-Options': 'DENY' }

const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')

// A keyed hash of what was typed. Two hashes are compared, never the codes themselves.
async function token(secret, value, name) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  return hex(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(name + '-v1:' + value)))
}

function same(a, b) {
  if (a.length !== b.length) return false
  let d = 0
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return d === 0
}

const gatePage = (message, name) => '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
  + '<meta name="robots" content="noindex,nofollow"><title>Private page</title>'
  + '<body style="font:16px/1.6 system-ui,sans-serif;color:#1c2733;background:#f4f6f9;margin:0;display:grid;place-items:center;min-height:100vh">'
  + '<form method="post" action="/' + name + '" style="background:#fff;padding:32px;border-radius:12px;box-shadow:0 2px 16px rgba(0,0,0,.08);width:min(360px,86vw)">'
  + '<h1 style="font-size:20px;margin:0 0 8px">Private page</h1>'
  + '<p style="margin:0 0 16px;color:#52606d">Enter the access code you were given.</p>'
  + (message ? `<p role="alert" style="margin:0 0 16px;color:#b42318">${message}</p>` : '')
  + '<label for="code" style="display:block;font-size:14px;margin-bottom:6px">Access code</label>'
  + '<input id="code" name="code" type="password" autocomplete="off" autofocus required maxlength="200" style="width:100%;box-sizing:border-box;font:inherit;padding:10px;border:1px solid #9aa5b1;border-radius:8px">'
  + '<button type="submit" style="margin-top:16px;width:100%;font:inherit;font-weight:600;padding:10px;border:0;border-radius:8px;background:#1f5fbf;color:#fff;cursor:pointer">Open</button>'
  + '</form></body></html>'

// name is a key of PAGES. The address is /<name>; any other spelling or deeper path goes back to it.
export async function handlePrivatePage(request, env, name) {
  const page0 = PAGES[name]
  if (!page0) return new Response('Not found', { status: 404, headers: HEAD })
  const gate = (message) => gatePage(message, name)
  const url = new URL(request.url)
  if (url.pathname !== '/' + name) return Response.redirect(`${url.origin}/${name}`, 302)

  const secret = String(env[page0.secret] || '').trim()
  if (!secret || !env.REC) return new Response(gate('This page is not open yet.'), { status: 503, headers: HEAD })

  if (request.method === 'GET' || request.method === 'HEAD') return new Response(request.method === 'HEAD' ? null : gate(''), { status: 200, headers: HEAD })
  if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: { ...HEAD, Allow: 'GET, HEAD, POST' } })

  let typed = ''
  try { typed = String((await request.formData()).get('code') || '').trim() } catch { /* not a form: treated as a wrong code */ }
  if (!typed || !same(await token(secret, typed, name), await token(secret, secret, name))) return new Response(gate('That code is not right.'), { status: 401, headers: HEAD })

  const page = await env.REC.get(page0.key)
  if (!page) return new Response(gate('This page is not open yet.'), { status: 503, headers: HEAD })
  return new Response(page.body, { status: 200, headers: HEAD })
}

export const handleFunzilla = (request, env) => handlePrivatePage(request, env, 'funzilla')
