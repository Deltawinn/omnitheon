// Le signe du jeu : l'anneau de l'éclipse, ses cinq gemmes, le temple et son feu. Sur l'écran titre, l'anneau tourne autour de son axe.
const G5 = [['#ff8a7a', '#cf3a34', '#7d1414'], ['#9af0e2', '#33c4b1', '#0d6a5f'], ['#a9c8ff', '#4d82e8', '#173a8a'], ['#ffffff', '#f1e7dd', '#a59a8c'], ['#8ff0bd', '#1fb06f', '#0a5a36']], R = 62;
let N = 0;
const defs = (u, halo) => `<defs>
<radialGradient id="${u}h" cx="50%" cy="50%" r="50%"><stop offset="38%" stop-color="#ffe6b8" stop-opacity="0"/><stop offset="42%" stop-color="#ffe9c0" stop-opacity="${.62 * halo}"/><stop offset="52%" stop-color="#f7d58a" stop-opacity="${.24 * halo}"/><stop offset="74%" stop-color="#eec06a" stop-opacity="${.07 * halo}"/><stop offset="100%" stop-color="#e9b45a" stop-opacity="0"/></radialGradient>
<linearGradient id="${u}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6dc"/><stop offset=".5" stop-color="#eec877"/><stop offset="1" stop-color="#b98835"/></linearGradient>
<linearGradient id="${u}p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a79b84"/><stop offset="1" stop-color="#fff4d8"/></linearGradient>
<linearGradient id="${u}f" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff6d4"/><stop offset=".5" stop-color="#ffb84d"/><stop offset="1" stop-color="#e8a13a" stop-opacity=".15"/></linearGradient>
${G5.map((g, i) => `<radialGradient id="${u}g${i}" cx="36%" cy="30%" r="75%"><stop offset="0" stop-color="${g[0]}"/><stop offset=".5" stop-color="${g[1]}"/><stop offset="1" stop-color="${g[2]}"/></radialGradient>`).join('')}</defs>`;
const temple = u => `<rect x="93.4" y="92" width="13.2" height="31" fill="url(#${u}f)"/><path d="M100 62 62.5 82.5h75z" fill="url(#${u}p)"/><rect x="64" y="83.6" width="72" height="3.6" fill="url(#${u}p)"/>${[67, 81.6, 109.8, 124.4].map(x => `<rect x="${x}" y="88" width="8.6" height="35" fill="url(#${u}p)"/>`).join('')}<rect x="62" y="123.6" width="76" height="4.2" fill="#fff4d8"/><rect x="57" y="128.6" width="86" height="4.2" fill="#fff4d8" opacity=".85"/>`;
// l'anneau vu sous l'angle th (radians) : ce qui passe derrière le temple, ce qui passe devant
function faces(u, th) {
  const co = Math.cos(th), si = Math.sin(th), rx = Math.max(R * Math.abs(co), .8), av = co * si > 0 ? 1 : 0, face = Math.abs(si) < .02;
  const P = G5.map((g, i) => { const a = (-90 + 72 * i) * Math.PI / 180; return [100 + R * Math.cos(a) * co, 100 + R * Math.sin(a), Math.cos(a) * si, i]; });
  const gemme = ([x, y, z, i]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(7.2 * (1 + z * .2)).toFixed(2)}" fill="url(#${u}g${i})" stroke="url(#${u}a)" stroke-width="1.8"${z < -.02 ? ' opacity=".8"' : ''}/>`;
  const arc = (devant) => `<path d="M100 ${100 - R}A${rx.toFixed(2)} ${R} 0 0 ${devant ? av : 1 - av} 100 ${100 + R}" fill="none" stroke="url(#${u}a)" stroke-width="${devant || face ? 5 : 4}"${devant || face ? '' : ' opacity=".62"'}/>`;
  return [`<ellipse cx="100" cy="100" rx="${rx.toFixed(2)}" ry="${R}" fill="#04050a" opacity="${(.4 + .6 * co * co).toFixed(2)}"/>${arc(false)}${P.filter(p => p[2] < -.02).map(gemme).join('')}`, arc(true) + P.filter(p => p[2] >= -.02).map(gemme).join('')];
}
export function signe(t = 200, { halo = 1, tour = 0 } = {}) { const u = 'm' + (N++), [d, v] = faces(u, tour * Math.PI / 180); return `<svg width="${t}" height="${t}" viewBox="0 0 200 200" style="overflow:visible" aria-hidden="true">${defs(u, halo)}${halo ? `<circle cx="100" cy="100" r="150" fill="url(#${u}h)"/>` : ''}<g data-d>${d}</g>${temple(u)}<g data-v>${v}</g></svg>`; }
// Fait tourner l'anneau dans l'élément donné : un tour en huit secondes, le temple ne bouge pas.
export function tourner(hote, t = 250, periode = 8000) {
  hote.innerHTML = signe(t); const svg = hote.firstElementChild, u = svg.querySelector('radialGradient').id.slice(0, -1), D = svg.querySelector('[data-d]'), V = svg.querySelector('[data-v]');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; let t0 = null;
  const pas = ts => { if (!hote.isConnected) { if (t0 !== null) return; } else { t0 ??= ts; const [d, v] = faces(u, (ts - t0) / periode * 2 * Math.PI); D.innerHTML = d; V.innerHTML = v; } requestAnimationFrame(pas); };
  requestAnimationFrame(pas);
}
export const mot = (w = 330) => { const u = 'w' + (N++); return `<svg width="${w}" height="${w * .16}" viewBox="0 0 1000 160" style="overflow:visible" role="img" aria-label="Omnithéon"><defs><linearGradient id="${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbeec4"/><stop offset=".55" stop-color="#e2b85f"/><stop offset="1" stop-color="#a57628"/></linearGradient></defs><text x="500" y="122" text-anchor="middle" font-family="Cinzel,serif" font-weight="500" font-size="118" letter-spacing="35" fill="url(#${u})">OMNITHÉON</text></svg>`; };
