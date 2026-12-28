// La carte en main : on l'incline du doigt, sans jamais la retourner, et la lumière glisse dessus.
// Commune et Rare : un reflet doux. Super Rare : l'illustration irisée. Ultra Rare : une poudre d'or. Légendaire et Prime : toute l'image brille, avec la couronne de l'éclipse sous le doigt.
import { h, ver, grande } from './outils.js';
const calme = matchMedia('(prefers-reduced-motion: reduce)'), MAX = 34, borne = (v, a, b) => Math.min(b, Math.max(a, v));
// au-delà du bout du geste, la carte résiste : elle ne peut pas se retourner
const mou = v => MAX * Math.tanh(v / MAX);
let poudre = '';
// la poudre : un grain fin, tiré une seule fois. Deux couches qui glissent l'une sur l'autre allument puis éteignent chaque point.
function grain() {
  if (poudre) return poudre; const N = 220, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'); let g = 77; const al = () => (g = (g * 16807) % 2147483647) / 2147483647;
  x.fillStyle = '#2a2a2a'; x.fillRect(0, 0, N, N); for (let i = 0; i < 5200; i++) { const v = 90 + al() * 165, t = al(), r = .45 + al() * .8; x.fillStyle = `rgb(${v | 0},${(v * (.86 + t * .14)) | 0},${(v * (.66 + t * .34)) | 0})`; x.beginPath(); x.arc(al() * N, al() * N, r, 0, 7); x.fill(); }
  document.documentElement.style.setProperty('--poudre', `url(${poudre = c.toDataURL()})`); return poudre;
}
// o.touche : ce que fait un toucher bref ; o.berce : la carte se balance toute seule quand on ne la touche pas ; o.zoom : deux doigts la rapprochent ; o.bouge : premier geste
export function carteEnMain(id, e, w, o = {}) {
  const r = ver(id, e).r; if (r > 2) grain();
  const el = h(`<div class="mn" style="--w:${w}px;width:${w}px;height:${(w * 1.4).toFixed(1)}px"><div class="mn-o"></div><div class="mn-c">${[4, 3, 2, 1].map(z => `<i class="mn-t" style="transform:translateZ(${-z * .9}px)"></i>`).join('')}<div class="mn-f r${r}">${grande(id, e, w, 'filter:none;box-shadow:none')}${r > 1 ? '<i class="holo"></i>' : ''}${r > 2 ? '<i class="pou"></i>' : ''}${r > 3 ? '<i class="cour"></i>' : ''}<i class="ref"></i></div></div></div>`), c = el.querySelector('.mn-c'), S = el.style;
  const D = new Map(); let x = 0, y = 0, z = 1, vx = 0, vy = 0, vz = 0, bx = 0, by = 0, bz = 1, a0 = null, img = 0, der = 0, t0 = 0, tap = null, lent = 16, nb = 0, repos = performance.now();
  const peindre = () => { S.setProperty('--rx', `${x.toFixed(2)}deg`); S.setProperty('--ry', `${y.toFixed(2)}deg`); S.setProperty('--z', z.toFixed(3)); S.setProperty('--lx', `${(50 + y / MAX * 58).toFixed(1)}%`); S.setProperty('--ly', `${(42 - x / MAX * 58).toFixed(1)}%`); S.setProperty('--qx', `${borne(50 + y / MAX * 48, 0, 100).toFixed(1)}%`); S.setProperty('--qy', `${borne(50 - x / MAX * 48, 0, 100).toFixed(1)}%`); S.setProperty('--px', (y * 1.1).toFixed(1)); S.setProperty('--py', (x * 1.1).toFixed(1)); S.setProperty('--f', Math.min(1, Math.hypot(x, y) / 20).toFixed(3)); };
  const pas = m => {
    if (!el.isConnected && t0) { img = 0; return; } t0 ||= m; if (der && m - der < 200) { lent += (m - der - lent) * .06; if (lent > 30 && ++nb > 50) el.classList.add('leger'); }
    const d = Math.min(.032, (m - (der || m)) / 1000); der = m; const tenu = D.size > 0;
    if (!tenu && o.berce && !calme.matches) { const s = (m - repos) / 1000, k = Math.min(1, s / 1.6); bx = Math.sin(s * .9) * 5 * k; by = Math.sin(s * .62 + .4) * 10 * k; }
    // tenue, la carte suit le doigt ; lâchée, elle revient en se balançant un peu
    const K = tenu ? 420 : 90, C = tenu ? 34 : 9; vx += ((bx - x) * K - vx * C) * d; vy += ((by - y) * K - vy * C) * d; vz += ((bz - z) * 260 - vz * 28) * d; x += vx * d; y += vy * d; z += vz * d; peindre();
    if (!tenu && !(o.berce && !calme.matches) && Math.abs(x) + Math.abs(y) + Math.abs(vx) + Math.abs(vy) < .06 && Math.abs(z - 1) < .002) { x = y = vx = vy = vz = 0; z = 1; peindre(); img = 0; der = 0; return; }
    img = requestAnimationFrame(pas);
  };
  const lancer = () => { if (!img) { der = 0; img = requestAnimationFrame(pas); } }, ecart = () => { const [p, q] = [...D.values()]; return Math.hypot(p.x - q.x, p.y - q.y) || 1; };
  const poser = () => { a0 = { x: 0, y: 0, bx, by, z: D.size > 1 ? ecart() : 0, bz }; for (const p of D.values()) { a0.x += p.x / D.size; a0.y += p.y / D.size; } };
  el.addEventListener('pointerdown', p => { if (D.size > 1 || (p.button && p.pointerType === 'mouse')) return; p.preventDefault(); D.set(p.pointerId, { x: p.clientX, y: p.clientY }); try { el.setPointerCapture(p.pointerId); } catch { } if (D.size === 1) { bx = x; by = y; tap = { x: p.clientX, y: p.clientY, t: performance.now() }; } else tap = null; poser(); lancer(); });
  el.addEventListener('pointermove', p => { const q = D.get(p.pointerId); if (!q) return; q.x = p.clientX; q.y = p.clientY; let mx = 0, my = 0; for (const s of D.values()) { mx += s.x / D.size; my += s.y / D.size; } if (tap && Math.hypot(p.clientX - tap.x, p.clientY - tap.y) > 7) { tap = null; o.bouge?.(); } if (tap) return; by = mou(a0.by + (mx - a0.x) * .3); bx = mou(a0.bx - (my - a0.y) * .3); if (D.size > 1 && o.zoom) bz = borne(a0.bz * ecart() / a0.z, .9, o.zoom); });
  const fin = p => { if (!D.delete(p.pointerId)) return; if (D.size) return poser(); const b = tap && p.type === 'pointerup' && performance.now() - tap.t < 420; tap = null; bx = by = 0; bz = 1; repos = performance.now(); lancer(); if (b) o.touche?.(); };
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(n, fin);
  // au clavier : les flèches l'inclinent
  if (o.berce) { el.tabIndex = 0; el.setAttribute('role', 'img'); el.setAttribute('aria-label', el.querySelector('img').alt); el.onkeydown = k => { const q = { ArrowLeft: [0, -7], ArrowRight: [0, 7], ArrowUp: [7, 0], ArrowDown: [-7, 0] }[k.key]; if (!q) return; k.preventDefault(); vx += q[0] * 34; vy += q[1] * 34; o.bouge?.(); lancer(); }; }
  // elle arrive un peu de biais : la lumière passe dessus une première fois
  if (o.entree !== false && !calme.matches) { y = -26; x = 7; } peindre(); lancer(); return el;
}
