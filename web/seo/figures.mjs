/**
 * Figures for the learning lessons: inline SVG made at build time. No script runs on the page.
 * Movement is CSS animation inside the SVG, switched off for readers who ask for reduced motion
 * (build.mjs CSS). Every figure is drawn from data.json or from plain arithmetic, never by hand.
 * Labels inside a figure are names and numbers. The sentences about a figure are in its caption
 * (pages), where the style test reads them.
 */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const f1 = (x) => Math.round(x * 10) / 10
// A point at zodiac longitude `lon` on a wheel: 0° Mesh on the left, longitudes run anticlockwise.
const at = (cx, cy, r, lon) => { const a = (180 + lon) * Math.PI / 180; return [f1(cx + r * Math.cos(a)), f1(cy - r * Math.sin(a))] }
const svg = (w, h, label, body, style = '') =>
  `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}" xmlns="http://www.w3.org/2000/svg">${style ? `<style>${style}</style>` : ''}${body}</svg>`
const text = (x, y, s, cls = 't', size = 13, extra = '') => `<text x="${x}" y="${y}" class="${cls}" font-size="${size}" text-anchor="middle" dominant-baseline="middle"${extra}>${esc(s)}</text>`
// An annular sector from lon a to lon b between radii r1 < r2.
const sector = (cx, cy, r1, r2, a, b, fill, extra = '') => {
  const [x1, y1] = at(cx, cy, r2, a), [x2, y2] = at(cx, cy, r2, b), [x3, y3] = at(cx, cy, r1, b), [x4, y4] = at(cx, cy, r1, a)
  const large = b - a > 180 ? 1 : 0
  return `<path d="M${x1} ${y1}A${r2} ${r2} 0 ${large} 0 ${x2} ${y2}L${x3} ${y3}A${r1} ${r1} 0 ${large} 1 ${x4} ${y4}Z" fill="${fill}"${extra}/>`
}
const SIGN_TINT = ['#f6d1c1', '#d9ecd0', '#fbe7b4', '#cfe3f4']   // fire, earth, air, water: a soft colour each, by sign order
const tint = (s) => SIGN_TINT[s % 4]

// ── 1. The Earth turns: the signs rise on the eastern horizon in turn ───────────────────────────
export function earthTurns(l, signs) {
  const cx = 320, cy = 215, R = 150, E = 58
  const hy = cy - E
  const lab = l === 'hi'
    ? { east: 'पूर्व', west: 'पश्चिम', you: 'आप', rise: 'यहाँ उदय होती राशि ही लग्न है', below: 'क्षितिज के नीचे', sun: 'सूर्य', earth: 'पृथ्वी', day: 'एक पूरा चक्कर लगभग 24 घंटे' }
    : { east: 'East', west: 'West', you: 'you', rise: 'The sign rising here is the Lagn', below: 'below the horizon', sun: 'Sun', earth: 'Earth', day: 'One full turn takes about 24 hours' }
  const ring = signs.map((s, i) => {
    const [x, y] = at(cx, cy, R - 18, i * 30 + 15)
    return sector(cx, cy, R - 34, R, i * 30, i * 30 + 30, tint(i), ' stroke="#fff" stroke-width="2"') +
      `<g class="up">${text(x, y, s, 't', 12)}</g>`
  }).join('')
  const [sx, sy] = at(cx, cy, R + 24, 255)
  const rx = f1(cx - Math.sqrt(R * R - E * E))
  const style = `.spin{transform-origin:${cx}px ${cy}px;animation:spin 24s linear infinite}
.up{transform-box:fill-box;transform-origin:center;animation:spin 24s linear infinite reverse}
@keyframes spin{to{transform:rotate(360deg)}}`
  return svg(640, 410, lab.rise, `
<rect x="0" y="${hy}" width="640" height="${410 - hy}" fill="#8a86a8" opacity=".14"/>
<g class="spin">${ring}<circle cx="${sx}" cy="${sy}" r="13" fill="#f6b400" stroke="#e8730c" stroke-width="3"/>${text(sx, sy + 24, lab.sun, 't', 12)}</g>
<circle cx="${cx}" cy="${cy}" r="${E}" fill="#3d8bd9"/><path d="M${cx - 40} ${cy + 8}q20-30 45-12t35 10" fill="#3fa35b" opacity=".8"/>
${text(cx, cy + 22, lab.earth, 't', 12, ' fill="#fff" style="fill:#fff"')}
<line x1="30" y1="${hy}" x2="610" y2="${hy}" stroke="#e8730c" stroke-width="3"/>
<circle cx="${cx}" cy="${hy}" r="6" fill="#e8730c"/>${text(cx, hy - 14, lab.you, 't', 12)}
${text(52, hy - 14, lab.east, 't', 14, ' font-weight="700"')}${text(588, hy - 14, lab.west, 't', 14, ' font-weight="700"')}
<circle cx="${rx}" cy="${hy}" r="8" fill="none" stroke="#3b3f9e" stroke-width="3"/>
${text(150, 22, lab.rise, 't', 14, ' font-weight="700"')}<path d="M150 34 L${rx - 4} ${hy - 12}" stroke="#3b3f9e" stroke-width="2" fill="none" marker-end="url(#ah1)"/>
${text(560, 395, lab.below, 'm', 12)}${text(140, 395, lab.day, 'm', 12)}
<defs><marker id="ah1" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="#3b3f9e"/></marker></defs>`, style)
}

