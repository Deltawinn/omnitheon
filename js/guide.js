// La lumière qui guide : elle éclaire un endroit de l'écran, montre le geste, et Mercure explique en une phrase.
import { h, merc, precharger } from './outils.js'; import { son } from './son.js';
precharger(['parle', 'montre', 'content', 'pense', 'salue'].map(p => `art/guide/${p}.webp`));
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
// lire() rend ce qu'il faut montrer maintenant : { zones: [élément ou {el, part}], texte, bouton, geste: [élément, élément], bloque, passer }
export function guider({ hote, H, haut = 8, bas = 8, lire, suite, passer }) {
  const e = h(`<div class="phare"><svg width="390" height="${H}"><path class="vo"/><g class="an"></g></svg><i class="lueur"></i><div class="mentor"><div class="bul"><p></p><div class="mb"></div></div><span class="vol">${merc('parle', 112)}</span></div></div>`), voile = e.querySelector('.vo'), an = e.querySelector('.an'), lu = e.querySelector('.lueur'), m = e.querySelector('.mentor'), p = m.querySelector('p'), mb = m.querySelector('.mb'); const im = m.querySelector('.merc'), poser = (q, g) => { if (im.dataset.p !== q) { im.dataset.p = q; im.src = `art/guide/${q}.webp`; } im.style.transform = g ? 'scaleX(-1)' : ''; }; let cle = '', dit = null, vol = null, fini = false;
  const local = z => { const el = z.el || z, r = el.getBoundingClientRect(), b = hote.getBoundingClientRect(), k = b.width / 390, o = { x: (r.left - b.left) / k, y: (r.top - b.top) / k, w: r.width / k, h: r.height / k }; if (z.part === 'bas') { o.y += o.h / 2; o.h /= 2; } else if (z.part === 'haut') o.h /= 2; const g = z.marge ?? 5; return { x: Math.max(3, o.x - g), y: Math.max(3, o.y - g), w: Math.min(384, o.w + 2 * g), h: o.h + 2 * g, r: Math.min(z.rond ?? 14, (o.h + 2 * g) / 2) }; };
  const boite = ({ x, y, w, h: t, r }) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${t - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - t}a${r} ${r} 0 0 1 ${r} ${-r}z`;
  // la bulle va dans l'espace libre le plus proche de ce qu'elle décrit
  function caser(Z, Q, serre) {
    const t = m.offsetHeight, L = [...Z, ...Q].sort((a, b) => a.y - b.y), T = []; let y = haut; for (const z of L) { if (z.y - y >= t + (Q.length ? 6 : 18)) T.push([y, z.y - (Q.length ? 3 : 12), 1]); y = Math.max(y, z.y + z.h + 12); } if (H - bas - y >= t) T.push([y, H - bas, 0]); if (!T.length) return Q.length ? caser(Z, [], true) : Math.max(haut, (H - t) / 2); if (serre && T[0][0] === haut) return haut;           // trop serré : on couvre plutôt le haut de la table que la case à viser
    const g = T.sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]))[0]; return !Z.length ? (H - t) / 2 : g[0] === haut || (g[2] && L.length < 2) ? g[1] - t : g[2] ? (g[0] + g[1] - t) / 2 : g[0];
  }
  function peindre(v) {
    if (!v) { if (cle) { cle = ''; e.remove(); vol?.cancel(); vol = null; } return; } if (!e.isConnected) hote.append(e);
    const Z = v.zones.map(local), G = v.geste?.map(z => { const l = local(z); return [l.x + l.w / 2, l.y + l.h / 2]; }), k = JSON.stringify([Z.map(z => [z.x, z.y, z.w, z.h].map(Math.round)), v.texte, v.bouton, !!v.bloque, !!G]); if (k === cle) return; cle = k;
    const D = Z.map(boite).join(''); voile.setAttribute('d', `M0 0H390V${H}H0z` + D); an.innerHTML = Z.map(z => `<path d="${boite(z)}"/>`).join(''); e.classList.toggle('bloque', !!v.bloque); e.classList.toggle('tap', !!v.tap); e.classList.toggle('muet', !v.texte);
    if (v.texte !== dit || (v.bouton || '') !== (mb.dataset.b || '')) { dit = v.texte; if (v.texte) { p.innerHTML = v.texte; m.classList.remove('neuf'); void m.offsetWidth; m.classList.add('neuf'); } mb.dataset.b = v.bouton || ''; mb.innerHTML = `${passer && v.bloque ? '<button class="d s14 b7" data-passer>Passer</button>' : '<span></span>'}${v.bouton ? `<button class="bt S" data-suite>${v.bouton}</button>` : ''}`; mb.style.display = v.bloque ? '' : 'none'; const b = mb.querySelector('[data-suite]'); if (b) b.onclick = () => { son('tap'); suite(); }; const q = mb.querySelector('[data-passer]'); if (q) q.onclick = () => { son('tap'); arreter(); passer(); }; }
    if (v.texte) { m.style.top = caser(Z, (v.garder || []).map(local)) + 'px'; const c = Z[0], x = c ? c.x + c.w / 2 : 195; poser(v.pose || (v.geste || !c ? 'parle' : 'montre'), !v.pose && !v.geste && x < 150); } vol?.cancel(); vol = null; lu.style.display = G ? '' : 'none';
    if (G) { const [a, b] = G, f = (q, s) => `translate(${q[0]}px,${q[1]}px) scale(${s})`; vol = lu.animate([{ transform: f(a, .4), opacity: 0 }, { transform: f(a, 1), opacity: 1, offset: .18 }, { transform: f(b, 1), opacity: 1, offset: .74 }, { transform: f(b, 1.5), opacity: 0 }], { duration: calme ? 2600 : 1700, iterations: Infinity, easing: 'cubic-bezier(.45,0,.3,1)' }); }
  }
  const arreter = () => { fini = true; clearInterval(t); vol?.cancel(); e.remove(); };
  const tic = () => { if (fini) return; if (!hote.isConnected) return arreter(); peindre(lire()); }, t = setInterval(tic, 90); tic();
  return { arreter, arrete: () => fini, secouer: () => { son('non'); poser('pense'); setTimeout(() => { if (!fini && im.dataset.p === 'pense') poser('parle'); }, 1100); m.animate([0, -7, 6, -4, 2, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 320 }); }, voir: tic };
}

// Une visite : des étapes à lire, l'une après l'autre. La dernière peut attendre un vrai toucher.
export function visite({ hote, H, haut, bas, etapes, fin, passer }) {
  let i = 0; const g = guider({ hote, H, haut, bas, passer, suite: () => { if (++i >= etapes.length) { g.arreter(); fin?.(); } else g.voir(); }, lire: () => { const s = etapes[i]; if (!s) return null; const L = s.s.map(q => typeof q === 'string' ? document.querySelector(q) : q()).filter(Boolean); if (!L.length && s.s.length) return null; return { zones: L.map(el => ({ el, rond: s.rond, marge: s.marge })), texte: s.t, bouton: s.toucher ? '' : s.b || (i === etapes.length - 1 ? 'Compris' : 'Suite'), bloque: true, tap: !!s.toucher, pose: s.pose }; } });
  const vu = v => { if (g.arrete()) return removeEventListener('click', vu, true); const s = etapes[i]; if (s?.toucher && document.querySelector(s.s[0])?.contains(v.target)) { removeEventListener('click', vu, true); g.arreter(); fin?.(true); } }; addEventListener('click', vu, true); return g;
}
