// Un ruban de cartes : il défile seul vers la gauche, on l'attrape du doigt, on le lance, puis il reprend son pas.
import { h } from './outils.js';
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
export function ruban(zone, { cartes, w, ecart = 10, pas = 24, image, touche }) {           // pas : points par seconde
  const st = w + ecart, n = cartes.length, vus = Math.min(n, Math.ceil(390 / st) + 2), T = [], piste = h('<div class="rub-p"></div>'); zone.classList.add('rub'); zone.append(piste);
  for (let i = 0; i < vus; i++) { const m = h(`<img class="ct" alt="" draggable="false" style="width:${w}px;height:${w * 1.4}px">`); piste.append(m); T.push(m); }
  let x = 0, v = pas, der = 0, pris = null, fini = false;
  const mod = (a, b) => ((a % b) + b) % b, poser = () => { const a = Math.floor(x / st); for (let i = 0; i < vus; i++) { const k = a + i, m = T[mod(k, vus)], c = cartes[mod(k, n)]; if (m._c !== c) { m._c = c; m.src = image(c); m.alt = ''; } m.style.transform = `translate3d(${(k * st - x + ecart).toFixed(2)}px,0,0)`; } };
  const tic = t => { if (fini || !zone.isConnected && der) return; const d = der ? Math.min(.05, (t - der) / 1000) : 0; der = t; if (!pris) { v += ((calme ? 0 : pas) - v) * (1 - Math.exp(-d * 2.2)); x += v * d; poser(); } requestAnimationFrame(tic); }; poser(); requestAnimationFrame(tic);
  zone.addEventListener('pointerdown', p => { if (pris) return; const b = zone.getBoundingClientRect(); pris = { id: p.pointerId, z: b.width / 390, g: b.left, x0: p.clientX, px: p.clientX, d: 0, x, v: 0, t: performance.now() }; try { zone.setPointerCapture(p.pointerId); } catch { } });
  zone.addEventListener('pointermove', p => { if (pris?.id !== p.pointerId) return; const t = performance.now(), dx = (p.clientX - pris.px) / pris.z, dt = Math.max(4, t - pris.t); pris.v = pris.v * .65 - dx / dt * 1000 * .35; pris.px = p.clientX; pris.t = t; pris.d = Math.max(pris.d, Math.abs(p.clientX - pris.x0) / pris.z); x = pris.x - (p.clientX - pris.x0) / pris.z; poser(); });
  const fin = p => { if (pris?.id !== p.pointerId) return; const q = pris; pris = null; if (q.d < 7 && p.type === 'pointerup') { v = 0; const k = Math.floor(((p.clientX - q.g) / q.z + x - ecart / 2) / st); touche?.(cartes[mod(k, n)]); } else v = performance.now() - q.t > 90 ? 0 : Math.max(-2600, Math.min(2600, q.v)); };
  zone.addEventListener('pointerup', fin); zone.addEventListener('pointercancel', fin);
  return { changer(L) { cartes = L; x = 0; v = pas; T.forEach(m => { m._c = null; }); poser(); zone.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260 }); }, arreter() { fini = true; } };
}