// ── 2. The year: the Sun appears against the sign behind it ─────────────────────────────────────
export function earthOrbit(l, signs) {
  const cx = 320, cy = 215, R = 185, r = 92
  const lab = l === 'hi'
    ? { sun: 'सूर्य', earth: 'पृथ्वी', seen: 'पृथ्वी से सूर्य इस राशि में दिखता है', year: 'एक चक्कर लगभग 365¼ दिन' }
    : { sun: 'Sun', earth: 'Earth', seen: 'From Earth, the Sun is seen in this sign', year: 'One orbit takes about 365¼ days' }
  const ring = signs.map((s, i) => {
    const [x, y] = at(cx, cy, R - 17, i * 30 + 15)
    return sector(cx, cy, R - 34, R, i * 30, i * 30 + 30, tint(i), ' stroke="#fff" stroke-width="2"') + text(x, y, s, 't', 12)
  }).join('')
  const style = `.orb{transform-origin:${cx}px ${cy}px;animation:orb 16s linear infinite}@keyframes orb{to{transform:rotate(-360deg)}}`
  return svg(640, 440, lab.seen, `${ring}
<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" class="ink" stroke-dasharray="4 5" opacity=".5"/>
<circle cx="${cx}" cy="${cy}" r="26" fill="#f6b400" stroke="#e8730c" stroke-width="4"/>${text(cx, cy, lab.sun, 't', 12, ' font-weight="700" style="fill:#1d1b2f"')}
<g class="orb"><line x1="${cx + r}" y1="${cy}" x2="${cx - R + 36}" y2="${cy}" stroke="#e8730c" stroke-width="2.5" stroke-dasharray="7 5"/>
<circle cx="${cx - R + 30}" cy="${cy}" r="9" fill="#e8730c"/><circle cx="${cx + r}" cy="${cy}" r="12" fill="#3d8bd9"/></g>
${text(cx, 426, `${lab.seen}. ${lab.year}.`, 'm', 13)}`, style)
}

// ── 3. The band of the signs: every planet stays close to the Sun's path ───────────────────────
export function eclipticBand(l, signs, names) {
  const x0 = 30, w = 580, y = 120
  const lab = l === 'hi'
    ? { path: 'सूर्य का मार्ग (क्रांतिवृत्त)', band: 'ग्रह इसी पट्टी में चलते हैं', moon: 'चंद्र का मार्ग इससे लगभग 5° तक हटता है' }
    : { path: 'The Sun\'s path (the ecliptic)', band: 'The planets move inside this band', moon: 'The Moon\'s path leans about 5° from it' }
  const cells = signs.map((s, i) => `<rect x="${x0 + i * w / 12}" y="${y - 50}" width="${w / 12}" height="100" fill="${tint(i)}" stroke="#fff" stroke-width="2"/>${text(x0 + (i + .5) * w / 12, y - 64, s, 't', 11)}`).join('')
  const dots = [[0.08, -14, '#c0392b', names.mars], [0.22, 9, '#2e86c1', names.moon], [0.37, -6, '#27ae60', names.mercury], [0.52, 4, '#f39c12', names.jupiter], [0.68, -9, '#8e44ad', names.venus], [0.84, 6, '#34495e', names.saturn]]
  const moonPath = Array.from({ length: 61 }, (_, i) => `${f1(x0 + i * w / 60)},${f1(y - 30 * Math.sin(i / 60 * 2 * Math.PI))}`).join(' ')
  return svg(640, 230, lab.band, `${cells}
<line x1="${x0}" y1="${y}" x2="${x0 + w}" y2="${y}" stroke="#e8730c" stroke-width="3"/>
<polyline points="${moonPath}" fill="none" stroke="#2e86c1" stroke-width="2" stroke-dasharray="5 4"/>
${dots.map(([p, dy, c, n]) => `<circle cx="${x0 + p * w}" cy="${y + dy}" r="7" fill="${c}"/>${text(x0 + p * w, y + dy + (dy < 0 ? -15 : 16), n, 't', 11)}`).join('')}
${text(320, 192, lab.path, 't', 13, ' font-weight="700"')}${text(320, 212, `${lab.band}. ${lab.moon}.`, 'm', 12)}`)
}

