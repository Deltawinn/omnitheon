// Effets : particules, ondes, foudre. Tout est dessiné en coordonnées du jeu (390 de large).
let t, x, L = [], actif = false, der = 0, W = 390, H = 780, D = 1, amb = null, reste = 0;
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches, lueurs = {};
const rnd = (a, b) => a + Math.random() * (b - a);
export function lancerFx(c) { t = c; x = c.getContext('2d'); }
export function tailleFx(h, k) { H = h; D = Math.min(2, (window.devicePixelRatio || 1) * k); t.width = W * D; t.height = H * D; t.style.width = W + 'px'; t.style.height = H + 'px'; }
function lueur(c0) { let c = c0; if (lueurs[c]) return lueurs[c]; const s = document.createElement('canvas'); s.width = s.height = 64; const g = s.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); if (c.length === 4) c = '#' + [...c.slice(1)].map(v => v + v).join(''); r.addColorStop(0, '#fff'); r.addColorStop(.18, c); r.addColorStop(.5, c + '55'); r.addColorStop(1, c + '00'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return lueurs[c0] = s; }
function demarrer() { if (actif) return; actif = true; der = performance.now(); requestAnimationFrame(boucle); }
function boucle(n) {
  const d = Math.min(.05, (n - der) / 1000); der = n; x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, W, H);
  if (amb) { reste += d * amb.n; while (reste > 1) { reste--; amb.f(); } }
  for (let i = L.length - 1; i >= 0; i--) { const p = L[i]; p.v += d; if (p.v < 0) continue; const k = p.v / p.d; if (k >= 1) { L.splice(i, 1); continue; } try { p.f(p, k, d); } catch { L.splice(i, 1); } }
  x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  if (L.length || amb) requestAnimationFrame(boucle); else { actif = false; x.clearRect(0, 0, W, H); }
}
const ajouter = (d, f, o = {}) => { L.push({ v: -(o.t || 0), d, f, ...o }); demarrer(); };
const grain = (p, k, d) => { p.vx *= p.fr; p.vy = p.vy * p.fr + p.g * d; p.x += p.vx * d; p.y += p.vy * d; const s = p.s * (1 - k * k); x.globalCompositeOperation = 'lighter'; x.globalAlpha = Math.min(1, (1 - k) * 1.6); x.drawImage(lueur(p.c), p.x - s, p.y - s, s * 2, s * 2); };
export function eclat(px, py, { n = 22, c = ['#FFD36B', '#FF9A3C'], v = 190, s = 7, d = .7, g = 160, fr = .955, r = 0, t = 0 } = {}) {
  if (calme) n = Math.ceil(n / 4); for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), w = rnd(.2, 1) * v; ajouter(rnd(.5, 1) * d, grain, { x: px + Math.cos(a) * r, y: py + Math.sin(a) * r, vx: Math.cos(a) * w, vy: Math.sin(a) * w, g, fr, s: rnd(.4, 1) * s, c: c[i % c.length], t }); }
}
export function monter(px, py, { n = 16, c = ['#9BFFB0', '#E8FFD0'], l = 40, s = 6, d = 1.1, h = 70 } = {}) { for (let i = 0; i < n; i++) ajouter(rnd(.6, 1) * d, grain, { x: px + rnd(-l, l), y: py + rnd(-10, 34), vx: rnd(-8, 8), vy: -rnd(.5, 1) * h, g: -30, fr: .99, s: rnd(.4, 1) * s, c: c[i % c.length], t: rnd(0, .3) }); }
export function aspirer(px, py, { n = 34, c = ['#48FFE0', '#1A8F88', '#B8FFF2'], r = 90, d = .9 } = {}) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), R = rnd(.5, 1) * r; ajouter(d * rnd(.6, 1), (p, k) => { const q = 1 - k * k, b = p.a + k * 5; x.globalCompositeOperation = 'lighter'; x.globalAlpha = k; const s = p.s * q + 1; x.drawImage(lueur(p.c), px + Math.cos(b) * p.R * q - s, py + Math.sin(b) * p.R * q * .7 - s, s * 2, s * 2); }, { a, R, s: rnd(3, 9), c: c[i % c.length], t: rnd(0, .25) }); } }
export function onde(px, py, { c = '#FFE9A8', r = 90, d = .5, e = 9, t = 0 } = {}) { ajouter(d, (p, k) => { const q = 1 - (1 - k) ** 3; x.globalCompositeOperation = 'lighter'; x.globalAlpha = (1 - k) * .9; x.strokeStyle = c; x.lineWidth = e * (1 - k) + .5; x.beginPath(); x.ellipse(px, py, r * q, r * q * .92, 0, 0, 7); x.stroke(); }, { t }); }
export function flash(px, py, { c = '#FFF2C4', r = 90, d = .22, t = 0 } = {}) { ajouter(d, (p, k) => { const s = r * (1 + k * .4); x.globalCompositeOperation = 'lighter'; x.globalAlpha = 1 - k; x.drawImage(lueur(c), px - s, py - s, s * 2, s * 2); }, { t }); }
export function entaille(px, py, { a = -.7, l = 70, c = '#FFF', d = .26, t = 0 } = {}) { ajouter(d, (p, k) => { const q = Math.min(1, k * 3), o = Math.max(0, (k - .35) / .65), X = Math.cos(a), Y = Math.sin(a), e = 7 * (1 - o); x.globalCompositeOperation = 'lighter'; x.globalAlpha = 1 - o; x.fillStyle = c; x.beginPath(); const x0 = px - X * l, y0 = py - Y * l, x1 = px - X * l + X * 2 * l * q, y1 = py - Y * l + Y * 2 * l * q; x.moveTo(x0, y0); x.quadraticCurveTo((x0 + x1) / 2 - Y * e, (y0 + y1) / 2 + X * e, x1, y1); x.quadraticCurveTo((x0 + x1) / 2 + Y * e, (y0 + y1) / 2 - X * e, x0, y0); x.fill(); }, { t }); }
export function foudre(x0, y0, x1, y1, { c = '#8FC4FF', d = .5, n = 3, t = 0 } = {}) {
  const trace = () => { let P = [[x0, y0], [x1, y1]], o = Math.hypot(x1 - x0, y1 - y0) * .16; for (let i = 0; i < 6; i++) { const Q = [P[0]]; for (let j = 1; j < P.length; j++) { const [a, b] = P[j - 1], [e, f] = P[j]; Q.push([(a + e) / 2 + rnd(-o, o), (b + f) / 2 + rnd(-o, o) * .5], P[j]); } P = Q; o *= .52; } return P; };
  for (let i = 0; i < n; i++) ajouter(d, (p, k) => { if (!p.P || Math.random() < .3) p.P = trace(); x.globalCompositeOperation = 'lighter'; x.lineJoin = 'round'; for (const [e, a, w] of [[13, .16, c], [5, .5, c], [1.8, 1, '#fff']]) { x.globalAlpha = a * (1 - k) * (i ? .5 : 1); x.strokeStyle = w; x.lineWidth = e; x.beginPath(); p.P.forEach(([a, b], j) => j ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); } }, { t: t + i * .04 });
}
export function trait(x0, y0, x1, y1, { c = '#FFD36B', d = .45, s = 12, courbe = 40, n = 1, t = 0, fin } = {}) { for (let i = 0; i < n; i++) ajouter(d, (p, k) => { const q = k * k * (3 - 2 * k), mx = (x0 + x1) / 2 + p.o, my = (y0 + y1) / 2 - 10, u = 1 - q, a = u * u * x0 + 2 * u * q * mx + q * q * x1, b = u * u * y0 + 2 * u * q * my + q * q * y1; x.globalCompositeOperation = 'lighter'; x.globalAlpha = 1; x.drawImage(lueur(c), a - s, b - s, s * 2, s * 2); if (Math.random() < .8) ajouter(.4, grain, { x: a, y: b, vx: rnd(-20, 20), vy: rnd(-20, 20), g: 0, fr: .95, s: s * .55, c }); if (k > .94 && !p.z) { p.z = 1; fin?.(); } }, { o: rnd(-courbe, courbe), t: t + i * .07 }); }
export function etoiles(px, py, { n = 30, r = 120 } = {}) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), R = rnd(.2, 1) * r; ajouter(rnd(.7, 1.5), (p, k) => { const s = p.s * Math.sin(k * 3.14); x.globalCompositeOperation = 'lighter'; x.globalAlpha = Math.sin(k * 3.14); x.fillStyle = '#FFF4CC'; const X = px + Math.cos(a) * R, Y = py + Math.sin(a) * R; x.beginPath(); for (let j = 0; j < 8; j++) { const b = j * Math.PI / 4, q = j % 2 ? s * .22 : s; x.lineTo(X + Math.cos(b) * q, Y + Math.sin(b) * q); } x.fill(); }, { s: rnd(3, 9), t: rnd(0, .7) }); } }
export function decor(nom) {
  const f = { c: { n: 5, f: () => ajouter(rnd(3, 6), grain, { x: rnd(0, W), y: rnd(H * .3, H), vx: rnd(-6, 6), vy: -rnd(8, 26), g: 0, fr: 1, s: rnd(1.4, 3.6), c: '#FFE9B0' }) },
    t: { n: 5, f: () => ajouter(rnd(4, 7), grain, { x: rnd(0, W), y: rnd(H * .2, H), vx: rnd(-10, 10), vy: -rnd(4, 14), g: 0, fr: 1, s: rnd(1.2, 3.2), c: '#FFD98A' }) },
    a: { n: 6, f: () => ajouter(rnd(3, 6), grain, { x: rnd(0, W), y: rnd(H * .35, H), vx: rnd(-9, 9), vy: -rnd(6, 20), g: 0, fr: 1, s: rnd(1.6, 4.4), c: Math.random() < .8 ? '#B79CFF' : '#FFC25A' }) } }[nom];
  amb = calme ? null : f || null; if (amb) demarrer();
}
