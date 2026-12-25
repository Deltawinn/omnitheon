// Une rangée de sceaux qu'on fait glisser du doigt. Elle tourne en boucle : après le dernier vient le premier.
import { h } from './outils.js';
const boucle = (d, n) => ((d + n / 2) % n + n) % n - n / 2, borne = (v, a, b) => Math.min(b, Math.max(a, v));
export function carrousel(zone, { images, noms, i = 0, t, petit = .64, ombre = '0 12px 17px rgba(60,42,18,.3)', milieu, sur, passe, touche }) {
  const n = images.length, L = images.map((s, k) => { const m = h(`<img class="car" src="${s}" alt="" draggable="false" style="filter:drop-shadow(${ombre})">`); zone.append(m); return m; });
  let pos = i, but = i, vu = i, g = 0, der = 0, T = t, my = 0, pris = null;
  zone.classList.add('glisse'); zone.tabIndex = 0; zone.setAttribute('role', 'group'); const dire = () => zone.setAttribute('aria-label', `Sceau choisi : ${noms[vu]}. Glisse pour changer.`); dire();
  const place = () => {
    const ec = 195 - T * .1; L.forEach((m, k) => { const d = boucle(k - pos, n), a = Math.abs(d), s = 1 - (1 - petit) * Math.min(1, a); m.style.width = T + 'px'; m.style.transform = `translate(${195 + d * ec - T / 2}px,${my - T / 2 + Math.min(1, a) * T * .02}px) scale(${s})`; m.style.opacity = a <= 1 ? 1 - .05 * a : Math.max(0, 1.9 * (1.5 - a)); m.style.zIndex = a < .5 ? 2 : 1; });
    sur?.(k => Math.max(0, 1 - Math.abs(boucle(k - pos, n)))); const q = ((Math.round(pos) % n) + n) % n; if (q !== vu) { vu = q; dire(); passe?.(q); }
  };
  const anime = m => { if (!zone.isConnected || pris) return g = 0; const d = Math.min(.05, (m - der) / 1000); der = m; pos += (but - pos) * (1 - Math.exp(-d * 13)); if (Math.abs(but - pos) < .002) { pos = but = ((but % n) + n) % n; place(); return g = 0; } place(); g = requestAnimationFrame(anime); };
  const aller = b => { but = b; if (!g) { der = performance.now(); g = requestAnimationFrame(anime); } };
  new ResizeObserver(() => { const H = zone.clientHeight; if (!H) return; my = milieu ?? H / 2; T = Math.min(t, milieu ? t : H); place(); }).observe(zone);
  zone.addEventListener('pointerdown', p => { if (pris || (p.button && p.pointerType === 'mouse')) return; const z = zone.getBoundingClientRect(); pris = { id: p.pointerId, z: z.width / zone.clientWidth, g: z.left, h: z.top, x0: p.clientX, y0: p.clientY, x: p.clientX, t: performance.now(), v: 0, p0: pos, d: 0 }; cancelAnimationFrame(g); g = 0; try { zone.setPointerCapture(p.pointerId); } catch { } });
  zone.addEventListener('pointermove', p => { if (pris?.id !== p.pointerId) return; const m = performance.now(), dx = (p.clientX - pris.x) / pris.z, dt = Math.max(1, m - pris.t); pris.v = pris.v * .6 + dx / dt * .4; pris.x = p.clientX; pris.t = m; pris.d = Math.max(pris.d, Math.abs(p.clientX - pris.x0) / pris.z); if (pris.d < 6) return; pos = pris.p0 - (p.clientX - pris.x0) / pris.z / (195 - T * .1); place(); });
  const fin = p => { if (pris?.id !== p.pointerId) return; const q = pris, dx = (p.clientX - q.x0) / q.z; pris = null; if (q.d < 6 && p.type === 'pointerup') { const x = (p.clientX - q.g) / q.z, y = (p.clientY - q.h) / q.z; if (Math.abs(y - my) > T / 2 + 6) return aller(Math.round(pos)); if (Math.abs(x - 195) < T / 2) return touche ? touche(vu) : aller(Math.round(pos)); return aller(Math.round(pos) + (x < 195 ? -1 : 1)); }
    const v = performance.now() - q.t > 90 ? 0 : q.v, a = Math.round(q.p0); aller(Math.abs(v) > .35 && Math.sign(v) === Math.sign(dx) ? borne(v < 0 ? Math.ceil(pos) : Math.floor(pos), a - 2, a + 2) : Math.abs(dx) > 48 && Math.round(pos) === a ? a - Math.sign(dx) : Math.round(pos)); };
  zone.addEventListener('pointerup', fin); zone.addEventListener('pointercancel', fin);
  zone.addEventListener('keydown', k => { if (k.key === 'ArrowRight') aller(Math.round(but) + 1); else if (k.key === 'ArrowLeft') aller(Math.round(but) - 1); else if (k.key === 'Enter' && touche) touche(vu); });
  return { suivant: () => aller(Math.round(but) + 1), choisi: () => vu };
}