// ── 4. Retrograde: the Earth overtakes an outer planet, which seems to slip back ───────────────
export function retrograde(l, names) {
  // Circular orbits: the Earth at 1 AU in 1 year, Mangal at 1.524 AU in 1.881 years, opposition at t = 0.
  // The strip on top is the sky: across, the direction from the Earth to the planet (distant stars),
  // down, time. Seven dots five weeks apart, and a fine line between them.
  const cx = 320, cy = 340, k = 105, sy0 = 34, sdy = 13, K = 11
  const pos = (rad, per, t) => { const a = Math.PI / 2 + 2 * Math.PI * t / per; return [cx + k * rad * Math.cos(a), cy - k * rad * Math.sin(a)] }
  const ang = (t) => { const e = pos(1, 1, t), m = pos(1.524, 1.881, t); return Math.atan2(e[1] - m[1], m[0] - e[0]) * 180 / Math.PI }
  const skyX = (t) => f1(cx - (ang(t) - 90) * K), skyY = (t) => f1(sy0 + (t + 0.3) / 0.1 * sdy)
  const T = [-0.3, -0.2, -0.1, 0, 0.1, 0.2, 0.3]
  const fine = Array.from({ length: 61 }, (_, i) => -0.3 + i * 0.01).map((t) => `${skyX(t)},${skyY(t)}`).join(' ')
  const lab = l === 'hi'
    ? { sun: 'सूर्य', earth: 'पृथ्वी की कक्षा', mars: `${names.mars} की कक्षा`, sky: 'तारों के बीच ग्रह का स्थान, समय नीचे की ओर', note: '3 से 5 तक ग्रह पीछे खिसकता दिखता है', title: 'वक्री गति' }
    : { sun: 'Sun', earth: 'Earth\'s orbit', mars: `${names.mars}'s orbit`, sky: 'The planet\'s place among the stars, time running down', note: 'From 3 to 5 the planet seems to slip back', title: 'Retrograde motion' }
  const col = (i) => (i >= 2 && i <= 4 ? '#c0392b' : '#3b3f9e')
  const ray = (t) => { const e = pos(1, 1, t), m = pos(1.524, 1.881, t), dx = m[0] - e[0], dy = m[1] - e[1], n = Math.hypot(dx, dy); return [e, m, [m[0] + dx / n * 45, m[1] + dy / n * 45]] }
  return svg(640, 540, lab.title, `
<rect x="20" y="16" width="600" height="${7 * sdy + 22}" rx="10" fill="#1d1b2f" opacity=".88"/>
${text(320, 24, lab.sky, 't', 11, ' style="fill:#d8d6ea"')}
<polyline points="${fine}" fill="none" stroke="#f6b400" stroke-width="2" opacity=".8"/>
${T.map((t, i) => `<circle cx="${skyX(t)}" cy="${skyY(t)}" r="8" fill="${col(i)}" stroke="#fff" stroke-width="1.5"/>${text(skyX(t), skyY(t) + 1, i + 1, 't', 10, ' style="fill:#fff" font-weight="700"')}`).join('')}
<circle cx="${cx}" cy="${cy}" r="${k}" fill="none" stroke="#3d8bd9" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="${f1(k * 1.524)}" fill="none" stroke="#c0392b" stroke-width="2" opacity=".6"/>
<circle cx="${cx}" cy="${cy}" r="18" fill="#f6b400" stroke="#e8730c" stroke-width="3"/>${text(cx, cy, lab.sun, 't', 11, ' style="fill:#1d1b2f"')}
${T.map((t, i) => { const [e, m, z] = ray(t); return `<line x1="${f1(e[0])}" y1="${f1(e[1])}" x2="${f1(z[0])}" y2="${f1(z[1])}" stroke="${col(i)}" stroke-width="1.4" opacity=".6"/>` }).join('')}
${T.map((t, i) => { const [e, m] = ray(t); return `<circle cx="${f1(e[0])}" cy="${f1(e[1])}" r="5" fill="#3d8bd9"/><circle cx="${f1(m[0])}" cy="${f1(m[1])}" r="5" fill="#c0392b"/>${text(f1(e[0]), f1(e[1]) + 14, i + 1, 'm', 10)}` }).join('')}
${text(cx, cy + k + 16, lab.earth, 'm', 12)}${text(cx + 200, cy + 60, lab.mars, 'm', 12)}
${text(320, 528, lab.note, 't', 13, ' font-weight="600"')}`)
}

// ── 5. Two zodiacs: the tropical starts at the equinox point, the sidereal at the stars ─────────
export function twoZodiacs(l, signs, west, ayan, ayanText) {
  const cx = 320, cy = 240, R1 = 205, R2 = 160
  const lab = l === 'hi'
    ? { trop: 'सायन (पश्चिमी) राशिचक्र', sid: 'निरयण राशिचक्र (यह साइट)', eq: 'वसंत विषुव बिंदु', mesh: 'मेष 0°', ayan: `अयनांश ≈ ${ayanText}` }
    : { trop: 'Tropical (Western) zodiac', sid: 'Sidereal zodiac (this site)', eq: 'Spring equinox point', mesh: '0° Mesh', ayan: `ayanamsa ≈ ${ayanText}` }
  const outer = west.map((s, i) => { const [x, y] = at(cx, cy, R1 - 17, i * 30 + 15); return sector(cx, cy, R1 - 34, R1, i * 30, i * 30 + 30, '#e8e6f4', ' stroke="#fff" stroke-width="2"') + text(x, y, s, 'm', 11, ' style="fill:#3b3f9e"') }).join('')
  const inner = signs.map((s, i) => { const a = i * 30 + ayan; const [x, y] = at(cx, cy, R2 - 17, a + 15); return sector(cx, cy, R2 - 34, R2, a, a + 30, tint(i), ' stroke="#fff" stroke-width="2"') + text(x, y, s, 't', 11) }).join('')
  const [ex, ey] = at(cx, cy, R1 + 6, 0), [mx, my] = at(cx, cy, R2 - 62, ayan + 12), [mx2, my2] = at(cx, cy, R2 + 2, ayan)
  const [ax1, ay1] = at(cx, cy, R2 + 12, 0), [ax2, ay2] = at(cx, cy, R2 + 12, ayan)
  return svg(640, 480, lab.ayan, `${outer}${inner}
<line x1="${cx}" y1="${cy}" x2="${ex}" y2="${ey}" stroke="#3b3f9e" stroke-width="2.5"/><line x1="${cx}" y1="${cy}" x2="${mx2}" y2="${my2}" stroke="#e8730c" stroke-width="2.5"/>
<path d="M${ax1} ${ay1}A${R2 + 12} ${R2 + 12} 0 0 0 ${ax2} ${ay2}" fill="none" stroke="#c0392b" stroke-width="4"/>
${text(90, cy - 14, lab.eq, 't', 12, ' font-weight="700" style="fill:#3b3f9e"')}${text(mx, my, lab.mesh, 't', 12, ' font-weight="700" style="fill:#e8730c"')}
${text(cx, 18, lab.trop, 't', 13, ' font-weight="700" style="fill:#3b3f9e"')}${text(cx, cy + 70, lab.sid, 't', 12, ' font-weight="700"')}
${text(cx, 466, lab.ayan, 't', 14, ' font-weight="700" style="fill:#c0392b"')}`)
}

// ── 6. The wheel: 12 Raashis, 27 Nakshatrs, 108 padas, and the Moon going round ────────────────
export function wheel(l, signs, naks) {
  const cx = 320, cy = 320, R = 300
  const lab = l === 'hi' ? { moon: 'चंद्र: लगभग एक दिन में एक नक्षत्र' } : { moon: 'Moon: about one Nakshatr a day' }
  const ring1 = signs.map((s, i) => { const [x, y] = at(cx, cy, R - 22, i * 30 + 15); return sector(cx, cy, R - 44, R, i * 30, i * 30 + 30, tint(i), ' stroke="#fff" stroke-width="2"') + text(x, y, s, 't', 13, ' font-weight="700"') }).join('')
  const ring2 = naks.map((n, i) => {
    const a = i * 40 / 3, mid = a + 20 / 3, [x, y] = at(cx, cy, R - 92, mid)
    const rot = f1(-(180 + mid) + (mid > 90 && mid < 270 ? 0 : 180))
    return sector(cx, cy, R - 140, R - 48, a, a + 40 / 3, i % 2 ? '#efeaff' : '#fff4e6', ' stroke="#d8d0ee" stroke-width="1"') +
      text(x, y, `${i + 1} ${n}`, 't', 10, ` transform="rotate(${rot} ${x} ${y})"`)
  }).join('')
  const ticks = Array.from({ length: 108 }, (_, i) => { const a = i * 10 / 3, [x1, y1] = at(cx, cy, R - 140, a), [x2, y2] = at(cx, cy, R - 150 - (i % 4 ? 0 : 6), a); return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#7a3fa0" stroke-width="${i % 4 ? 1 : 2}"/>` }).join('')
  const [mx, my] = at(cx, cy, R - 170, 0)
  const style = `.moon{transform-origin:${cx}px ${cy}px;animation:mo 40.5s linear infinite}@keyframes mo{to{transform:rotate(-360deg)}}`
  return svg(640, 640, lab.moon, `${ring1}${ring2}${ticks}
<g class="moon"><circle cx="${mx}" cy="${my}" r="12" fill="#cfd8e8" stroke="#5b6b8a" stroke-width="2"/></g>
<circle cx="${cx}" cy="${cy}" r="${R - 190}" fill="none" class="ln"/>${text(cx, cy, lab.moon, 't', 13, ' font-weight="600"')}`, style)
}

// ── 7. Who rules each sign, and where each planet is exalted and falls ─────────────────────────
export function lordsWheel(l, signs, rasis, gname, gcol) {
  const cx = 320, cy = 300, R = 270
  const lab = l === 'hi' ? { ex: '▲ उच्च', de: '▼ नीच', title: 'राशियों के स्वामी, उच्च और नीच' } : { ex: '▲ exaltation', de: '▼ fall', title: 'Sign lords, exaltation and fall' }
  const body = rasis.map((r, i) => {
    const [x, y] = at(cx, cy, R - 24, i * 30 + 15), [lx, ly] = at(cx, cy, R - 70, i * 30 + 15)
    const marks = [...r.exalts.map((e) => ['▲', e]), ...r.falls.map((e) => ['▼', e])].map(([m, e], j) => {
      const [px, py] = at(cx, cy, R - 112 - j * 24, i * 30 + e.degree)
      return text(px, py, `${m}${gname(e.graha)} ${e.degree}°`, 't', 11, ` style="fill:${m === '▲' ? '#1f8a5b' : '#c0392b'}" font-weight="700"`)
    }).join('')
    return sector(cx, cy, R - 48, R, i * 30, i * 30 + 30, tint(i), ' stroke="#fff" stroke-width="2"') + text(x, y, signs[i], 't', 13, ' font-weight="700"') +
      sector(cx, cy, R - 90, R - 50, i * 30 + 2, i * 30 + 28, gcol[r.lord], ' opacity=".9"') + text(lx, ly, gname(r.lord), 't', 11, ' style="fill:#fff" font-weight="700"') + marks
  }).join('')
  return svg(640, 600, lab.title, `${body}${text(cx, cy - 10, lab.ex, 't', 14, ' style="fill:#1f8a5b" font-weight="700"')}${text(cx, cy + 14, lab.de, 't', 14, ' style="fill:#c0392b" font-weight="700"')}`)
}

// ── 8. Natural friendship, BPHS ch.3 v.55: a 7 × 7 grid ────────────────────────────────────────
export function friendGrid(l, order, rel, gname) {
  const x0 = 120, y0 = 70, c = 66
  const C = { friend: ['#1f8a5b', l === 'hi' ? 'मित्र' : 'friend'], neutral: ['#9a96b0', l === 'hi' ? 'सम' : 'neutral'], enemy: ['#c0392b', l === 'hi' ? 'शत्रु' : 'enemy'] }
  const head = l === 'hi' ? ['यह ग्रह (पंक्ति)', '…इस ग्रह को (स्तंभ) ऐसा मानता है'] : ['This planet (row)', '…regards this planet (column) as']
  const cells = order.map((a, i) => order.map((b, j) => {
    const x = x0 + j * c, y = y0 + i * c
    if (a === b) return `<rect x="${x}" y="${y}" width="${c - 4}" height="${c - 4}" rx="8" fill="#3b3f9e" opacity=".12"/>`
    const [col, w] = C[rel[a][b]]
    return `<rect x="${x}" y="${y}" width="${c - 4}" height="${c - 4}" rx="8" fill="${col}"/>${text(x + (c - 4) / 2, y + (c - 4) / 2, w, 't', 11, ' style="fill:#fff" font-weight="700"')}`
  }).join('')).join('')
  const rows = order.map((a, i) => text(x0 - 50, y0 + i * c + (c - 4) / 2, gname(a), 't', 13, ' font-weight="700"')).join('')
  const cols = order.map((b, j) => text(x0 + j * c + (c - 4) / 2, y0 - 16, gname(b), 't', 13, ' font-weight="700"')).join('')
  return svg(600, 560, head.join(' '), `${text(70, 30, head[0], 'm', 12)}${text(330, 30, head[1], 'm', 12)}${rows}${cols}${cells}`)
}

// ── 9. Temporary friendship, BPHS ch.3 v.56: counted from where a planet sits ───────────────────
export function temporaryWheel(l, friendHouses) {
  const cx = 230, cy = 230, R = 190
  const lab = l === 'hi' ? { me: 'ग्रह यहाँ', f: 'तात्कालिक मित्र', e: 'तात्कालिक शत्रु' } : { me: 'the planet', f: 'temporary friend', e: 'temporary enemy' }
  const cells = Array.from({ length: 12 }, (_, i) => {
    const h = i + 1, a = 90 - i * 30 - 15, fr = friendHouses.includes(h)
    const [x, y] = at(cx, cy, R - 45, a + 15)
    return sector(cx, cy, 70, R, a, a + 30, h === 1 ? '#3b3f9e' : fr ? '#1f8a5b' : '#c0392b', ' stroke="#fff" stroke-width="3" opacity=".9"') +
      text(x, y, h === 1 ? `1 · ${lab.me}` : String(h), 't', h === 1 ? 12 : 16, ' style="fill:#fff" font-weight="700"')
  }).join('')
  return svg(640, 460, `${lab.f} / ${lab.e}`, `${cells}
<rect x="455" y="170" width="20" height="20" rx="4" fill="#1f8a5b"/>${text(550, 181, lab.f, 't', 13)}
<rect x="455" y="210" width="20" height="20" rx="4" fill="#c0392b"/>${text(550, 221, lab.e, 't', 13)}`)
}

// ── 10. Aspects by house, BPHS ch.26 vv.2-5 ────────────────────────────────────────────────────
export function aspectWheels(l, panels, frac) {
  // panels: [{ title, full: [houses] }]. The first panel also shows the partial aspects of every planet.
  const one = (p, ox) => {
    const cx = ox + 150, cy = 165, R = 120
    const pos = (h) => at(cx, cy, R - 18, 90 - (h - 1) * 30)
    const houses = Array.from({ length: 12 }, (_, i) => { const [x, y] = pos(i + 1); return `<circle cx="${x}" cy="${y}" r="14" fill="${i === 0 ? '#3b3f9e' : p.full.includes(i + 1) ? '#e8730c' : '#ece6da'}"/>${text(x, y, i + 1, 't', 11, i === 0 || p.full.includes(i + 1) ? ' style="fill:#fff" font-weight="700"' : '')}` }).join('')
    const [hx, hy] = pos(1)
    const arrows = p.full.map((h) => { const [x, y] = pos(h); return `<line x1="${hx}" y1="${hy + 14}" x2="${x}" y2="${y}" stroke="#e8730c" stroke-width="3" marker-end="url(#ah2)" opacity=".85"/>` }).join('')
    const part = (p.partial || []).map(([h, f]) => { const [x, y] = pos(h); return `<line x1="${hx}" y1="${hy + 14}" x2="${x}" y2="${y}" stroke="#7a3fa0" stroke-width="1.6" stroke-dasharray="4 4"/>${text(f1((x + cx) / 2 + (x - cx) * .25), f1((y + cy) / 2 + (y - cy) * .25), frac(h), 't', 12, ' style="fill:#7a3fa0" font-weight="700"')}` }).join('')
    return `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" class="ln" stroke-width="2"/>${part}${arrows}${houses}${text(cx, 316, p.title, 't', 14, ' font-weight="700"')}`
  }
  return svg(1200, 330, panels.map((p) => p.title).join(' · '), `<defs><marker id="ah2" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="#e8730c"/></marker></defs>${panels.map((p, i) => one(p, i * 300)).join('')}`)
}

// ── 11. Aspect strength by degree, BPHS ch.26 vv.6-12 (virupas, 0 to 60) ───────────────────────
export function virupaChart(l, series) {
  // series: [{ name, color, values (every 2° from 0 to 360) }]
  const x0 = 60, y0 = 300, w = 540, h = 250
  const X = (d) => f1(x0 + d / 360 * w), Y = (v) => f1(y0 - v / 60 * h)
  const grid = [0, 15, 30, 45, 60].map((v) => `<line x1="${x0}" y1="${Y(v)}" x2="${x0 + w}" y2="${Y(v)}" class="ln"/>${text(x0 - 18, Y(v), v, 'm', 11)}`).join('') +
    Array.from({ length: 13 }, (_, i) => `${text(X(i * 30), y0 + 16, `${i * 30}°`, 'm', 10)}`).join('')
  const lines = series.map((s, k) => `<polyline points="${s.values.map((v, i) => `${X(i * 2)},${Y(v ?? 0)}`).join(' ')}" fill="none" stroke="${s.color}" stroke-width="${k ? 2.2 : 3.2}" opacity=".9" ${k ? 'stroke-dasharray="6 3"' : ''}/>`).join('')
  const legend = series.map((s, k) => `<rect x="${x0 + k * 135}" y="20" width="16" height="6" fill="${s.color}"/>${text(x0 + k * 135 + 64, 24, s.name, 't', 12)}`).join('')
  const ax = l === 'hi' ? ['विरूप', 'ग्रह से दूरी (अंश)'] : ['virupas', 'distance from the planet (degrees)']
  return svg(640, 350, ax.join(' / '), `${legend}${grid}${lines}${text(20, 160, ax[0], 'm', 11, ' transform="rotate(-90 20 160)"')}${text(330, 338, ax[1], 'm', 12)}`)
}

// ── 12. Dignity along the zodiac: own signs, Mul-Trikon, exaltation and fall points ────────────
export function dignityStrips(l, order, planets, gname, gcol, signs) {
  const x0 = 90, w = 520, rowH = 44, y0 = 50
  const X = (lon) => f1(x0 + lon / 360 * w)
  const lab = l === 'hi' ? ['स्वराशि', 'मूलत्रिकोण', '▲ उच्च बिंदु', '▼ नीच बिंदु'] : ['own sign', 'Mul-Trikon', '▲ exaltation point', '▼ fall point']
  const head = signs.map((s, i) => `${text(X(i * 30 + 15), y0 - 14, s.slice(0, 4), 'm', 10)}`).join('')
  const rows = order.map((g, k) => {
    const p = planets[g], y = y0 + k * rowH
    const cells = Array.from({ length: 12 }, (_, i) => `<rect x="${X(i * 30)}" y="${y}" width="${f1(w / 12)}" height="26" fill="${p.owns.includes(i) ? gcol[g] : '#ece6da'}" opacity="${p.owns.includes(i) ? .55 : .5}" stroke="#fff"/>`).join('')
    const [ms, ma, mb] = p.moolatrikona
    const mt = `<rect x="${X(ms * 30 + ma)}" y="${y + 19}" width="${f1((mb - ma) / 360 * w)}" height="7" fill="#e8b400"/>`
    const ex = p.exaltation[0] * 30 + p.exaltation[1], de = p.debilitation[0] * 30 + p.debilitation[1]
    return `${text(x0 - 44, y + 13, gname(g), 't', 13, ' font-weight="700"')}${cells}${mt}
${text(X(ex), y + 10, '▲', 't', 14, ' style="fill:#1f8a5b"')}${text(X(de), y + 10, '▼', 't', 14, ' style="fill:#c0392b"')}`
  }).join('')
  const ly = y0 + order.length * rowH + 12
  const legend = `<rect x="${x0}" y="${ly}" width="16" height="12" fill="#3b3f9e" opacity=".55"/>${text(x0 + 55, ly + 6, lab[0], 't', 12)}
<rect x="${x0 + 120}" y="${ly + 3}" width="16" height="7" fill="#e8b400"/>${text(x0 + 185, ly + 6, lab[1], 't', 12)}
${text(x0 + 290, ly + 6, lab[2], 't', 12, ' style="fill:#1f8a5b"')}${text(x0 + 430, ly + 6, lab[3], 't', 12, ' style="fill:#c0392b"')}`
  return svg(640, ly + 30, lab.join(' · '), head + rows + legend)
}

// ── 13. The five stages by degree, BPHS ch.45 vv.3-4 ───────────────────────────────────────────
export function stagesBar(l, names, grades) {
  const x0 = 120, w = 480, cols = ['#7fc8a9', '#3fa35b', '#1f8a5b', '#d9a441', '#9a96b0']
  const row = (y, rev, label) => `${text(x0 - 58, y + 20, label, 't', 13, ' font-weight="700"')}` + names.map((n, i) => {
    const k = rev ? 4 - i : i
    return `<rect x="${x0 + i * w / 5}" y="${y}" width="${w / 5 - 3}" height="40" rx="6" fill="${cols[k]}"/>${text(x0 + (i + .5) * w / 5, y + 14, names[k], 't', 12, ' style="fill:#fff" font-weight="700"')}${text(x0 + (i + .5) * w / 5, y + 30, grades[k], 't', 11, ' style="fill:#fff"')}`
  }).join('')
  const ticks = [0, 6, 12, 18, 24, 30].map((d) => text(x0 + d / 30 * w, 132, `${d}°`, 'm', 11)).join('')
  const lab = l === 'hi' ? ['विषम राशि', 'सम राशि'] : ['Odd sign', 'Even sign']
  return svg(640, 150, lab.join(' / '), row(20, false, lab[0]) + row(72, true, lab[1]) + ticks)
}

// ── 14. A North Indian chart (the worked example) ───────────────────────────────────────────────
export function northChart(l, lagna, byHouse, mark = {}, label = null) {
  // House centres for a 400 × 400 North Indian square; house 1 is the top diamond.
  const C = { 1: [200, 110], 2: [100, 45], 3: [45, 100], 4: [110, 200], 5: [45, 300], 6: [100, 355], 7: [200, 290], 8: [300, 355], 9: [355, 300], 10: [290, 200], 11: [355, 100], 12: [300, 45] }
  const lines = '<rect x="2" y="2" width="396" height="396" fill="none" class="ink" stroke-width="2.5"/><path d="M2 2L398 398M398 2L2 398M200 2L2 200L200 398L398 200Z" fill="none" class="ink" stroke-width="2"/>'
  const cells = Object.entries(C).map(([h, [x, y]]) => {
    const sign = (lagna + Number(h) - 1) % 12 + 1, gs = byHouse[h] || []
    const hl = mark[h] ? `<circle cx="${x}" cy="${y}" r="34" fill="${mark[h]}" opacity=".18"/>` : ''
    return `${hl}${text(x, y - 18 - (gs.length > 2 ? 8 : 0), sign, 'm', 12)}${gs.map((g, i) => text(x, y + i * 15 - (gs.length > 2 ? 8 : 0), g, 't', 12, ' font-weight="700"')).join('')}`
  }).join('')
  const lab = label || (l === 'hi' ? 'उदाहरण कुंडली (उत्तर भारतीय शैली)' : 'The example chart (North Indian style)')
  return svg(400, 400, lab, lines + cells)
}

// ── 15. The reading steps, as a flow ───────────────────────────────────────────────────────────
export function stepsFlow(l, steps) {
  const w = 152, h = 64, gap = 14, perRow = 4
  const box = (s, i) => {
    const r = Math.floor(i / perRow), c = r % 2 ? perRow - 1 - (i % perRow) : i % perRow
    const x = 10 + c * (w + gap), y = 10 + r * (h + 40)
    const words = s.split(' '), lines = []
    for (const wd of words) { const last = lines[lines.length - 1]; if (last && (last + ' ' + wd).length <= 18) lines[lines.length - 1] = last + ' ' + wd; else lines.push(wd) }
    return { x, y, svg: `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${['#3b3f9e', '#7a3fa0', '#e8730c', '#1f8a5b'][i % 4]}"/>${text(x + 16, y + 16, i + 1, 't', 13, ' style="fill:#fff" font-weight="800"')}${lines.slice(0, 3).map((t, k) => text(x + w / 2 + 6, y + h / 2 + (k - (Math.min(lines.length, 3) - 1) / 2) * 15, t, 't', 12, ' style="fill:#fff" font-weight="600"')).join('')}` }
  }
  const bs = steps.map(box)
  const arrows = bs.slice(1).map((b, i) => { const a = bs[i]; const sameRow = a.y === b.y
    return sameRow ? `<line x1="${a.x < b.x ? a.x + w : a.x}" y1="${a.y + h / 2}" x2="${a.x < b.x ? b.x - 2 : b.x + w + 2}" y2="${b.y + h / 2}" class="ink" stroke-width="2" marker-end="url(#ah3)"/>`
      : `<line x1="${a.x + w / 2}" y1="${a.y + h}" x2="${b.x + w / 2}" y2="${b.y - 2}" class="ink" stroke-width="2" marker-end="url(#ah3)"/>` }).join('')
  const rows = Math.ceil(steps.length / perRow)
  return svg(10 + perRow * (w + gap), 20 + rows * (h + 40) - 40, steps.join(' → '), `<defs><marker id="ah3" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="#888"/></marker></defs>${arrows}${bs.map((b) => b.svg).join('')}`)
}
